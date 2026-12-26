// Contrôle du site avant publication : node outils/verifier.js [dossier des captures]
// Ouvre toutes les pages en tailles téléphone, tablette et ordinateur. Sort en erreur si quelque chose ne va pas.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..'),PRE='/essai/',CAP=process.argv[2];
const T={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',webp:'image/webp',webmanifest:'application/manifest+json'};
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(RACINE,u.slice(PRE.length)||'index.html');
 if(!u.startsWith(PRE)||!f.startsWith(RACINE)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const TAILLES={telephone:[390,844],tablette:[820,1180],ordinateur:[1440,900]};
const PAGES=['accueil','recettes','ingredients','frigo','chercher','entrees','plats','desserts','sauces'];
s.listen(0,async()=>{const base=`http://localhost:${s.address().port}${PRE}`,b=await chromium.launch();let mal=0;
 await Promise.all(Object.entries(TAILLES).map(async([n,[width,height]])=>{
  const p=await b.newPage({viewport:{width,height},hasTouch:width<1000}),pb=new Set();
  p.on('pageerror',e=>pb.add('erreur : '+e.message));
  p.on('response',r=>r.status()>=400&&pb.add(r.status()+' '+r.url().replace(base,'')));
  await p.goto(base,{waitUntil:'networkidle'});
  if(CAP)await p.screenshot({path:`${CAP}/${n}-accueil.png`});
  const ids=await p.evaluate(()=>RECETTES.map(r=>r.id));
  if(new Set(ids).size!==ids.length)pb.add('deux recettes ont le même id');
  for(const id of [...PAGES,...ids]){await p.evaluate(i=>{location.hash=i},id);await p.waitForTimeout(30);
   const r=await p.evaluate(()=>({l:document.documentElement.scrollWidth-document.documentElement.clientWidth,t:document.querySelector('#page').innerText.trim().length,c:[...document.images].filter(i=>i.complete&&i.getAttribute('src')&&!i.naturalWidth).map(i=>i.getAttribute('src').slice(0,60))}));
   if(r.l>1)pb.add(`${id} déborde de ${r.l} px`);if(r.t<20)pb.add(id+' est vide');r.c.forEach(x=>pb.add(id+' image cassée '+x));
   if(CAP&&(id==='tajine'||id==='plats'))await p.screenshot({path:`${CAP}/${n}-${id}.png`})}
  console.log(`${n} : ${ids.length} recettes, ${pb.size?[...pb].join(' | '):'tout va bien'}`);mal+=pb.size}));
 // Chaque image citée existe.
 const src=fs.readFileSync(RACINE+'/recettes.js','utf8');
 for(const f of new Set(src.match(/img\/[\w./-]+\.(jpg|png|webp|svg)/g)))if(!fs.existsSync(path.join(RACINE,f))){console.log('fichier absent : '+f);mal++}
 // Chaque fiche suit le mode d'emploi (CLAUDE.md).
 const {R,P,F}=new Function(src+';'+fs.readFileSync(RACINE+'/plats.js','utf8')+';return {R:RECETTES,P:PLATS,F:FAMILLES}')();
 const connus=new Set([...Object.values(F).flat(),'lait']),la=f=>fs.existsSync(path.join(RACINE,f)),dit=(r,m)=>{console.log(`${r.id} : ${m}`);mal++};
 for(const r of R){const p=P[r.id];
  for(const k of ['ajout','titre','index','types','cles','ingredients','etapes'])if(!r[k])dit(r,'il manque '+k);
  if(!/^[a-z0-9-]+$/.test(r.id))dit(r,'id : minuscules, chiffres et tirets seulement');
  if(!/^\d{4}-\d\d-\d\d$/.test(r.ajout||''))dit(r,'ajout doit être une date AAAA-MM-JJ');
  (r.index||[]).filter(i=>!connus.has(i)).forEach(i=>dit(r,`« ${i} » n'est pas dans FAMILLES`));
  (r.types||[]).filter(x=>!['plat','entree','apero','dessert','sauce'].includes(x)).forEach(x=>dit(r,'type inconnu : '+x));
  if(r.famille&&!['viande','poisson','vegetarien'].includes(r.famille))dit(r,'famille inconnue : '+r.famille);
  if(r.lien&&!(['source','compte','proche'].includes(r.lien.type)&&r.lien.nom&&/^https:/.test(r.lien.url)))dit(r,'lien incomplet');
  if(r.types?.includes('plat')&&!r.famille)dit(r,'plat sans famille');
  if(!p){dit(r,'absente de plats.js');continue}
  if(!p.n)dit(r,'pas de nom court');
  if(!p.p&&!p.d)dit(r,'ni photo ni illustration');
  if(p.p&&!['c','r'].includes(p.p))dit(r,'p doit être "c" ou "r"');
  if(p.p)for(const x of ['','-s'])if(!la(`img/plats/${r.id}${x}.webp`))dit(r,`photo absente : img/plats/${r.id}${x}.webp`);
  if(p.d&&!la(`img/plats/${p.d}.svg`))dit(r,`illustration absente : img/plats/${p.d}.svg`);
  if(r.types?.includes('dessert')&&!['tartes','gateaux','cuillere','petits'].includes(p.g))dit(r,'dessert sans rayon (g)')}
 for(const id in P)if(!R.some(r=>r.id===id))dit({id},'dans plats.js mais pas dans recettes.js');
 await b.close();s.close();process.exit(mal?1:0)});
