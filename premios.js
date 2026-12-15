const premios = [
  ['Premio «Ya voy llegando»','Para quien asegura que está a dos cuadras cuando apenas se está bañando. La puntualidad es una construcción social.'],
  ['Radio Escuinapa','Para quien siempre tiene información exclusiva, fuentes confidenciales y noticias antes que el propio Ayuntamiento.'],
  ['Patrimonio Cultural del Barrio','Para quien nos hizo reír hasta en las jornadas de limpieza. Sin esta persona, el programa sería puro servicio social.'],
  ['Met Gala del Malecón','Porque se puede recoger basura, pintar banquetas y barrer calles sin perder el estilo.'],
  ['La Rosa de Guadalupe','Para quien convierte cualquier inconveniente en una producción dramática de Televisa. Solo le falta el airecito.'],
  ['Influencer sin presupuesto','Para quien ve una cámara a tres kilómetros de distancia y casualmente termina apareciendo en todas las publicaciones del IMJU.'],
  ['Desarrollo de Personaje','Llegó con pena, casi ni hablaba y ahora hasta hay que pedirle que se calle. Una transformación digna de Netflix.'],
  ['La Chamba Me Respalda','Para el joven o la joven más trabajador/a. Mientras unos preguntaban a qué hora terminábamos, esta persona ya había terminado su parte y estaba ayudando a los demás.'],
  ['Fierro, Yo Te Ayudo','Para quien siempre está dispuesto a echar la mano, compartir herramientas, apoyar a sus compañeros y hacer equipo.'],
  ['Corazón de Barrio','El máximo reconocimiento de la noche. Para quien representa el compromiso, la empatía, la actitud y el espíritu de Jóvenes que Unen al Barrio.']
];

const preguntas = [
  ['¿Quién llega tarde con más estilo?', 'Dice «ya voy por el Malecón» y todavía anda buscando la otra chancla.'],
  ['¿Quién se entera primero de todo?', 'Antes de que llegue el aviso al grupo, ya sabe dónde, a qué hora y hasta quién va a ir.'],
  ['¿Quién hace reír a todo el grupo?', 'Piensa en quien suelta una ocurrencia y hasta barrer bajo el sol se vuelve divertido.'],
  ['¿Quién trae el mejor estilo?', 'Hasta con la playera del programa y una escoba en la mano parece que va a desfilar.'],
  ['¿Quién le pone más drama a una anécdota?', 'Le pasó algo de dos minutos y, cuando lo cuenta, ya llevas tres capítulos y un final de telenovela.'],
  ['¿Quién siempre sale en las fotos o videos?', 'Abres las historias del IMJU y ahí está otra vez, con pose y todo.'],
  ['¿Quién pasó de tímido a ser de los más participativos?', 'Al principio apenas saludaba. Hoy es quien arma la plática y anima a los demás.'],
  ['¿Quién es la persona más trabajadora?', 'Piensa en quien se pone a chambear desde que llega y le sigue hasta dejar todo listo.'],
  ['¿Quién se ofrece a ayudar a los demás?', 'Se fija en quién necesita una mano, presta sus herramientas o se queda a ayudarle a terminar.'],
  ['¿Quién representa mejor el espíritu del barrio?', 'Elige a quien cumple, incluye a los nuevos y hace que el grupo deje algo bueno en la comunidad.']
];

function ranking(counts,people){
  const names=new Map(people.map(p=>[p.id,p]));
  return counts.map(group=>{
    const total=Object.values(group).reduce((n,v)=>n+v,0);
    return Object.entries(group).map(([key,votos])=>({
      ...(names.get(key.slice(3)) || {nombre:'Expediente retirado'}),
      votos,porcentaje:Math.round(1000*votos/total)/10
    })).sort((a,b)=>b.votos-a.votos || a.nombre.localeCompare(b.nombre,'es'));
  });
}

// El reparto se calcula una vez por función, sin guardar datos ni cambiar votos.
function presenterPlan(roster,groups,specials,offset){
  const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,' ').trim();
  const matches=(person,name)=>{
    const words=clean(person.nombre).split(' ');
    return clean(name).split(' ').every(w=>words.includes(w));
  };
  const size=offset+specials.length;
  const indexes=Array.from({length:size},(_,i)=>i);
  const wins=indexes.map(i=>new Set());
  const nominated=indexes.map(i=>new Set());
  const allWinners=new Set();
  for(const i of indexes){
    if(i<offset){
      const rows=groups[i]||[];
      for(const row of rows){
        if(row.votos===rows[0].votos)wins[i].add(row.id);
        if(row.votos>=(rows[2]?.votos||0))nominated[i].add(row.id);
      }
    }else{
      const prize=specials[i-offset];
      for(const person of roster){
        if(matches(person,prize.winner))wins[i].add(person.id);
        if(prize.nominees.some(name=>matches(person,name)))nominated[i].add(person.id);
        if(i===offset && prize.first && matches(person,prize.first))wins[i].add(person.id);
      }
    }
    for(const id of wins[i])allWinners.add(id);
  }
  const pairs=indexes.map(()=>[null,null]);
  const absent=new Set();
  function order(i,id){
    let hash=2166136261;
    for(const c of id+':BA2026:'+i)hash=Math.imul(hash^c.charCodeAt(0),16777619);
    return hash>>>0;
  }
  const candidates=indexes.map(i=>roster.filter(p=>!wins[i].has(p.id)).sort((a,b)=>
    Number(nominated[i].has(a.id))-Number(nominated[i].has(b.id)) ||
    Number(allWinners.has(a.id))-Number(allWinners.has(b.id)) ||
    order(i,a.id)-order(i,b.id) || a.id.localeCompare(b.id)));
  const active=indexes.filter(i=>i>=offset || groups[i]?.length);
  function fill(from=0){
    const taken=new Set(),owner=new Map(),slots=[];
    for(const i of active)for(const j of [0,1]){
      if(i>from)pairs[i][j]=null;
      const p=pairs[i][j];
      if(p)taken.add(p.id);
      else if(i>=from)slots.push({i,j});
    }
    // Primero se buscan parejas distintas entre quienes no reciben premios.
    // Si hay pocos jóvenes, se permite presentar otra categoría.
    function place(slot,allowOtherWinners,seen){
      const {i,j}=slot;
      const options=candidates[i].filter(p=>!absent.has(p.id) && !taken.has(p.id) &&
        !nominated[i].has(p.id) && (allowOtherWinners || !allWinners.has(p.id)));
      for(const busy of [false,true])for(const person of options){
        if(seen.has(person.id) || owner.has(person.id)!==busy)continue;
        seen.add(person.id);
        if(!busy || place(owner.get(person.id),allowOtherWinners,seen)){
          owner.set(person.id,slot);
          pairs[i][j]=person;
          return true;
        }
      }
      return false;
    }
    for(const mode of [false,true])for(const slot of slots){
      if(!pairs[slot.i][slot.j])place(slot,mode,new Set());
    }
    const uses=new Map();
    for(const pair of pairs)for(const p of pair)if(p)uses.set(p.id,(uses.get(p.id)||0)+1);
    const previousPairs=new Set();
    for(const i of active){
      const pair=pairs[i];
      if(i>=from)for(const j of [0,1]){
        if(pair[j])continue;
        const other=pair[1-j];
        const score=p=>[
          Number(nominated[i].has(p.id)),
          Number(previousPairs.has([p.id,other?.id].sort().join('|'))),
          Number(pairs[i-1]?.some(q=>q?.id===p.id)),
          uses.get(p.id)||0,Number(allWinners.has(p.id))
        ].reduce((n,v)=>n*32+v,0);
        const [pick]=candidates[i].filter(p=>p.id!==other?.id && !absent.has(p.id))
          .sort((a,b)=>score(a)-score(b));
        if(pick){pair[j]=pick;uses.set(pick.id,(uses.get(pick.id)||0)+1)}
      }
      if(pair.every(Boolean))previousPairs.add(pair.map(p=>p.id).sort().join('|'));
    }
  }
  fill();
  function replace(i,j){
    const old=pairs[i][j];
    if(!old)return false;
    absent.add(old.id);pairs[i][j]=null;
    fill(i);
    return true;
  }
  return {pairs,replace};
}

