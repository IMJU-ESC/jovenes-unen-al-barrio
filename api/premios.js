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

function eligible(person) {
  return person?.activo === true && !person.muestra;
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

async function handle(db, uid, body, key) {
  const ref = db.doc(pollPath);
  const profiles = db.collection('participantes');
  const operation = body?.action;
  return db.runTransaction(async tx => {
    const access = (await tx.get(db.collection('accesos').doc(uid))).data();
    check(access?.activo && access.listo && validId(access.participante),403,'Se requiere una cuenta activa del IMJU.');
    const admin = access.participante === 'ADMIN';
    const id = access.participante;
    if (!admin) check(eligible((await tx.get(profiles.doc(id))).data()),403,'Participación no disponible.');
    const poll = decode(await tx.get(ref), key);
    const receipt = createHash('sha256').update(pollPath + '/' + id).digest('hex');
    const voted = poll.receipts.includes(receipt);
    if (operation === 'status') {
      if (admin) return {phase:poll.phase, total:poll.receipts.length};
      return {open:poll.phase === 'open', voted};
    }
    if (['open','pause','close','archive','results'].includes(operation)) {
      check(admin,403,'Solo coordinación puede realizar esta acción.');
      if (operation === 'results') {
        check(['closed','archived'].includes(poll.phase),409,'Primero cierra la votación.');
        return {total:poll.receipts.length, counts:poll.counts};
      }
      const allowed = {open:['draft','paused'], pause:['open'], close:['open','paused'], archive:['closed']};
      check(allowed[operation].includes(poll.phase),409,'El estado cambió. Actualiza el panel.');
      poll.phase = {open:'open',pause:'paused',close:'closed',archive:'archived'}[operation];
      tx.set(ref,encode(poll,key));
      return {phase:poll.phase, total:poll.receipts.length};
    }
    check(!admin && poll.phase === 'open',403,'La votación no está abierta.');
    if (operation === 'vote' && voted) return {voted:true};
    check(!voted,409,'Tu participación ya quedó registrada.');
    if (operation === 'list') {
      const roster = await tx.get(profiles.where('activo','==',true).select('nombre','muestra'));
      return {people:roster.docs.filter(d=>d.id!==id && !d.data().muestra)
        .map(d=>({id:d.id,nombre:d.data().nombre})).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))};
    }
    if (operation === 'photo') {
      check(validId(body.id) && body.id!==id,400,'Selección inválida.');
      const person = (await tx.get(profiles.doc(body.id))).data();
      check(eligible(person),404,'Participante no disponible.');
      return {foto:person.foto || ''};
    }
    check(operation==='vote',400,'Acción inválida.');
    const votes = body.votes;
    check(Array.isArray(votes) && votes.length===categories && votes.some(Boolean),400,'Elige al menos una categoría.');
    const selected = [...new Set(votes.filter(v=>v!==null))];
    check(selected.every(v=>validId(v) && v!==id),400,'Revisa tus elecciones.');
    const candidates = await tx.getAll(...selected.map(v=>profiles.doc(v)),{fieldMask:['activo','muestra']});
    check(candidates.every(d=>eligible(d.data())),409,'El padrón cambió. Vuelve a abrir la votación.');
    votes.forEach((candidate,i)=>{
      if (candidate===null) return;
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
