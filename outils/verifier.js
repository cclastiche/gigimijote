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
 await b.close();s.close();process.exit(mal?1:0)});
