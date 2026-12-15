const {initializeApp, cert, getApps} = require('firebase-admin/app');
const {getAuth} = require('firebase-admin/auth');
const {getFirestore} = require('firebase-admin/firestore');
const {createHash, randomBytes, createCipheriv, createDecipheriv} = require('node:crypto');

const categories = 10;
const pollPath = 'premiosPrivados/imju-posada-2026';

function check(ok, status, message) {
  if (!ok) throw Object.assign(new Error(message), {status});
}

function validId(id) {
  return typeof id === 'string' && id.length > 0 && id.length <= 512 && !id.includes('/') && id !== '.' && id !== '..';
}

const profileFields = ['activo','muestra','nombre','usuario','usuarioAcceso'];
function fernandoDemo(person) {
  if (!person) return false;
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z]+/g,' ').replace(/\b(?:cuenta|de prueba|prueba|muestra|ejemplo)\b/g,' ').replace(/\s+/g,' ').trim();
  const aliases = ['fernando zavala','fernando salgado zavala','zavala fernando','salgado zavala fernando'];
  return [person.nombre,person.usuario,person.usuarioAcceso].some(value=>aliases.includes(normalize(value)));
}

function exampleAccount(person) {
  return person?.muestra || fernandoDemo(person);
}

function eligible(person) {
  return person?.activo === true && !exampleAccount(person);
}

// El documento contiene contadores y comprobantes de participación, sin boletas individuales.
function encode(poll, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const payload = Buffer.concat([cipher.update(JSON.stringify(poll)), cipher.final()]);
  return {data: Buffer.concat([iv, cipher.getAuthTag(), payload]).toString('base64')};
}

function decode(snapshot, key) {
  if (!snapshot.exists) return {phase:'draft', receipts:[], counts:Array.from({length:categories},()=>({}))};
  const bytes = Buffer.from(snapshot.data().data, 'base64');
  const cipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0,12));
  cipher.setAuthTag(bytes.subarray(12,28));
  return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString());
}

function receiptFor(id) {
  return createHash('sha256').update(pollPath + '/' + id).digest('hex');
}

// Las menciones de la gala quedan fuera del padrón y de los contadores.
function galaSpecials(){
  const entries=JSON.parse(process.env.BARRIO_GALA_2026 || 'null');
  check(Array.isArray(entries) && entries.length===3 && entries.every((row,i)=>
    Array.isArray(row?.nominees) && row.nominees.length===(i?3:2) &&
    row.nominees.every(name=>typeof name==='string' && name.trim()) &&
    row.nominees.includes(row.winner) &&
    (i!==0 || (row.nominees.includes(row.first) && row.first!==row.winner))
  ),409,'Revisa la configuración de los premios especiales.');
  return entries;
}