export async function premiosBarrio({host,admin,user,people,escape,avatar,home}){
  const request=async(action,params={})=>{
    const token=await user.getIdToken();
    const response=await fetch('/api/premios',{
      method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({action,...params}),cache:'no-store'
    });
    const data=await response.json();
    if(!response.ok)throw Error(data.error || 'Vuelve a intentarlo.');
    return data;
  };
  const button=document.createElement('button');
  button.className='awards-launch';
  button.type='button';
  button.textContent='Barrio Awards 2026 · Administrar';
  let demo=false;
  let directSummary=admin && home && new URLSearchParams(location.search).get('premios')==='empates';
  if(home){
    const state=await request('status');
    if(admin && state.phase==='archived' && !directSummary)return;
    if(directSummary && state.phase==='archived')button.hidden=true;
    if(!host.isConnected)return;
    demo=!admin && state.demo===true;
    if(demo){
      button.textContent='Barrio Awards 2026 · Probar la boleta';
    }else if(!admin){
      if(!state.open)return;
      button.textContent=state.voted?'Barrio Awards 2026 · Voto recibido':'Barrio Awards 2026 · Votar en la posada';
      button.disabled=state.voted;
    }
  }
  host.prepend(button);
  button.onclick=()=>{
    const dialog=document.createElement('dialog');
    dialog.className='awards';
    dialog.setAttribute('aria-label','Barrio Awards 2026');
    dialog.innerHTML='<div class="aw-head"><b>Barrio Awards 2026</b><button class="aw-back">Salir</button></div><section class="aw-body"></section><p class="aw-message" role="status"></p>';
    host.append(dialog);
    const body=dialog.querySelector('section'),message=dialog.querySelector('.aw-message');
    let busy=false,dirty=false;
    function close(){
      if(!busy && (!dirty || confirm('¿Salir y descartar tus elecciones sin enviar?')))dialog.close();
    }
    dialog.onclose=()=>dialog.remove();
    dialog.oncancel=e=>{e.preventDefault();close()};
    dialog.querySelector('.aw-head button').onclick=close;
    dialog.showModal();
    function screen(html){
      message.textContent='';
      body.innerHTML=html;
      dialog.scrollTop=0;
      const title=body.querySelector('h2');
      if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
    }
    async function run(fn){
      if(busy)return;
      busy=true;
      message.textContent='Un momento…';
      dialog.setAttribute('aria-busy','true');
      try{await fn()}catch(error){
        message.textContent=error instanceof TypeError || error instanceof SyntaxError?'Revisa tu conexión y vuelve a intentarlo.':error.message;
      }finally{
        busy=false;
        dialog.removeAttribute('aria-busy');
      }
    }
    function control(title,fn,secondary=false){
      const b=document.createElement('button');
      b.type='button';b.textContent=title;
      if(secondary)b.className='aw-back';
      b.onclick=()=>{if(!busy)fn()};
      body.append(b);
      return b;
    }
    const specialTitles=["Embajador Juventud 2030 del Año","Mejor Prestadora de Servicio Matutino","Mejor Prestadora de Servicio Vespertino"];
    function heading(i){
      return '<p class="aw-label">'+(i<7?'Premios de la cura':'Grandes reconocimientos')+' · '+(i+1)+' de 13</p><h2>'+premios[i][0]+'</h2><p>'+premios[i][1]+'</p>';
    }

    async function ballot(previewState){
      const preview=demo || Boolean(previewState);
      const exitPreview=()=>demo?close():panel(previewState);
      const simulated=demo && !(await request('status')).open;
      const loadPhotos=!admin && !simulated;
      let roster;
      if(simulated){
        roster=['Ana López','Diego Martínez','Carla Ruiz','Mateo Pérez'].map((nombre,i)=>({nombre,id:'demo'+i}));
      }else if(admin){
        const {ids}=await request('preview');
        const allowed=new Set(ids);
        roster=people.filter(p=>allowed.has(p.id)).map(p=>({...p}));
      }else{
        roster=(await request('list')).people;
      }
      if(!roster.length){
        screen('<h2>Sin candidatos disponibles</h2><p>Consulta con coordinación antes de votar.</p>');
        if(preview)control('Volver',exitPreview);
        return;
      }
      const votes=premios.map(()=>null);
      const byId=new Map(roster.map(p=>[p.id,p]));
      const fold=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
      const gallery=document.createElement('div');
      gallery.className='aw-gallery';
      const cards=new Map();
      const pending=new Set();
      let fetching=false;
      function paint(person){
        const card=cards.get(person.id);
        card.innerHTML=avatar(person)+'<strong>'+escape(person.nombre)+'</strong>';
      }
      async function fetchPhotos(){
        if(fetching)return;
        fetching=true;
        try{
          while(pending.size && dialog.open && dialog.isConnected){
            const ids=Array.from(pending).slice(0,4);
            ids.forEach(id=>pending.delete(id));
            try{
              const {photos}=await request('photos',{ids});
              for(const {id,foto} of photos){
                const person=byId.get(id);
                if(!person)continue;
                person.foto=foto;
                paint(person);
                body.querySelectorAll('[data-review]').forEach(row=>{
                  if(row.dataset.review===id)row.querySelector('.aw-thumb').innerHTML=avatar(person);
                });
              }
            }catch{
              ids.forEach(id=>pending.add(id));
              retry.hidden=false;
              return;
            }
          }
        }finally{fetching=false}
      }
      const retry=document.createElement('button');
      retry.type='button';retry.className='aw-back';retry.textContent='Volver a cargar fotos';retry.hidden=true;
      retry.onclick=()=>{retry.hidden=true;fetchPhotos()};
      const observer=loadPhotos && typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          observer.unobserve(entry.target);
          pending.add(entry.target.dataset.id);
        }
        if(retry.hidden)fetchPhotos();
      },{root:dialog,rootMargin:'200px'}):null;
      dialog.addEventListener('close',()=>observer?.disconnect(),{once:true});
      for(const person of roster){
        const card=document.createElement('button');
        card.type='button';card.className='aw-choice';card.dataset.id=person.id;
        cards.set(person.id,card);
        gallery.append(card);
        paint(person);
        if(observer)observer.observe(card);
        else if(loadPhotos)pending.add(person.id);
      }
      function banner(){
        if(!preview){
          if(admin)body.insertAdjacentHTML('afterbegin','<div class="aw-official">✦ Voto oficial de coordinación · Una sola boleta</div>');
          return;
        }
        const back=document.createElement('button');
        back.type='button';back.className='aw-back aw-preview';
        back.textContent=demo ? (simulated?'Prueba con nombres ficticios · Salir':'Prueba sin enviar votos · Salir') : 'Vista previa · Volver a administración';
        back.onclick=exitPreview;
        body.prepend(back);
      }
      function pick(i,editing=false){
        const [question,example]=preguntas[i];
        screen('<div class="aw-step"><span>Categoría '+(i+1)+' de 10</span><span>'+premios[i][0]+'</span></div>'+
          '<progress aria-label="Categorías elegidas" max="10" value="'+votes.filter(Boolean).length+'"></progress>'+
          '<h2>'+question+'</h2><p class="aw-example">'+example+'</p>'+
          '<label class="aw-search">Toca una foto para elegir<input type="search" placeholder="Buscar por nombre o apellido" autocomplete="off"></label>'+
          '<p class="aw-empty" hidden>Prueba con otro nombre o apellido.</p>');
        banner();
        body.append(retry,gallery);
        const footer=document.createElement('div');
        footer.className='aw-continue';
        footer.innerHTML='<span role="status"></span><div><button type="button" class="aw-back">Atrás</button><button type="button" class="aw-next"></button></div>';
        body.append(footer);
        const back=footer.querySelector('.aw-back'),next=footer.querySelector('.aw-next');
        back.hidden=i===0&&!editing;
        back.onclick=()=>editing?review():pick(i-1);
        next.textContent=editing?'Volver al resumen':i===9?'Revisar mi voto':'Siguiente';
        next.onclick=()=>{
          if(!votes[i])return;
          if(editing||i===9)review();else pick(i+1);
        };
        function selected(){
          const chosen=byId.get(votes[i]);
          next.disabled=!chosen;
          footer.querySelector('span').textContent=chosen?'✓ '+chosen.nombre:'Elige a una persona para continuar';
          body.querySelector('progress').value=votes.filter(Boolean).length;
          for(const [id,card] of cards)card.setAttribute('aria-pressed',String(id===votes[i]));
        }
        for(const [id,card] of cards){
          card.hidden=false;
          card.onclick=()=>{
            votes[i]=id;
            dirty=!preview;
            selected();
          };
        }
        selected();
        const search=body.querySelector('input');
        search.oninput=()=>{
          const words=fold(search.value.trim()).split(/\s+/);
          let visible=0;
          for(const person of roster){
            const card=cards.get(person.id);
            card.hidden=!words.every(word=>fold(person.nombre).includes(word));
            if(!card.hidden)visible++;
          }
          body.querySelector('.aw-empty').hidden=visible>0;
        };
        dialog.scrollTop=0;
      }
      function review(){
        const missing=votes.findIndex(id=>!byId.has(id));
        if(missing!==-1){pick(missing);return}
        screen('<h2>Revisa tus 10 elecciones</h2><p>Toca un premio para cambiar tu elección. '+(preview?'Esta práctica termina aquí.':'Una vez enviado, el voto es definitivo.')+'</p>');
        banner();
        premios.forEach(([name],i)=>{
          const person=byId.get(votes[i]);
          const row=control('',()=>pick(i,true),true);
          row.classList.add('aw-review');row.dataset.review=person.id;
          row.innerHTML='<span class="aw-thumb">'+avatar(person)+'</span><span><small>'+name+'</small><strong>'+escape(person.nombre)+'</strong></span><span>Cambiar</span>';
        });
        if(preview){
          control('Terminar vista previa',exitPreview);
          return;
        }
        control(admin?'Confirmar mi voto oficial':'Confirmar y enviar mi voto secreto',()=>run(async()=>{
          if(admin && !confirm('¿Enviar la única boleta oficial de coordinación? Las 10 elecciones contarán y no podrás cambiarlas.')){message.textContent='';return}
          const {alreadyRecorded}=await request('vote',{votes});
          dirty=false;
          const title=alreadyRecorded?'El voto ya estaba registrado':admin?'Voto oficial recibido':'¡Listo, plebe!';
          screen('<div class="aw-seal" aria-hidden="true">✓</div><h2>'+title+'</h2><p>'+
            (alreadyRecorded?'Se conservó la primera boleta. No se agregó otro voto.':'Tus 10 elecciones quedaron registradas. Nos vemos en la posada.')+'</p>');
          if(admin){
            control('Volver a administración',()=>run(async()=>panel(await request('status'))));
            return;
          }
          button.disabled=true;button.textContent='Barrio Awards 2026 · Voto recibido';
          control('Volver al inicio',close);
        }));
      }
      pick(0);
      if(!observer&&loadPhotos)fetchPhotos();
    }

    async function participation(filter='all',query=''){
      const {people:roster,phase,total,adminVoted}=await request('participation');
      const voted=roster.filter(p=>p.voted).length;
      const pending=roster.length-voted;
      screen('<h2>Participación</h2><p>'+voted+' de '+roster.length+' jóvenes activos ya votaron. Las elecciones son secretas.</p><p class="aw-official">Coordinación · '+(adminVoted?'Ya votó':'Sin voto registrado')+'</p>'+
        '<div class="aw-filters" role="group" aria-label="Filtrar participación">'+
        '<button data-filter="all">Todos ('+roster.length+')</button>'+
        '<button data-filter="yes">Ya votaron ('+voted+')</button>'+
        '<button data-filter="no">Pendientes ('+pending+')</button></div>'+
        '<label>Buscar por nombre o apellido<input type="search" autocomplete="off" placeholder="Escribe para buscar"></label>'+
        '<div class="aw-follow"></div><ul class="aw-roll"></ul>');
      const search=body.querySelector('input');
      const list=body.querySelector('.aw-roll');
      const filters=body.querySelectorAll('[data-filter]');
      search.value=query;
      const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
      function show(){
        for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
        const parts=normalize(search.value.trim()).split(/\s+/);
        const rows=roster.filter(p=>(filter==='all'||p.voted===(filter==='yes')) &&
          parts.every(word=>normalize(p.nombre).includes(word)));
        list.innerHTML=rows.map(p=>'<li><b>'+escape(p.nombre)+'</b><span class="'+(p.voted?'aw-voted':'aw-wait')+'">'+
          (p.voted?'✓ Ya votó':'Pendiente')+'</span></li>').join('')||'<li>Sin coincidencias</li>';
      }
      for(const b of filters)b.onclick=()=>{filter=b.dataset.filter;show()};
      search.oninput=show;
      const actions=body.querySelector('.aw-follow');
      actions.append(control('Volver',()=>panel({phase,total,adminVoted}),true),
        control('Actualizar lista',()=>run(()=>participation(filter,search.value))));
      show();
    }

    function printAwards(state,special=false){
      const titles=special?specialTitles:premios.map(([name])=>name);
      const folder='./premios-2026/';
      const bundle=folder+(special?'Premios-extraoficiales-2026.pdf':'Barrio-Awards-2026.pdf');
      screen('<p class="aw-label">Barrio Awards · 2026</p><h2>'+(special?'Premios extraoficiales':'Imprimir premios')+'</h2><div class="aw-filters" role="group" aria-label="Tipo de premio"></div>'+
        '<div class="aw-print"><p>Abre el PDF y elige Imprimir. Usa papel opalina tamaño carta, orientación vertical, a una cara y al 100 %. Recorta por las marcas exteriores.</p>'+
        '<div class="aw-pdf-links"><a target="_blank" rel="noopener" href="'+bundle+'">Imprimir los '+titles.length+' premios</a>'+
        '<a href="'+bundle+'" download>Descargar PDF</a></div>'+
        '<p class="aw-print-info">'+(special?'2 hojas · 3 premios fuera de votación':'5 hojas · 2 premios por hoja')+' · 18.4 × 12 cm cada uno</p>'+
        '<label>Premio individual<select>'+titles.map((name,i)=>'<option value="'+(i+1)+'">'+escape(name)+'</option>').join('')+'</select></label>'+
        '<img class="aw-proof" alt="">'+
        '<div class="aw-pdf-links"><a class="aw-single" target="_blank" rel="noopener">Imprimir este premio</a>'+
        '<a class="aw-save" download>Descargar PDF</a></div>'+
        '<p class="aw-print-info">1 premio en la mitad superior de la hoja. Sin nombres ni resultados.</p></div>');
      const filters=body.querySelector('.aw-filters');
      for(const [i,label] of ['De la votación (10)','Extraoficiales (3)'].entries()){
        const tab=control(label,()=>{if(special!==Boolean(i))printAwards(state,Boolean(i))});
        tab.setAttribute('aria-pressed',String(special===Boolean(i)));
        filters.append(tab);
      }
      const select=body.querySelector('select');
      const proof=body.querySelector('.aw-proof');
      function update(){
        const file=folder+(special?'especial-':'premio-')+String(select.value).padStart(2,'0');
        proof.alt='Vista previa de '+titles[Number(select.value)-1];
        proof.src=file+'.webp';
        body.querySelector('.aw-single').href=file+'.pdf';
        body.querySelector('.aw-save').href=file+'.pdf';
      }
      select.onchange=update;
      update();
      control('Volver a administración',()=>panel(state),true);
    }

    async function printSummary(){
      const {phase,copies}=await request('printSummary');
      if(!Array.isArray(copies)||copies.length!==premios.length||!copies.every(n=>Number.isSafeInteger(n)&&n>=0)){
        throw Error('No se pudo comprobar el número de premios. Vuelve a intentarlo.');
      }
      const final=['closed','archived'].includes(phase);
      const extra=copies.reduce((sum,n)=>sum+Math.max(0,n-1),0);
      const total=copies.reduce((sum,n)=>sum+n,0)+specialTitles.length;
      const ties=copies.filter(n=>n>1).length;
      const zero=copies.filter(n=>n===0).length;
      const label=phase==='draft'?'Votación por abrir':final?'Conteo definitivo':'Conteo provisional · Puede cambiar';
      const overview=ties?(ties===1?'1 categoría con empate':ties+' categorías con empate'):(zero===copies.length?'Aún no hay votos':'Sin empates en primer lugar');
      const rows=(test)=>copies.map((n,i)=>{
        if(!test(n))return '';
        const file='./premios-2026/premio-'+String(i+1).padStart(2,'0')+'.pdf';
        return '<li><div><b>'+escape(premios[i][0])+'</b><small>'+
          (n>1?n+' reconocimientos en total · '+(n===2?'1 copia extra':(n-1)+' copias extra'):n?'1 reconocimiento':'Sin votos válidos')+
          '</small></div>'+(n?'<a href="'+file+'" target="_blank" rel="noopener" aria-label="Abrir PDF de '+escape(premios[i][0])+'">Abrir PDF</a>':'')+'</li>';
      }).join('');
      screen('<p class="aw-label">'+label+'</p><h2>'+overview+'</h2>'+
        '<div class="aw-stats"><b>'+extra+'<small>Copias extra</small></b><b>'+total+'<small>Premios en total</small></b></div>'+
        '<p>El total incluye los 3 premios especiales. Solo cuentan los empates en primer lugar.</p>'+
        (ties?'<div class="aw-copy-box"><h3>Para imprimir de nuevo</h3><p>Si ya imprimiste un juego completo, abre cada PDF e imprime solo las copias extra indicadas.</p><ul class="aw-copies">'+rows(n=>n>1)+'</ul></div>':'')+
        (zero?'<ul class="aw-copies">'+rows(n=>n===0)+'</ul>':'')+
        (copies.some(n=>n===1)?'<details class="aw-guide"><summary>Categorías con un reconocimiento</summary><ul class="aw-copies">'+rows(n=>n===1)+'</ul></details>':'')+
        '<div class="aw-print"><div class="aw-pdf-links"><a target="_blank" rel="noopener" href="./premios-2026/Barrio-Awards-2026.pdf">10 premios de la votación</a><a target="_blank" rel="noopener" href="./premios-2026/Premios-extraoficiales-2026.pdf">3 premios especiales</a></div></div>');
      if(!final)control('Actualizar conteo',()=>run(printSummary));
      control('Volver a administración',()=>run(async()=>panel(await request('status'))),true);
    }

    async function waitingRoom(state){
      const {mountPosada}=await import('./posada.js?v=posada30');
      if(!dialog.open || !dialog.isConnected)return;
      message.textContent='';
      const host=document.createElement('div');
      const wasFull=Boolean(document.fullscreenElement);
      dialog.classList.add('aw-holding');
      dialog.setAttribute('aria-label','Posada IMJU 2026');
      dialog.append(host);
      let dispose,ended=false;
      function leave(){
        if(ended)return;
        ended=true;
        dispose?.();host.remove();
        dialog.classList.remove('aw-holding');
        dialog.setAttribute('aria-label','Barrio Awards 2026');
      }
      function exitFull(){
        if(!wasFull && document.fullscreenElement===document.documentElement)
          document.exitFullscreen().catch(()=>{});
      }
      function back(){
        leave();exitFull();
        dialog.removeEventListener('close',cleanup);
        panel(state);
        run(async()=>panel(await request('status')));
      }
      function cleanup(){leave();exitFull()}
      dialog.addEventListener('close',cleanup,{once:true});
      // Si se cerró la votación, preparar la gala mientras se proyecta el fondo.
      const prepare=async()=>{
        const results=await request('results',{ceremony:true});
        if(results.specials?.length!==3)throw Error('Actualiza la página para cargar los premios especiales.');
        return {groups:ranking(results.counts,people),specials:results.specials,presenterIds:results.presenterIds};
      };
      let cached;
      try{
        dispose=mountPosada(host,{back,start:async()=>{
          const data=(await cached) || await prepare();
          if(ended || !dialog.open || !dialog.isConnected)return;
          leave();
          ceremony(data.groups,data.specials,false,data.presenterIds);
        }});
        if(['closed','archived'].includes(state.phase))cached=prepare().catch(()=>null);
      }catch(error){cleanup();throw error}
    }

    function panel(state){
      const labels={draft:'Por abrir',paused:'En pausa',open:'Votación abierta',closed:'Votación cerrada',archived:'Gala archivada'};
      const tips={
        draft:'Revisa las fotos y las preguntas antes de abrir la votación.',
        open:'Los jóvenes pueden votar desde Inicio. Pausa si necesitas interrumpir la votación.',
        paused:'Puedes reanudar la votación o cerrarla para revelar los premios.',
        closed:'Ya puedes ver los resultados o proyectar la ceremonia.',
        archived:'La ceremonia y los resultados están disponibles en Accesos.'
      };
      screen('<p class="aw-label">IMJU Escuinapa · Coordinación</p><h2>'+labels[state.phase]+'</h2>'+
        '<div class="aw-stats"><b>'+state.total+'<small>Boletas recibidas</small></b><b>10<small>Premios</small></b></div><p>'+tips[state.phase]+'</p>');
      function change(action){
        run(async()=>panel(await request(action)));
      }
      if(state.adminVoted)body.insertAdjacentHTML('beforeend','<p class="aw-official">✓ Voto de coordinación incluido en el total</p>');
      else if(state.phase==='open')control('Emitir mi voto oficial',()=>run(()=>ballot()));
      control('Ver quién votó y quién falta',()=>run(()=>participation()),true);
      control('Proyectar fondo · Posada IMJU 2026',()=>run(()=>waitingRoom(state)));
      control('Ver empates sin nombres',()=>run(printSummary));
      control('Imprimir premios',()=>printAwards(state),true);
      if(['closed','archived'].includes(state.phase)){
        control('Iniciar ceremonia',()=>run(async()=>{
          const results=await request('results',{ceremony:true});
          ceremony(ranking(results.counts,people),results.specials,false,results.presenterIds);
        }));
        if(state.phase==='closed')control('Archivar y quitar de Inicio',()=>run(async()=>{
          const archived=await request('archive');
          if(home)button.remove();
          panel(archived);
        }),true);
        control('Revelar nombres y votos',()=>run(async()=>{
          if(!confirm('Esta pantalla revela a los ganadores y los votos de cada categoría. ¿Quieres verlos? Para preparar reconocimientos sin saber quién ganó, pulsa Cancelar y elige «Ver empates sin nombres».')){
            message.textContent='';return;
          }
          const results=await request('results');
          const groups=ranking(results.counts,people);
          screen('<h2>Resultados privados</h2><p>'+results.total+' boletas'+(results.adminVoted?' (incluida la de coordinación)':'')+'. Porcentajes sobre los votos de cada premio.</p>');
          control('Volver',()=>panel(state),true);
          groups.forEach((rows,i)=>{
            body.insertAdjacentHTML('beforeend','<h3>'+premios[i][0]+'</h3>'+(rows.length?rows.map(r=>'<div class="aw-result">'+avatar(r)+'<div><b>'+escape(r.nombre)+'</b><br>'+r.votos+' votos · '+r.porcentaje+' %'+(r.votos===rows[0].votos?' · '+(rows[1]?.votos===r.votos?'Empate':'Ganador'):'')+'</div></div>').join(''):'<p>Sin votos</p>'));
          });
        }),true);
      }else{
        if(state.phase==='open')control('Pausar votación',()=>change('pause'));
        else control(state.phase==='draft'?'Abrir votación':'Reanudar votación',()=>change('open'));
        control('Vista previa de la boleta',()=>run(()=>ballot(state)),true);
        if(state.phase!=='draft')control('Cerrar y preparar ceremonia',()=>{
          if(confirm((state.adminVoted?'':'Coordinación aún no ha votado. ' )+'¿Cerrar definitivamente la votación? Ya nadie podrá enviar su boleta.'))change('close');
        },true);
      }
      body.insertAdjacentHTML('beforeend','<details class="aw-guide"><summary>Cómo llamar a quienes presentan</summary><p>Avanza desde el título para llamar a dos jóvenes. Cuando estén al frente, avanza otra vez para iniciar las nominaciones. La primera persona las presenta y la segunda anuncia el resultado al abrir el sobre.</p><p>Si alguien falta, pulsa 1 o 2 en el teclado según su posición. El reemplazo se mantiene durante esta presentación. Si faltan personas disponibles, el turno lo toma coordinación. Los ensayos usan presentadores ficticios.</p></details>');
      control('Ensayar los 3 especiales con nombres reales',()=>run(async()=>{
        const {specials}=await request('specialRehearsal');
        ceremony([],specials,true);
      }),true);
      control('Ensayar la gala con nombres ficticios',()=>{
        const cast=['Ana López','Diego Marín','Luz Pérez'];
        const practice=specialTitles.map((_,i)=>({nominees:cast.slice(0,i?3:2),winner:cast[i],first:cast[1]}));
        ceremony(premios.map((_,i)=>cast.map((_,j)=>({nombre:cast[(i+j)%3],votos:3-j}))),practice,true);
      },true);
      body.insertAdjacentHTML('beforeend','<details class="aw-guide"><summary>Consultar las 10 categorías</summary><ol>'+premios.map(([name],i)=>'<li><b>'+name+'</b><br>'+preguntas[i][0]+'</li>').join('')+'</ol></details>');
    }

    function ceremony(groups,specials,rehearsal=false,presenterIds=[]){
      if(!specials || specials.length!==3)throw Error('Actualiza la página para cargar los premios especiales.');
      const specialOnly=!groups.length;
      const offset=premios.length;
      const total=offset+specials.length;
      const ids=new Set(presenterIds);
      const roster=rehearsal
        ? ['Renata','Gabriel','Camila','Samuel','Irene','Bruno','Elena','Nicolás'].map((nombre,i)=>({id:'demo'+i,nombre}))
        : people.filter(p=>ids.has(p.id) && p.activo===true && !p.muestra && p.nombre?.trim());
      const hosts=presenterPlan(roster,groups,specials,offset);
      let replaceHost=null;
      const descriptions=[
        'Por abrir espacios para que se escuche la voz de los jóvenes de Escuinapa.',
        'Por recibir a cada persona con una sonrisa desde primera hora.',
        'Por la calidez con la que orientas a quienes llegan por la tarde.'
      ];
      const lineup=premios.concat(specialTitles.map((name,i)=>[name,descriptions[i]]));
      dialog.classList.add('aw-stage');
      const header=dialog.querySelector('.aw-head');
      header.querySelector('b').textContent=rehearsal?(specialOnly?'ENSAYO · Especiales':'ENSAYO · Nombres ficticios'):'Barrio Awards · 2026';
      header.querySelector('button').textContent='Salir';
      const mute=document.createElement('button');
      mute.type='button';mute.className='aw-back';
      header.insertBefore(mute,header.querySelector('button'));
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const trophy='<svg class="aw-cup" aria-hidden="true" viewBox="0 0 150 120" fill="none" stroke="currentColor" stroke-width="2">'+
        '<path d="M45 17H20Q20 54 55 61M105 17H130Q130 54 95 61M42 10H108Q108 58 75 79Q42 58 42 10ZM75 79V100M56 101H94L100 109H50ZM27 109H42M108 109H123"/>'+
        '<path fill="currentColor" stroke="none" d="M75 20Q78 38 92 40Q78 42 75 61Q72 42 58 40Q72 38 75 20M16 57L18 64L25 66L18 68L16 76L14 68L7 66L14 64ZM134 57L136 64L143 66L136 68L134 76L132 68L125 66L132 64Z"/></svg>';
      let timer,audio,enabled=false,primary,previous,lockedUntil=0;
      let serial=0;
      function after(ms,fn){
        const ticket=serial;
        timer=setTimeout(()=>{if(ticket===serial && dialog.open && dialog.isConnected)fn()},ms);
      }
      let track;
      function silence(){
        track?.disconnect();
        track=null;
      }
      function stop(){
        clearTimeout(timer);
        stopAudio();
      }
      function chime(notes){
        if(!enabled)return;
        try{
          const Audio=window.AudioContext || window.webkitAudioContext;
          if(!audio)audio=new Audio();
          audio.resume().catch(()=>{});
          silence();
          track=audio.createGain();
          track.connect(audio.destination);
          const now=audio.currentTime;
          for(const [freq,start,duration,level] of notes){
            const sound=audio.createOscillator(),volume=audio.createGain();
            sound.frequency.value=freq;
            const t=now+start;
            volume.gain.setValueAtTime(.0001,t);
            volume.gain.exponentialRampToValueAtTime(level,t+.025);
            volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
            sound.connect(volume);volume.connect(track);
            sound.start(t);sound.stop(t+duration+.05);
          }
        }catch{stopAudio()}
      }
      function stopAudio(){
        silence();
        enabled=false;mute.textContent='Activar sonido';mute.setAttribute('aria-pressed','false');
        if(audio){audio.close().catch(()=>{});audio=null}
      }
      stopAudio();
      mute.onclick=()=>{
        if(enabled)return stopAudio();
        enabled=true;mute.textContent='Silenciar';mute.setAttribute('aria-pressed','true');
        chime([[523,0,.7,.09],[784,.16,1,.08]]);
      };
      const fanfare=()=>chime([523,659,784,1047,1319,1568].map((f,j)=>[f,j*.115,1.85,.085]));
      function celebrate(){
        fanfare();
        sparkle();
        if(!enabled || !audio || !track)return;
        try{
          const rate=audio.sampleRate;
          const sound=audio.createBuffer(1,Math.floor(rate*2.5),rate);
          const data=sound.getChannelData(0);
          for(let n=0;n<180;n++){
            const start=Math.floor(Math.random()*rate*2.2);
            for(let j=0;j<.07*rate;j++){
              data[start+j]+=(Math.random()-.5)*.19*Math.exp(-j/(.012*rate))*(1-start/data.length);
            }
          }
          const applause=audio.createBufferSource();
          applause.buffer=sound;applause.connect(track);applause.start(audio.currentTime+.48);
        }catch{}
      }
      dialog.addEventListener('close',stop,{once:true});
      function scene(kind,html,back=null){
        clearTimeout(timer);
        serial++;
        previous=back;
        primary=null;
        replaceHost=null;
        lockedUntil=performance.now()+450;
        body.dataset.scene=kind;
        screen('<div class="aw-lights" aria-hidden="true"><i></i><i></i></div><div class="aw-frame">'+html+'</div><div class="aw-cues"></div>');
      }
      function cue(label,fn,secondary=false){
        const b=control(label,()=>{if(performance.now()>=lockedUntil)fn()},secondary);
        body.querySelector('.aw-cues').append(b);
        if(!secondary)primary=b;
      }
      // Los presentadores USB y Bluetooth suelen emular un teclado.
      const nextKeys=new Set(['PageDown','ArrowRight','ArrowDown','Enter',' ','Spacebar','MediaTrackNext','n','N']);
      const backKeys=new Set(['PageUp','ArrowLeft','ArrowUp','Backspace','MediaTrackPrevious','p','P']);
      let keyboardFocus=false;
      const showControls=()=>dialog.classList.remove('aw-project');
      dialog.addEventListener('pointermove',showControls);
      dialog.addEventListener('pointerdown',()=>{keyboardFocus=false;showControls()});
      // Algunos mandos envían un clic de ratón en lugar de una tecla.
      body.addEventListener('click',e=>{
        if(!e.target.closest('.aw-frame') || e.target.closest('button,a') || busy ||
           performance.now()<lockedUntil || body.dataset.scene==='final' || !primary)return;
        dialog.classList.add('aw-project');
        primary.click();
      });
      dialog.addEventListener('keydown',e=>{
        if(!dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.isComposing)return;
        if(e.key==='Tab'){keyboardFocus=true;showControls();return}
        if(replaceHost && (e.key==='1' || e.key==='2')){
          e.preventDefault();e.stopPropagation();
          if(!e.repeat && !busy && performance.now()>=lockedUntil)replaceHost(Number(e.key)-1);
          return;
        }
        if(e.key==='F5'){
          e.preventDefault();
          if(body.dataset.scene!=='intro' && body.dataset.scene!=='specials')return;
        }
        const forward=nextKeys.has(e.key) || e.key==='F5';
        if(!forward && !backKeys.has(e.key))return;
        if((e.key==='Enter' || e.key===' ') && e.target?.tagName==='BUTTON' &&
           keyboardFocus && !dialog.classList.contains('aw-project')){
          if(e.repeat)e.preventDefault();
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        if(e.repeat || busy || performance.now()<lockedUntil)return;
        keyboardFocus=false;
        dialog.classList.add('aw-project');
        if(forward){
          if(primary && body.dataset.scene!=='final')primary.click();
        }else if(previous){
          silence();previous();
        }
      },true);
      function sparkle(){
        if(reduced)return;
        const layer=body.querySelector('.aw-lights');
        for(let n=0;n<58;n++){
          const paper=document.createElement('i');
          paper.className='aw-confetti';
          paper.style.left=Math.random()*99+'%';
          paper.style.animationDelay=Math.random()*1.3+'s';
          paper.style.animationDuration=(2.2+Math.random()*1.7)+'s';
          layer.append(paper);
        }
      }
      function intro(){
        scene('intro',trophy+'<p class="aw-label">IMJU Escuinapa · Posada 2026</p><h2>Barrio <em>Awards</em></h2><p>Una noche de gala para quienes sobrevivieron a las jornadas de limpieza.</p>');
        cue('Comenzar la gala',()=>{fanfare();title(0)});
      }
      function interlude(){
        scene('specials',trophy+'<p class="aw-label">Barrio Awards · 2026</p><h2>Premios <em>especiales</em></h2><p>Tres reconocimientos para quienes hacen comunidad en Escuinapa.</p>',
          specialOnly?null:()=>outcome(offset-1));
        fanfare();cue('Presentar el primer premio',()=>title(offset));
      }
      function title(i){
        const html=i<offset?heading(i):'<p class="aw-label">Reconocimiento especial · '+(i+1)+' de '+total+'</p><h2>'+lineup[i][0]+'</h2><p>'+lineup[i][1]+'</p>';
        scene('title',html,i===0?intro:i===offset?interlude:()=>outcome(i-1));
        const hasPrize=i>=offset || groups[i].length>0;
        cue(hasPrize?'Llamar a presentar':'Continuar',()=>hasPrize?callHosts(i):outcome(i));
        if(i && !(specialOnly && i===offset))cue('Premio anterior',()=>title(i-1),true);
      }
      function callHosts(i){
        const pair=hosts.pairs[i];
        const roles=['Presenta las nominaciones','Anuncia el resultado'];
        const cards=pair.map((p,j)=>{
          const person=p || {nombre:'Coordinación'};
          return '<div style="--delay:'+j*.25+'s">'+avatar(person)+
            '<strong>'+escape(person.nombre)+'</strong><span class="aw-role">'+roles[j]+'</span></div>';
        }).join('');
        scene('hosts',award(i)+'<h2>¡Pasen al escenario!</h2><div class="aw-names aw-hosts">'+cards+'</div>',()=>title(i));
        chime([[392,0,1.2,.045],[523,.15,1.4,.06],[659,.35,1.6,.06],[784,.52,2,.055]]);
        replaceHost=j=>{if(hosts.replace(i,j))callHosts(i)};
        cue('Presentar nominaciones',()=>present(i));
        pair.forEach((person,j)=>{
          if(person)cue('Sustituir '+(j+1),()=>replaceHost(j),true);
        });
      }
      function portraits(list){
        return '<div class="aw-names">'+list.map((p,j)=>'<div style="--delay:'+Math.min(j*.22,1)+'s">'+
          avatar(p)+'<strong>'+escape(p.nombre)+'</strong></div>').join('')+'</div>';
      }
      function monogram(name){
        const letters=name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('');
        return '<span aria-hidden="true" class="aw-monogram">'+escape(letters)+'</span>';
      }
      function medallions(names){
        return '<div class="aw-names aw-medals">'+names.map((name,j)=>
          '<div style="--delay:'+j*.24+'s">'+monogram(name)+'<strong>'+escape(name)+'</strong></div>').join('')+'</div>';
      }
      const award=i=>'<p class="aw-label">'+lineup[i][0]+'</p>';
      // Cada integrante recibe el mismo tiempo y el mismo tratamiento visual.
      // La posición al presentar nunca indica cuántos votos obtuvo.
      function castFor(i){
        if(i>=offset)return specials[i-offset].nominees.map(nombre=>({nombre}));
        const group=groups[i];
        return group.filter((r,n)=>n<3 || r.votos===group[2].votos)
          .sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
      }
      const wings='<svg viewBox="0 0 600 240" class="aw-wings" aria-hidden="true" fill="none" stroke="currentColor">'+
        [false,true].map(mirror=>'<g transform="'+(mirror?'translate(600 0) scale(-1 1)':'translate(0 0)')+'">'+
          Array.from({length:14},(_,n)=>'<path d="M278 207 L'+(26+n*13)+' '+(139-n*8)+' L'+(7+n*14)+' '+(131-n*8)+'" opacity="'+(.32+n*.042)+'"/>').join('')+
          '<path d="M272 209 Q198 199 186 111 M266 213 Q187 201 182 133" stroke-width="1.6"/>'+
          Array.from({length:9},(_,n)=>'<path transform="translate(298,98) rotate('+(78-n*8)+') translate(0,116)" fill="currentColor" d="M0 0Q-12 8 -15 24Q-2 16 0 0Z"/>').join('')+
          '<path d="M151 18l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="currentColor"/></g>').join('')+'</svg>';
      function spotlight(i,list,j,hold=false){
        const person=list[j];
        const next=()=>j+1<list.length?spotlight(i,list,j+1):nominees(i,list);
        const prev=()=>j?spotlight(i,list,j-1,true):callHosts(i);
        const portrait=i>=offset?monogram(person.nombre):avatar(person);
        const counter=String(j+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
        scene('solo',award(i)+'<div class="aw-spot">'+wings+'<div class="aw-portrait">'+portrait+'</div></div>'+
          '<h2 class="aw-cast-name">'+escape(person.nombre)+'</h2>'+
          '<div class="aw-position">Nominación &nbsp; '+counter+'</div>',prev);
        const picture=body.querySelector('.aw-portrait img');
        if(picture){
          picture.loading='eager';
          picture.onerror=()=>{if(picture.isConnected)picture.replaceWith(document.createTextNode(person.nombre.trim().charAt(0)))};
        }
        chime([[392,0,1.8,.052],[587.33,.13,1.8,.046],[783.99,.4,2,.04]]);
        cue(j+1===list.length?'Ver al grupo':'Siguiente nominación',next);
        cue('Volver',prev,true);
        if(!hold)after(4000,next);
      }
      function present(i){
        const list=castFor(i);
        if(!list.length){outcome(i);return}
        spotlight(i,list,0);
      }
      function nominees(i,list=castFor(i)){
        const cards=i>=offset?medallions(list.map(p=>p.nombre)):portraits(list);
        scene('nominees',award(i)+'<h2>'+(i>offset?'Nominadas':i===offset?'Nominados':'Nominaciones')+'</h2>'+cards,
          ()=>spotlight(i,list,list.length-1,true));
        const gallery=body.querySelector('.aw-names');
        if(list.length>3)gallery.classList.add('aw-ensemble');
        if(list.length>8)gallery.classList.add('aw-many');
        chime([[392,0,1.5,.04],[493.88,.1,1.5,.05],[587.33,.23,1.6,.055],[784,.45,2,.055]]);
        cue('Pasar al sobre',()=>envelope(i));
        cue('Repetir nominaciones',()=>present(i),true);
        cue('Leer la categoría',()=>title(i),true);
      }
      function envelope(i){
        scene('envelope',award(i)+'<div class="aw-envelope" aria-hidden="true"><i></i><b>BA</b></div><h2>Y el premio es para…</h2>',()=>nominees(i));
        cue('Abrir el sobre · 5 s',()=>{
          const box=body.querySelector('.aw-envelope');
          box.classList.add('aw-opening');
          body.querySelector('.aw-frame').classList.add('aw-dim');
          previous=()=>envelope(i);
          lockedUntil=performance.now()+500;
          primary.textContent='Revelar ahora';
          const reveal=()=>{
            if(!dialog.open || !dialog.isConnected || !box.isConnected)return;
            if(i===offset)surprise(i);
            else outcome(i);
          };
          primary.onclick=()=>{if(performance.now()>=lockedUntil)reveal()};
          const beats=Array.from({length:16},(_,j)=>[120+j*5,4.35*(1-Math.pow(1-j/16,1.8)),.22,.065+j*.004]);
          chime(beats);
          after(5000,reveal);
        });
        cue('Volver a nominaciones',()=>{silence();nominees(i)},true);
      }
      // Una secuencia continua. No se registra un ganador provisional en los resultados.
      function surprise(i){
        scene('announcement',award(i)+'<h2>¡El ganador es…!</h2>'+medallions([specials[0].first]));
        chime([[523,0,1,.08],[659,.14,1,.08],[784,.3,1.2,.09]]);
        after(2600,()=>{
          body.dataset.scene='signal';
          chime([[225,0,.15,.05],[132,.13,.24,.055],[76,.28,.46,.06]]);
          after(800,()=>{
            scene('correction','<p class="aw-label">Un momento, plebes</p><h2>Vamos a rectificar…</h2><p>¡Nos pasaron el sobre equivocado!</p>');
            chime([[196,.18,.65,.07],[196,1.15,.65,.07],[294,2.15,.9,.08]]);
            after(3400,()=>outcome(i));
          });
        });
      }
      function outcome(i){
        if(i>=offset){
          const caption=i===offset?'¡Ahora sí, el ganador es…!':'¡La ganadora es…!';
          scene('winner',award(i)+'<h2>'+caption+'</h2>'+medallions([specials[i-offset].winner]),()=>envelope(i));
          lockedUntil=performance.now()+1600;
        }else{
          const group=groups[i];
          if(!group.length){
            scene('empty',award(i)+'<h2>Sin votos</h2>',()=>title(i));
            advance(i);return;
          }
          const list=group.filter(r=>r.votos===group[0].votos);
          scene('winner',award(i)+'<h2>'+(list.length>1?'¡Comparten el premio!':'¡Felicidades!')+'</h2>'+portraits(list),()=>envelope(i));
          lockedUntil=performance.now()+1100;
        }
        celebrate();advance(i);
      }
      function advance(i){
        if(i===offset-1)cue('Premios especiales',interlude);
        else if(i<total-1)cue('Siguiente premio',()=>title(i+1));
        else cue('Gran final',()=>{
          scene('final',trophy+'<p class="aw-label">Barrio Awards · 2026</p><h2>¡Gracias, plebes!</h2><p>Por las risas, la chamba y cada mano que se levantó para ayudar. Ustedes hacen barrio.</p>',()=>outcome(i));
          celebrate();
          cue('Salir de la gala',close);
          cue('Volver al último premio',()=>title(i),true);
        });
        if(i>=offset || groups[i].length)cue('Repetir revelación',()=>envelope(i),true);
        cue('Repetir categoría',()=>title(i),true);
      }
      if(specialOnly)interlude();else intro();
    }
    if(directSummary){
      directSummary=false;
      run(printSummary);
    }else if(admin)run(async()=>panel(await request('status')));
    else run(ballot);
  };
  if(directSummary){
    button.click();
    const url=new URL(location.href);
    url.searchParams.delete('premios');
    history.replaceState(history.state,'',url);
  }
}
