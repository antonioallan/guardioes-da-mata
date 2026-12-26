const { chromium } = require(''+(process.env.PW||'/tmp/pw/node_modules/playwright-core')+''); const fs = require('fs');
const R='/home/allan/projetos/pessoal/guardioes-da-mata/';
const ARQ=['src/pintor.js','src/pintor_partes.js','src/anatomia.js','prototipo/lenhador.js','prototipo/lenhador_cabeca.js','prototipo/lenhador_tronco.js','prototipo/lenhador_tronco_f42b.js','prototipo/lenhador_bracos.js','prototipo/lenhador_maos.js','prototipo/lenhador_maos_f42e.js','prototipo/lenhador_composicao_f42e1.js','prototipo/lenhador_composicao_f42e2.js','prototipo/lenhador_composicao_f42e3.js','prototipo/lenhador_pernas.js','prototipo/lenhador_pernas_f42f1.js','prototipo/lenhador_integrado_f43.js','prototipo/lenhador_botas_f44.js','prototipo/lenhador_botas_f44f1.js','prototipo/iara.js'];
const OUT=process.env.OUT||R+'prototipo/';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const p=await (await b.newContext()).newPage(); const er=[]; p.on('pageerror',e=>er.push(e.message)); await p.goto('about:blank');
 for(const f of ARQ) await p.addScriptTag({content:fs.readFileSync(R+f,'utf8')});
 const o=await p.evaluate(()=>{
  const out={},BG='#6fb55a',mk=(w,h)=>{document.body.innerHTML='<canvas id="f" width="'+w+'" height="'+h+'"></canvas>';const cv=document.getElementById('f'),c=cv.getContext('2d');c.fillStyle=BG;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 15px sans-serif';return [cv,c];};
  const sI=()=>iaraNova(0), sL=()=>lenhadorBotas44F1(0,{corpo:CORPOS_PERNAS42F.padrao}), q={qualidade:'alta'}, qn={qualidade:'padrao'};
  const I=Pintor.renderizar(sI(),q), L=Pintor.renderizar(sL(),q), IN=Pintor.renderizar(sI(),qn), LN=Pintor.renderizar(sL(),qn); const si=sI(), sl=sL();
  const crop=(c,s,cv,reg,k,x,y,n)=>{c.drawImage(cv,(reg[0]+s.ox)*cv.escala,(reg[1]+s.oy)*cv.escala,reg[2]*cv.escala,reg[3]*cv.escala,x,y,reg[2]*k,reg[3]*k);if(n)c.fillText(n,x+2,y-6);};
  // 01 tamanho normal lado a lado
  {const [cv,c]=mk(900,330);[1,1.4,2].forEach((k,i)=>{const x=20+[0,260,540][i];c.drawImage(LN,x,40,LN.width/LN.escala*k,LN.height/LN.escala*k);c.drawImage(IN,x+(i==0?110:(i==1?150:240)),40,IN.width/IN.escala*k,IN.height/IN.escala*k);c.fillText(k+'x',x,28);});out['01_normal_lenhador_iara']=cv.toDataURL();}
  {const [cv,c]=mk(760,720);c.drawImage(I,20,10,I.width/I.escala*6,I.height/I.escala*6);out['02_iara_ampliada']=cv.toDataURL();}
  const regs={'03_cabeca_pescoco':[-24,-82,48,44,14,'Iara: cabeca e pescoco'],'04_tronco_bracos_maos':[-26,-52,52,44,14,'Iara: tronco, bracos, maos, colar'],'05_cauda_base':[-48,-72,100,100,7.5,'Iara: cauda, rocha, agua, cristais'],'06_cabelo':[-26,-80,52,70,10,'Iara: cabelo']};
  for(const k in regs){const r=regs[k],[cv,c]=mk(r[2]*r[4]+40,r[3]*r[4]+50);crop(c,si,I,r,r[4],20,30,r[5]);out[k]=cv.toDataURL();}
  // 07 comparacao de cabeca no mesmo fator
  {const [cv,c]=mk(1000,520);crop(c,sl,L,[-24,-120,56,50],9,20,30,'Lenhador (4.4.1)');crop(c,si,I,[-24,-82,48,44],10.5,540,30,'Iara');out['07_cabecas_lado_a_lado']=cv.toDataURL();}
  // 08 maos lado a lado
  {const [cv,c]=mk(1000,480);crop(c,sl,L,[-48,-56,40,34],10,20,30,'Lenhador: mao livre');crop(c,si,I,[-16,-34,32,24],12,520,30,'Iara: maos');out['08_maos_lado_a_lado']=cv.toDataURL();}
  // 09 silhueta
  {const [cv,c]=mk(1000,720);c.fillStyle='#d9e4ec';c.fillRect(0,0,1000,720);const t=document.createElement('canvas');t.width=I.width;t.height=I.height;const tc=t.getContext('2d');tc.drawImage(I,0,0);tc.globalCompositeOperation='source-in';tc.fillStyle='#14202c';tc.fillRect(0,0,t.width,t.height);c.drawImage(t,20,10,t.width/I.escala*6,t.height/I.escala*6);c.drawImage(t,760,60,t.width/I.escala*1.4,t.height/I.escala*1.4);out['09_silhueta']=cv.toDataURL();}
  // 10 sem iluminacao
  {const s=sI();s.partes.forEach(q2=>{q2.mat='liso';q2.pinta=false;q2.massas=undefined;q2.textura=undefined;q2.dobras=undefined;q2.relevo=false;q2.pincelOpt=undefined;});const cv2=Pintor.renderizar(s,q),[cv,c]=mk(760,720);c.drawImage(cv2,20,10,cv2.width/cv2.escala*6,cv2.height/cv2.escala*6);out['10_sem_iluminacao']=cv.toDataURL();}
  // stats: pecas por material e por papel
  const cnt=s=>{const m={};s.partes.forEach(p=>{m[p.mat]=(m[p.mat]||0)+1});return m;};
  out.info={iara:{n:si.partes.length,mat:cnt(si),massas:si.partes.filter(p=>p.massas&&p.massas.length).length,anat:si.partes.filter(p=>p.anatomia).length,comRegiao:si.partes.filter(p=>p.regiao).length},len:{n:sl.partes.length,mat:cnt(sl),massas:sl.partes.filter(p=>p.massas&&p.massas.length).length,comRegiao:sl.partes.filter(p=>p.regiao).length},iaraBox:[si.w,si.h,si.ox,si.oy],lenBox:[sl.w,sl.h,sl.ox,sl.oy]};
  return out;});
 const info=o.info;delete o.info;for(const k in o)fs.writeFileSync(OUT+'auditoria_fase45a_'+k+'.png',Buffer.from(o[k].split(',')[1],'base64'));
 console.log(JSON.stringify(info));console.log(er.join('|')||'sem erros');await b.close();})();