async function handle(db, uid, body, key) {
  const ref = db.doc(pollPath);
  const profiles = db.collection('participantes');
  const operation = body?.action;
  return db.runTransaction(async tx => {
    const access = (await tx.get(db.collection('accesos').doc(uid))).data();
    check(access?.activo && access.listo && validId(access.participante),403,'Se requiere una cuenta activa del IMJU.');
    const admin = access.participante === 'ADMIN';
    const id = access.participante;
    if(operation==='specialRehearsal'){
      check(admin,403,'Ensayo exclusivo de coordinación.');
      return {specials:galaSpecials()};
    }
    const profile = admin ? null : (await tx.get(profiles.doc(id))).data();
    if (!admin && (!profile?.activo || (profile.muestra && !fernandoDemo(profile)))) {
      if (operation==='status') return {open:false};
      check(false,403,'Participación no disponible.');
    }
    const demo = fernandoDemo(profile);
    const poll = decode(await tx.get(ref), key);
    // Todos los accesos de coordinación comparten el único comprobante ADMIN.
    const receipt = receiptFor(id);
    const voted = poll.receipts.includes(receipt);
    if (operation === 'status') {
      if (admin) return {phase:poll.phase, total:poll.receipts.length, adminVoted:voted};
      return {open:poll.phase === 'open', voted:!demo && voted, demo};
    }
    if (['open','pause','close','archive','results','printSummary'].includes(operation)) {
      check(admin,403,'Solo coordinación puede realizar esta acción.');
      if (operation === 'results' || operation === 'printSummary') {
        if(operation==='results')check(['closed','archived'].includes(poll.phase),409,'Primero cierra la votación.');
        // Filtrar también nominaciones de prueba que se recibieron antes de esta versión.
        const roster = await tx.get(profiles.select(...profileFields));
        const excluded = new Set(roster.docs.filter(d=>exampleAccount(d.data())).map(d=>'id:'+d.id));
        const counts = poll.counts.map(group=>Object.fromEntries(
          Object.entries(group).filter(([candidate])=>!excluded.has(candidate))
        ));
        // Solo la cantidad de reconocimientos para el primer lugar, sin datos de la boleta.
        if(operation==='printSummary'){
          const copies=counts.map(group=>{
            const votes=Object.values(group);
            const top=Math.max(0,...votes);
            return top>0 ? votes.filter(n=>n===top).length : 0;
          });
          return {phase:poll.phase,copies};
        }
        const result={total:poll.receipts.length, adminVoted:voted, counts};
        if(body.ceremony===true){
          result.specials=galaSpecials();
          result.presenterIds=roster.docs.filter(d=>eligible(d.data())).map(d=>d.id);
        }
        return result;
      }
      const allowed = {open:['draft','paused'], pause:['open'], close:['open','paused'], archive:['closed']};
      check(allowed[operation].includes(poll.phase),409,'El estado cambió. Actualiza el panel.');
      poll.phase = {open:'open',pause:'paused',close:'closed',archive:'archived'}[operation];
      tx.set(ref,encode(poll,key));
      return {phase:poll.phase, total:poll.receipts.length, adminVoted:voted};
    }
    if (operation==='participation') {
      check(admin,403,'Solo coordinación puede consultar la participación.');
      const roster = await tx.get(profiles.where('activo','==',true).select(...profileFields));
      const receipts = new Set(poll.receipts);
      const people = roster.docs.filter(d=>eligible(d.data())).map(d=>({
        nombre:d.data().nombre,
        voted:receipts.has(receiptFor(d.id))
      })).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
      return {people, phase:poll.phase, total:poll.receipts.length, adminVoted:voted};
    }
    if (admin && operation==='preview') {
      const roster = await tx.get(profiles.where('activo','==',true).select(...profileFields));
      return {ids:roster.docs.filter(d=>eligible(d.data())).map(d=>d.id)};
    }
    check((!admin || operation==='vote') && poll.phase === 'open',403,'La votación no está abierta.');
    if (demo) check(['list','photos'].includes(operation),403,'La vista de prueba no registra votos.');
    if (operation === 'vote' && voted) return {voted:true, alreadyRecorded:true};
    check(demo || !voted,409,'Tu participación ya quedó registrada.');
    if (operation === 'list') {
      const roster = await tx.get(profiles.where('activo','==',true).select(...profileFields));
      return {people:roster.docs.filter(d=>d.id!==id && eligible(d.data()))
        .map(d=>({id:d.id,nombre:d.data().nombre})).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))};
    }
    if (operation === 'photos') {
      const ids = body.ids;
      check(Array.isArray(ids) && ids.length>0 && ids.length<=4 &&
        ids.every(candidate=>validId(candidate) && candidate!==id),400,'Selección inválida.');
      const docs = await tx.getAll(...ids.map(candidate=>profiles.doc(candidate)),{
        fieldMask:[...profileFields,'foto']
      });
      return {photos:docs.filter(d=>eligible(d.data())).map(d=>({id:d.id,foto:d.data().foto || ''}))};
    }
    if (operation === 'photo') {
      check(validId(body.id) && body.id!==id,400,'Selección inválida.');
      const person = (await tx.get(profiles.doc(body.id))).data();
      check(eligible(person),404,'Participante no disponible.');
      return {foto:person.foto || ''};
    }
    check(operation==='vote',400,'Acción inválida.');
    const votes = body.votes;
    check(Array.isArray(votes) && votes.length===categories && votes.every(validId),400,'Selecciona una persona en cada una de las diez categorías.');
    const selected = [...new Set(votes)];
    check(!selected.includes(id),400,'Revisa tus elecciones.');
    const candidates = await tx.getAll(...selected.map(v=>profiles.doc(v)),{fieldMask:profileFields});
    check(candidates.every(d=>eligible(d.data())),409,'El padrón cambió. Vuelve a abrir la votación.');
    votes.forEach((candidate,i)=>{
      const counts = poll.counts[i];
      const name = 'id:' + candidate;
      counts[name] = (counts[name] || 0) + 1;
    });
    poll.receipts.push(receipt);
    tx.set(ref,encode(poll,key));
    return {voted:true};
  });
}

module.exports = async (req,res) => {
  res.setHeader('Cache-Control','private, no-store');
  try {
    check(req.method==='POST',405,'Usa el portal del IMJU.');
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    check(token,401,'Inicia sesión para participar.');
    const credentials = JSON.parse(process.env.FIREBASE_ADMIN_JSON);
    const app = getApps()[0] || initializeApp({credential:cert(credentials)});
    const user = await getAuth(app).verifyIdToken(token,true).catch(()=>null);
    check(user,401,'Vuelve a iniciar sesión.');
    const key = createHash('sha256').update(pollPath).update(credentials.private_key).digest();
    const result = await handle(getFirestore(app),user.uid,req.body,key);
    res.status(200).json(result);
  } catch (error) {
    const status = [400,401,403,404,405,409].includes(error.status) ? error.status : 503;
    res.status(status).json({error:status===503?'Intenta de nuevo en unos momentos.':error.message});
  }
};
