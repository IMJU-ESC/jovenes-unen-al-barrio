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
  if(home){
    const state=await request('status');
    if(admin && state.phase==='archived')return;
    if(!host.isConnected)return;
    if(!admin){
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
    }
    function heading(i){
      return '<p class="aw-label">'+(i<7?'Premios de la cura':'Grandes reconocimientos')+' · '+(i+1)+' de 10</p><h2>'+premios[i][0]+'</h2><p>'+premios[i][1]+'</p>';
    }

    async function ballot(){
      const {people:roster}=await request('list');
      const votes=premios.map(()=>null);
      const photos=new Map();
      const chosen=id=>roster.find(p=>p.id===id);
      function pick(i,editing=false){
        screen(heading(i)+'<label>Elige a un compañero<select><option value="">Omitir esta categoría</option>'+
          roster.map(p=>'<option value="'+escape(p.id)+'">'+escape(p.nombre)+'</option>').join('')+
          '</select></label><div class="aw-person"></div>');
        const select=body.querySelector('select'),preview=body.querySelector('.aw-person');
        select.value=votes[i] || '';
        function show(){
          const p=chosen(select.value);
          preview.innerHTML=p?avatar(p)+'<b>'+escape(p.nombre)+'</b>':'';
          if(!p || photos.has(p.id))return;
          request('photo',{id:p.id}).then(({foto})=>{
            photos.set(p.id,true);p.foto=foto;
            if(preview.isConnected && p.id===select.value)preview.innerHTML=avatar(p)+'<b>'+escape(p.nombre)+'</b>';
          }).catch(()=>{});
        }
        select.onchange=()=>{votes[i]=select.value || null;dirty=votes.some(Boolean);show()};
        show();
        if(i>0&&!editing)control('Atrás',()=>pick(i-1),true);
        const next=()=>editing||i===9?review():pick(i+1);
        control(editing?'Volver al resumen':i===9?'Revisar mi voto':'Siguiente',next);
        const skip=document.createElement('p');
        skip.textContent='Puedes dejar categorías sin elegir. Enviarás tu voto al final.';
        body.append(skip);
      }
      function review(){
        screen('<h2>Revisa tus elecciones</h2><p>Toca una categoría para cambiarla. Al enviar, tu participación queda registrada y las elecciones se suman por categoría.</p>');
        premios.forEach(([name],i)=>control(name+' · '+(chosen(votes[i])?.nombre||'Omitida'),()=>pick(i,true),true));
        if(votes.some(Boolean))control('Confirmar y enviar mi voto secreto',()=>run(async()=>{
          await request('vote',{votes});
          dirty=false;button.disabled=true;button.textContent='Barrio Awards 2026 · Voto recibido';
          screen('<h2>¡Listo, plebe!</h2><p>Tu voto quedó registrado. Nos vemos en la posada.</p>');
          control('Volver al inicio',close);
        }));
        else message.textContent='Elige al menos una categoría para enviar.';
      }
      pick(0);
    }

    function panel(state){
      const labels={draft:'Por abrir',paused:'En pausa',open:'Votación abierta',closed:'Votación cerrada',archived:'Gala archivada'};
      screen('<h2>'+labels[state.phase]+'</h2><p>'+state.total+' participantes · IMJU Escuinapa</p>');
      function change(action){
        run(async()=>panel(await request(action)));
      }
      if(['closed','archived'].includes(state.phase)){
        control('Iniciar ceremonia',()=>run(async()=>{
          const results=await request('results');
          ceremony(ranking(results.counts,people));
        }));
        if(state.phase==='closed')control('Archivar y quitar de Inicio',()=>run(async()=>{
          const archived=await request('archive');
          if(home)button.remove();
          panel(archived);
        }),true);
        control('Consultar resultados privados',()=>run(async()=>{
          const results=await request('results');
          const groups=ranking(results.counts,people);
          screen('<h2>Resultados privados</h2><p>'+results.total+' participantes. Porcentajes sobre los votos de cada premio.</p>');
          control('Volver',()=>panel(state),true);
          groups.forEach((rows,i)=>{
            body.insertAdjacentHTML('beforeend','<h3>'+premios[i][0]+'</h3>'+(rows.length?rows.map(r=>'<p>'+escape(r.nombre)+' · '+r.votos+' votos · '+r.porcentaje+' %</p>').join(''):'<p>Sin votos</p>'));
          });
        }),true);
      }else{
        if(state.phase==='open')control('Pausar votación',()=>change('pause'));
        else control(state.phase==='draft'?'Abrir votación':'Reanudar votación',()=>change('open'));
        control('Actualizar participación',()=>change('status'),true);
        if(state.phase!=='draft')control('Cerrar y preparar ceremonia',()=>{
          if(confirm('¿Cerrar definitivamente la votación? Se ocultará para los jóvenes y podrás ver los resultados.'))change('close');
        },true);
      }
      if(state.phase==='archived')body.insertAdjacentHTML('beforeend','<p>La ceremonia y los resultados están disponibles en Accesos.</p>');
      body.insertAdjacentHTML('beforeend','<ol>'+premios.map(([name])=>'<li>'+name+'</li>').join('')+'</ol>');
    }

    function ceremony(groups){
      dialog.classList.add('aw-stage');
      dialog.querySelector('.aw-head button').textContent='Salir de la ceremonia';
      let audio;
      function applause(){
        try{
          if(!audio || audio.state==='closed')audio=new AudioContext();
          audio.resume().catch(()=>{});
          const sound=audio.createBuffer(1,Math.floor(audio.sampleRate*2.3),audio.sampleRate);
          const data=sound.getChannelData(0);
          for(let i=0;i<165;i++){
            const start=Math.floor(Math.random()*audio.sampleRate*2);
            for(let j=0;j<.07*audio.sampleRate;j++){
              data[start+j]+=(Math.random()-.5)*.22*Math.exp(-j/(.012*audio.sampleRate))*(1-start/data.length);
            }
          }
          const src=audio.createBufferSource();src.buffer=sound;src.connect(audio.destination);src.start();
        }catch{}
      }
      dialog.addEventListener('close',()=>audio?.close().catch(()=>{}),{once:true});
      function stage(i,step){
        const group=groups[i];
        if(step===0){
          screen(heading(i));
          control(group.length?'Conocer a los nominados':'Continuar',()=>stage(i,1));
          if(i)control('Premio anterior',()=>stage(i-1,0),true);
          return;
        }
        const reveal=step===2;
        const list=reveal?group.filter(r=>r.votos===group[0].votos):group.filter((r,n)=>n<3||r.votos===group[2].votos).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
        const label=!group.length?'Sin votos':reveal?(list.length>1?'¡Empate! Comparten el premio':'Y el premio es para…'):'Nominaciones';
        screen('<p class="aw-label">'+premios[i][0]+'</p><h2>'+label+'</h2><div class="aw-names">'+list.map(p=>'<div>'+avatar(p)+'<strong>'+escape(p.nombre)+'</strong></div>').join('')+'</div>');
        if(group.length&&!reveal){
          control('✉  Abrir el sobre',()=>{applause();stage(i,2)});
          control('Leer la categoría',()=>stage(i,0),true);
          return;
        }
        if(reveal && !matchMedia('(prefers-reduced-motion: reduce)').matches){
          for(let n=0;n<42;n++){
            const paper=document.createElement('i');
            paper.className='aw-confetti';
            paper.style.left=Math.random()*98+'%';
            paper.style.animationDelay=Math.random()*.8+'s';
            body.append(paper);
          }
        }
        if(i<9)control('Siguiente premio',()=>stage(i+1,0));
        else control('Finalizar gala',()=>{
          screen('<h2>¡Gracias, plebes!</h2><p>Jóvenes que Unen al Barrio · IMJU Escuinapa</p>');
          control('Salir',close);
        });
        control('Repetir categoría',()=>stage(i,0),true);
      }
      screen('<p class="aw-label">IMJU Escuinapa · Posada</p><h2>Barrio Awards 2026</h2><p>Una noche de gala para quienes sobrevivieron a las jornadas de limpieza.</p>');
      control('Comenzar',()=>stage(0,0));
    }
    if(admin)run(async()=>panel(await request('status')));
    else run(ballot);
  };
}
