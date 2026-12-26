// Le livre : les pages, la recherche, le frigo. Données : recettes.js, plats.js. Apparence : design.css, livre.css.
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cap=s=>s&&s[0].toUpperCase()+s.slice(1),abc=(a,b)=>a.localeCompare(b,'fr'),parTitre=(a,b)=>abc(a.titre,b.titre);
const sansAccent=s=>s.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,''),slug=s=>sansAccent(s).replace(/[^a-z0-9]+/g,'-');
const ic=(k,w=2.4)=>`<svg class="ic" viewBox="0 0 24 24" stroke-width="${w}" aria-hidden="true">${k}</svg>`;
const LOUPE=ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>');
const rec=id=>RECETTES.find(r=>r.id===id),hasard=l=>l[Math.floor(Math.random()*l.length)];

/* ---------- mémoire de l'appareil ---------- */
let S={q:"",frigo:[],idee:null,coches:{},plus:0},vue='accueil',z=1;
try{z=+localStorage.getItem('taille')||1}catch{}
try{const d=JSON.parse(localStorage.getItem('carnet'));if(d)S={...S,frigo:d.frigo||[],coches:d.coches||{}}}catch{}
const garde=()=>{try{localStorage.setItem('carnet',JSON.stringify({frigo:S.frigo,coches:S.coches}))}catch{}};

/* ---------- images et cartes ---------- */
const pl=r=>PLATS[r.id]||{},nom=r=>pl(r).n||r.titre;
// Photo découpée (c), photo ronde (r) ou illustration (d). Une recette ajoutée sans fiche dans plats.js : photo ronde, ou ancien dessin.
function mets(r,t='220px',vite){
 const p=pl(r),dessins=DESIGN().image==='dessins'&&p.d,l=vite?'':' loading="lazy"';
 if(p.p&&!dessins){const b='img/plats/'+r.id;return `<span class="mets ${p.p}"><img src="${b}-s.webp" srcset="${b}-s.webp 440w, ${b}.webp 880w" sizes="${t}" alt=""${l} decoding="async"></span>`}
 if(p.d)return `<span class="mets d"><img src="img/plats/${p.d}.svg" alt=""${l} decoding="async"></span>`;
 if(r.photo)return `<span class="mets r"><img src="${esc(r.photo)}" alt=""${l}></span>`;
 const d=DESSINS[DE[r.id]];return `<span class="mets r">${d?`<img src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="50 0 200 200"><rect x="50" width="200" height="200" fill="${DESIGN().pal.creme}"/>${d.d()}</svg>`)}" alt="">`:''}</span>`}
const temps=r=>(r.cuisson||'').replace(/ ?\(.*?\)/g,'').replace(/^environ |^env\. ?/,'').replace(/ env(iron|\.).*$/,'').split(/, | ou plus| au | sous | après| pour | en tout/)[0];
const carte=r=>`<a class="carte" href="#${r.id}">${mets(r)}<span class="nom">${esc(nom(r))}</span>${temps(r)?`<span class="temps">${esc(temps(r))}</span>`:''}</a>`;
const grille=(l,c='')=>`<div class="grille ${c}">${l.map(carte).join('')}</div>`;
// Les vraies photos d'abord.
const rang=r=>pl(r).p==='c'?0:pl(r).p?1:2,beaux=l=>[...l].sort((a,b)=>rang(a)-rang(b)||parTitre(a,b));

/* ---------- catégories ---------- */
const fam=r=>pl(r).f||r.famille,est=t=>r=>r.types.includes(t),cake=r=>/^cake-/.test(r.id)&&r.types.some(t=>t==='apero'||t==='entree');
const rayon=r=>pl(r).g||(/tarte|flan|clafoutis/i.test(r.titre)?'tartes':/glace|mousse|cr[eè]me|tiramisu|cotta/i.test(r.titre)?'cuillere':/sabl[eé]|cookie|biscuit|madeleine|financier/i.test(r.titre)?'petits':'gateaux');
const plat=f=>r=>est('plat')(r)&&fam(r)===f;
const PAGES=[
 {h:'entrees',n:'Entrées et apéro',titre:'Entrées',tout:'Tout',decor:'couronne-saumon',ok:r=>est('entree')(r)||est('apero')(r),s:[
  {h:'petites-entrees',n:'Entrées',ok:r=>est('entree')(r)&&!cake(r)},{h:'aperitifs',n:'Apéro',ok:r=>est('apero')(r)&&!cake(r)},{h:'cakes',n:'Cakes salés',ok:cake}]},
 {h:'plats',n:'Plats',titre:'Plats',tout:'Tous les plats',decor:'tajine',ok:est('plat'),s:[
  {h:'viandes',n:'Viandes',ok:plat('viande')},{h:'poissons',n:'Poissons',ok:plat('poisson')},{h:'vegetarien',n:'Végétarien',ok:r=>plat('vegetarien')(r)||cake(r)&&/^cake-(courgette|feta)/.test(r.id)},{h:'autres-plats',n:'Autres plats',ok:r=>est('plat')(r)&&!fam(r)}]},
 {h:'desserts',n:'Desserts',titre:'Desserts',tout:'Tous les desserts',decor:'flan-roxane',ok:est('dessert'),s:[
  {h:'tartes',n:'Tartes et flans',g:'tartes'},{h:'gateaux',n:'Gâteaux',g:'gateaux'},{h:'cuillere',n:'À la cuillère',g:'cuillere'},{h:'biscuits',n:'Petits gâteaux',g:'petits'}].map(s=>({...s,ok:r=>est('dessert')(r)&&rayon(r)===s.g}))},
 {h:'sauces',n:'Sauces',titre:'Sauces',decor:'sauce-chorizo',ok:est('sauce'),s:[]}
].map(p=>({...p,l:RECETTES.filter(p.ok),s:p.s.map(s=>({...s,l:RECETTES.filter(s.ok)})).filter(s=>s.l.length)})).filter(p=>p.l.length);
const page=h=>PAGES.find(p=>p.h===h||p.s.some(s=>s.h===h));

/* ---------- recherche ---------- */
const TNOM={apero:"Apéritif",entree:"Entrée",plat:"Plat",dessert:"Dessert",sauce:"Sauce"},FNOM={viande:"viande",poisson:"poisson",vegetarien:"végétarien"};
const mots=s=>sansAccent(s).split(/[^a-z0-9]+/).filter(w=>w.length>1&&!/^(de|du|des|la|le|les|aux?|et|l|d)$/.test(w)).map(w=>w.length>3?w.replace(/[sx]$/,''):w);
const texte=r=>mots([r.titre,nom(r),r.cles.join(' '),r.index.join(' '),r.types.map(x=>TNOM[x]).join(' '),FNOM[fam(r)]||'',r.source||''].join(' '));
// Une faute de frappe est acceptée (tagine, tajine), seulement si rien ne correspond exactement.
const proche=(a,b)=>{if(a.length<5||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,f=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++f>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return f+a.length-i+b.length-j<=1};
const trouve=()=>{const m=mots(S.q);if(!m.length)return[];const l=ok=>RECETTES.filter(r=>{const t=texte(r);return m.every(a=>t.some(b=>ok(a,b)))});
 const net=l((a,b)=>a==='ail'?b===a:b.startsWith(a));return net.length?net:l((a,b)=>b.startsWith(a)||proche(a,b))};
const ailleurs=(sauf='')=>[...PAGES.map(p=>[p.h,p.n]),['ingredients','Les ingrédients'],['frigo','Mon frigo']].filter(x=>x[0]!==sauf).map(x=>`<a class="bt" href="#${x[0]}">${x[1]}</a>`).join('');
function resultats(){
 const q=S.q.trim(),m=mots(q),d=r=>{const t=mots(r.titre+' '+nom(r));return m.every(a=>t.some(x=>x.startsWith(a)))},l=q?trouve().sort((a,b)=>d(b)-d(a)||parTitre(a,b)):[];
 $('efface').hidden=!S.q;
 $('resultats').innerHTML=vue!=='chercher'?'':l.length?`<section class="bloc"><h2 aria-live="polite">Recettes trouvées</h2>${grille(l)}</section>`:`<div class="vide"><h2 aria-live="polite">${q?'Rien à ce nom':'Que cherchez-vous ?'}</h2><p style="margin-top:14px">${q?'Essayez un mot plus court, ou passez par ici :':'Un plat, un ingrédient, ou le nom de la personne qui a donné la recette.'}</p><div class="rang">${ailleurs()}</div></div>`}

/* ---------- pages ---------- */
const CLOCHE='<svg viewBox="0 0 200 144" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="16" r="10"/><path d="M22 116a78 86 0 0 1 156 0z" fill="var(--carte)"/><path d="M48 98a54 56 0 0 1 32-46" stroke="var(--sur-carte)"/><path d="M6 128h188" stroke-width="10"/></g></svg>';
const entete=(t,decor='',sous='')=>`<div class="entete"><h1 class="ajuste">${esc(t)}</h1>${decor?`<div class="decor" aria-hidden="true">${decor}</div>`:''}</div>${sous}`;
const filtres=(l,on)=>`<nav class="filtres" aria-label="Catégories">${l.map(x=>`<a class="bt" href="#${x[0]}"${x[0]===on?' aria-current="page"':''}>${x[1]}</a>`).join('')}</nav>`;
const reprise=()=>{const [id]=Object.entries(S.coches).filter(([i,c])=>rec(i)&&c.l.length&&Date.now()-c.t<432e5).sort((a,b)=>b[1].t-a[1].t)[0]||[];
 return id?`<a class="bt plein reprise" href="#${id}">Reprendre : ${esc(nom(rec(id)))}</a>`:''};
function accueil(){
 const recents=RECETTES.map((r,i)=>[r,i]).sort((a,b)=>abc(b[0].ajout,a[0].ajout)||b[1]-a[1]).slice(0,18).map(x=>x[0]).sort((a,b)=>rang(a)-rang(b)).slice(0,6);
 const grand=(h,t,id)=>`<a class="entree" href="#${h}"><h2>${t}</h2>${mets(rec(id)||page(h).l[0],'(max-width:599px) 150px, 364px',1)}</a>`;
 $('page').innerHTML=`<div class="in"><h1 class="titre-livre"><span class="p">Les recettes de</span> <span class="g">Maman</span></h1>
 <div class="recherche"><div class="champ">${LOUPE}<input id="cherche" type="text" enterkeyhint="search" autocomplete="off" autocapitalize="off" aria-label="Chercher une recette, un ingrédient ou une personne" placeholder="Chercher : poulet, tajine, Lulu…" value="${esc(S.q)}"><button id="efface" hidden>Effacer</button></div><div class="hors-recherche" style="display:contents">${vue==='accueil'?reprise():''}</div></div>
 <div id="resultats"></div></div>
 <div class="hors-recherche"><div class="in"><div class="trois">${grand('entrees','Entrées','couronne-saumon')}${grand('plats','Plats','tajine')}${grand('desserts','Desserts','flan-parisien')}</div><div class="tout"><a class="bt" href="#recettes">Toutes les recettes</a></div></div>
 <section class="idees nuit"><div class="in"><h2>Envie d'une idée ?</h2><div class="deux">
 <div class="idee"><div class="im"><img src="img/ingredients/citron.svg" alt=""><img src="img/ingredients/tomate.svg" alt=""></div><div><h3>Avec ce qu'il y a dans le frigo</h3><a class="bt plein" href="#frigo">Ouvrir le frigo</a></div></div>
 <div class="idee"><div class="im">${CLOCHE}</div><div><h3>Surprise sous la cloche</h3><button class="bt plein" data-idee="plat">Soulever la cloche</button></div></div></div></div></section>
 <section class="in fin"><h2 style="margin-bottom:30px">Ajouts récents</h2>${grille(recents,'six')}</section></div>`;resultats()}
const colonnes=()=>+getComputedStyle(document.documentElement).getPropertyValue('--colonnes')||4;
function recettes(){const n=colonnes()===3?3:4;
 $('page').innerHTML=`<div class="in">${entete('Recettes',mets(rec('tarte-peches')||RECETTES[0],'290px',1))}${filtres([['recettes','Tout'],...PAGES.map(p=>[p.h,p.n])],'recettes')}
 ${PAGES.map(p=>`<section class="bloc"><h2>${p.n}</h2>${(p.s.length?p.s:[p]).map(s=>`<div class="sousbloc"><div class="rayon-t"><h3>${p.s.length?s.n:'Toutes les sauces'}</h3>${s.l.length>n?`<a href="#${s.h}" aria-label="Tout voir : ${s.n}">Tout voir</a>`:''}</div>${grille(beaux(s.l).slice(0,n))}</div>`).join('')}</section>`).join('')}<div class="fin"></div></div>`}
function categorie(h){const p=page(h),s=p.s.filter(x=>x.h===h||p.h===h);
 $('page').innerHTML=`<div class="in">${entete(p.titre,mets(rec(p.decor)||p.l[0],'290px',1))}${p.s.length>1?filtres([[p.h,p.tout],...p.s.map(x=>[x.h,x.n])],h):''}
 ${s.length?s.map(x=>`<section class="bloc"><h2>${x.n}</h2>${grille(beaux(x.l))}</section>`).join(''):`<section class="bloc">${grille(beaux(p.l))}</section>`}
 <div class="fin"><h3>Et aussi</h3><div class="rang">${PAGES.filter(x=>x!==p).map(x=>`<a class="bt" href="#${x.h}">${x.n}</a>`).join('')}</div></div></div>`}

/* ---------- ingrédients ---------- */
const imgIngr=i=>DESSINES.has(slug(i))?`<img src="img/ingredients/${slug(i)}.svg" alt="" loading="lazy">`:'';
const PAR={};RECETTES.forEach(r=>r.index.forEach(i=>(PAR[i]??=[]).push(r)));
const ORDRE=['Légumes','Fruits','Viandes','Poissons','Œufs et fromages','Épicerie'];
const famI=i=>Object.keys(FAMILLES).find(f=>FAMILLES[f].includes(i))||'Autres';
const parFam=()=>{const m={};Object.keys(PAR).sort(abc).forEach(i=>(m[famI(i)]??=[]).push(i));return[...new Set([...ORDRE,...Object.keys(FAMILLES),'Autres'])].filter(f=>m[f]).map(f=>[f,m[f]])};
function ingredients(){const l=parFam();
 $('page').innerHTML=`<div class="in">${entete('Ingrédients')}<div class="filtres">${l.map(([f],i)=>`<button class="bt" data-s="f${i}">${f}</button>`).join('')}</div>
 ${l.map(([f,m],i)=>{const d=m.filter(imgIngr),t=m.filter(x=>!imgIngr(x));return `<section class="bloc" id="f${i}"><h2>${f}</h2>${d.length?`<div class="ingredients">${d.map(x=>`<a class="ingredient" href="#i-${slug(x)}">${imgIngr(x)}<span>${esc(cap(x))}</span></a>`).join('')}</div>`:''}${t.length?`<div class="rang nuage">${t.map(x=>`<a class="bt" href="#i-${slug(x)}">${esc(cap(x))}</a>`).join('')}</div>`:''}</section>`}).join('')}
 <div class="panneau nuit"><h2>Plusieurs ingrédients à la fois ?</h2><a class="bt plein" href="#frigo">Ouvrir mon frigo</a></div><div class="fin"></div></div>`}
const ingr=h=>h.startsWith('i-')&&Object.keys(PAR).find(i=>'i-'+slug(i)===h);
function ingredient(i){$('page').innerHTML=`<div class="in">${entete(cap(i),imgIngr(i).replace('<img','<img style="width:80%;max-height:230px;object-fit:contain"'))}<section class="bloc">${grille(beaux(PAR[i]))}</section><div class="fin"><a class="bt" href="#ingredients">Tous les ingrédients</a></div></div>`}

/* ---------- frigo : les basiques du placard ne comptent jamais comme manquants ---------- */
const BASE=['sel','poivre','huile','huile d\'olive','beurre','farine','sucre','sucre glace','beurre demi-sel','levure','bicarbonate','eau'];
const HORS=new Set([ 'thermomix','airfryer','biscuit','fromage','tournedos','biscuits','soupe','meringue','frangipane','viande blanche','Picard','picard','surgelé','caramel','accompagnement','apéritif','asiatique','basque','barbecue','brésil','cake','cake salé','céto','charlotte','chaud ou froid','cheesecake','clara','cocotte','congélateur','coulant','croquettes','croûte','été','famille','familial','farci','fête','feuilleté','flan','fondant','four','galettes','gâteau','gâteau au fromage','glace','goûter','gratin','irasshai','italie','italien','japonais','la veille','lasagnes','lasagnes sucrées','Laura','légumes','lemon lush','ligurie','maman','marbré','mijoté','mille-feuille','millefeuille','minestrone','moelleux','mousse','normand','ottolenghi','Ottolenghi','panna cotta','paupiettes','petit déjeuner','petit-déjeuner','pizza','plat mijoté','poêle','printemps','rapide','rostello','rôti','roulé','salade tiède','sans cuisson','sans four','tarte','tarte salée','tiramisu','top','vacherin','végétal','végétarien','volaille','sablés salés','banana bread','baba','savarin','chermoula','dahl','dal','daal','dip','dessert','bain-marie','à l\'avance','glaçage royal','cou de porc','échine','suprême','filet','houmous','médaillon','purée','crumble','curry de bœuf','poisson','boeuf','chantilly','coulis','fleurs','poitrine','cèpes séchés','simple']);
const PAREIL={"noix de Saint-Jacques":"Saint-Jacques","raviolis":"pâtes","pasta":"pâtes","rumsteck":"bœuf","paleron":"bœuf","jaunes d'œufs":"œuf","blancs d'œufs":"œuf","chocolat au lait":"chocolat","chocolat noir":"chocolat","champignon de Paris":"champignon","champignons":"champignon","champignons bruns":"champignon","chanterelle":"champignon","tomates cerises":"tomate","tomates":"tomate","tomates olivettes":"tomate","tomates concassées":"tomate","confit de tomate":"tomates séchées","tomates confites":"tomates séchées","pain de mie":"chapelure","crème fluide":"crème liquide","crème fleurette":"crème liquide","crème":"crème liquide","crème semi-épaisse":"crème fraîche","céleri":"céleri-rave","butternut":"courge","potimarron":"courge","épaule d'agneau":"agneau","saucisse de Montbéliard":"saucisse","chair à saucisse":"saucisse","citron combava":"combava","poivron rouge":"poivron","poivrons":"poivron","poivrons rouges":"poivron","fécule de maïs":"maïzena","filet de bœuf":"bœuf","féta":"feta","épinards":"épinard","courgettes":"courgette","aubergines":"aubergine","poireaux":"poireau","carottes":"carotte","pommes":"pomme","cerises":"cerise","pêches":"pêche","nectarines":"pêche","fraises":"fraise","framboises":"framboise","haricots":"haricot blanc","haricots blancs":"haricot blanc","cocos de paimpol":"haricot blanc","lentilles":"lentille","lentilles corail":"lentille","yaourt grec":"yaourt","olives":"olive","olives vertes":"olive","olives noires":"olive","kalamata":"olive","petits pois":"petit pois","échalotes":"échalote","amandes":"amande","poudre d'amande":"amande","pistaches":"pistache","pignons":"pignon de pin","haloumi":"halloumi","lardons":"lardons","lard":"lardons","cuisses de poulet":"poulet","saumon fumé":"saumon","miso blanc":"miso","sésame noir":"sésame","chou vert":"chou","bananes mûres":"banane","gambas":"crevette","coco":"lait de coco","jambon cru":"jambon","jambon de Bayonne":"jambon","petits-beurre":"petit-beurre","spéculos":"spéculoos","speculoos":"spéculoos","raisins secs":"raisin","parmigiano":"parmesan","riz noir":"riz","merlu":"cabillaud","suprême":"pintade","ail noir":"ail","cream cheese":"fromage frais","philadelphia":"fromage frais","espresso":"café","tomato frito":"sauce tomate","graines de courge":"graines de potiron","bouillon de poule":"bouillon","bouillon de poulet":"bouillon","bouillon de volaille":"bouillon","bouillon de légumes":"bouillon"};
// Recettes où l'un OU l'autre suffit.
const OU={'sables-sales':['parmesan','cheddar'],'flan-roxane':['noisette','amande']};
const besoins=r=>[...new Set([...r.index,...r.cles].map(x=>PAREIL[x]||x))].filter(x=>!BASE.includes(x)&&!HORS.has(x)).map(x=>{const p=OU[r.id];return p?.includes(x)?(p[0]===x?p:null):[x]}).filter(Boolean);
const BESOINS=new Map(RECETTES.map(r=>[r.id,besoins(r)]));
const NB={};BESOINS.forEach(b=>b.flat().forEach(i=>NB[i]=(NB[i]||0)+1));
const RAYONS=(()=>{const p={"Légumes":[],"Viandes et poissons":[],"Œufs, lait et fromages":[],"Fruits":[],"Placard, herbes et épices":[]};
 Object.keys(NB).sort(abc).forEach(i=>{const k=famI(i);if(k==='Autres'&&NB[i]<2)return;
  p[k==='Viandes'||k==='Poissons'?"Viandes et poissons":k==='Œufs et fromages'||/^(lait|crème)( liquide| fraîche)?$/.test(i)?"Œufs, lait et fromages":p[k]?k:"Placard, herbes et épices"].push(i)});return p})();
// Un ingrédient rare (poireau) compte plus qu'un ingrédient présent partout (œuf).
const possibles=()=>RECETTES.map(r=>{const b=BESOINS.get(r.id),a=b.filter(o=>o.some(i=>S.frigo.includes(i))),m=b.filter(o=>!a.includes(o));
 return{r,a:a.map(o=>o.filter(i=>S.frigo.includes(i))[0]),m:m.map(o=>o.join(' ou ')),s:a.reduce((t,o)=>t+(o.some(i=>r.index.some(x=>(PAREIL[x]||x)===i))?3:1)/Math.sqrt(NB[o[0]]),0)-.05*m.length}}).filter(x=>x.a.length).sort((x,y)=>y.a.length-x.a.length||y.s-x.s||parTitre(x.r,y.r));
const enumere=l=>cap(l.length>1?l.slice(0,-1).join(', ')+' et '+l[l.length-1]:l[0]||'');
function frigoMaj(){document.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',S.frigo.includes(b.dataset.i)));$('choix').hidden=!S.frigo.length;$('noms').textContent=enumere(S.frigo)}
function frigo(){
 $('page').innerHTML=`<div class="in">${entete('On a quoi ?')}<p class="sous">Touchez ce que vous avez. Sel, poivre, huile, beurre, farine et sucre ne sont pas demandés.</p>
 ${Object.entries(RAYONS).filter(x=>x[1].length).map(([k,l])=>{const d=l.filter(imgIngr),t=l.filter(x=>!imgIngr(x));return `<section class="bloc"><h2 style="font-size:var(--t-h3);margin-bottom:18px">${k}</h2>${d.length?`<div class="tuiles">${d.map(i=>`<button class="tuile" data-i="${esc(i)}" aria-pressed="false">${imgIngr(i)}${esc(cap(i))}</button>`).join('')}</div>`:''}${t.length?`<div class="rang nuage">${t.map(i=>`<button class="bt" data-i="${esc(i)}" aria-pressed="false">${esc(cap(i))}</button>`).join('')}</div>`:''}</section>`}).join('')}<div class="fin" style="padding:0"></div></div>
 <div class="choix nuit" id="choix" hidden><div class="in"><b id="noms" aria-live="polite"></b><button class="bt" id="vider">Vider</button><a class="bt plein" href="#idees">Voir les recettes</a></div></div>`;frigoMaj()}
function idees(){if(!S.frigo.length){$('page').innerHTML=`<div class="in">${entete('On fait quoi ?')}<div class="vide"><p>Dites d'abord ce qu'il y a dans le frigo.</p><div class="rang"><a class="bt plein" href="#frigo">Ouvrir le frigo</a></div></div></div>`;return}
 const l=possibles(),n=12+S.plus,court=m=>m.length>7?m.slice(0,6).join(', ')+'…':m.join(', ');
 $('page').innerHTML=`<div class="in">${entete('On fait quoi ?')}<p class="sous"><span>Avec ${esc(enumere(S.frigo).replace(/^./,c=>c.toLowerCase()))}</span><a class="bt" href="#frigo">Changer</a></p>
 <div class="bloc propositions">${l.slice(0,n).map(x=>`<a class="proposition" href="#${x.r.id}">${mets(x.r)}<div><h2>${esc(nom(x.r))}</h2><p><b>Vous avez :</b> ${esc(x.a.join(', '))}</p><p>${x.m.length?'<b>À prévoir :</b> '+esc(court(x.m)):'<b>Rien à acheter</b>'}</p></div></a>`).join('')}</div>
 <div class="fin">${l.length>n?'<button class="bt" id="plus">Voir d\'autres idées</button>':''}</div></div>`}

/* ---------- surprise ---------- */
function surprise(){const r=rec(S.idee)||hasard(RECETTES.filter(est('plat')));S.idee=r.id;const des=est('dessert')(r);
 $('page').innerHTML=`<div class="in surprise"><div class="cloche">${CLOCHE}</div>${mets(r,'420px',1)}<h1 aria-live="polite">${esc(nom(r))}</h1><div class="rang"><a class="bt plein" href="#${r.id}">Voir la recette</a><button class="bt" data-idee="${des?'dessert':'plat'}">Une autre idée</button><button class="bt" data-idee="${des?'plat':'dessert'}">Plutôt un ${des?'plat':'dessert'}</button></div></div>`}

/* ---------- une recette ---------- */
const voisines=r=>RECETTES.filter(x=>x!==r&&x.types.some(t=>r.types.includes(t))).map(x=>[x,3*x.index.filter(i=>r.index.includes(i)).length+(fam(x)===fam(r)?2:0)+(rayon(x)===rayon(r)&&est('dessert')(r)?1:0)-rang(x)*.4]).filter(x=>x[1]>0||!est('sauce')(r)).sort((a,b)=>b[1]-a[1]).slice(0,colonnes()===2?4:colonnes()).map(x=>x[0]);
const notes=x=>(x.note?`<small><i>${esc(cap(x.note))}</i></small>`:'')+(x.doute?`<small class="d">À vérifier : ${esc(x.doute)}</small>`:'');
const LIENS={source:"La recette en ligne",compte:"L'auteur en ligne",proche:"Une version proche en ligne"};
function fiche(r){
 const f=[["Pour",r.pour],["Préparation",r.prepa],["Cuisson",r.cuisson],["Repos",r.repos],["Four",r.four]].filter(x=>x[1]);let n=0;
 $('page').innerHTML=`<article class="fiche"><div class="in fiche-haut"><div><h1 id="titre">${esc(r.titre)}</h1>${f.length?`<dl class="faits">${f.map(x=>`<div><dt>${x[0]}</dt><dd${x[1].length>20?' class="long"':''}>${esc(x[1])}</dd></div>`).join('')}</dl>`:''}</div>${mets(r,'(max-width:599px) 250px, 400px',1)}</div>
 <div class="page-lire sur-carte"><div class="in"><div class="outils"><button class="bt rond" data-z="-1" aria-label="Texte plus petit">A−</button><button class="bt rond" data-z="1" aria-label="Texte plus grand">A+</button><button class="bt" id="decoche" hidden>Tout décocher</button><span class="fin-ligne">${r.photo&&!pl(r).p?`<button class="bt" data-o="${esc(r.photo)}" data-alt="Photo : ${esc(r.titre)}">Voir la photo</button>`:''}${r.original?`<button class="bt" data-o="${esc(r.original)}" data-alt="Photo de la feuille d'origine">Voir la feuille d'origine</button>`:''}</span></div>
 <div class="corps"><section class="ingr" id="ingr"><h2>Il faut</h2>${r.ingredients.map(g=>(g.h?`<h3>${esc(g.h)}</h3>`:'')+notes(g)+`<ul>${g.l.map(x=>`<li><label><input type="checkbox"><span><span class="tx">${esc(x.t)}</span>${notes(x)}</span></label></li>`).join('')}</ul>`).join('')}</section>
 <section class="etapes" id="prep"><h2>On fait</h2>${r.manque?`<small class="d" style="margin-bottom:18px">Il manque : ${esc(r.manque)}</small>`:''}<ol>${r.etapes.map(x=>(x.h?`<li><h3>${esc(x.h)}</h3></li>`:'')+`<li><label><span class="no${++n>9?' deux':''}" aria-hidden="true">${n}</span><input type="checkbox" aria-label="Étape ${n} faite"><span class="t"><span class="tx">${esc(x.t)}</span>${notes(x)}</span></label></li>`).join('')}</ol>
 ${r.source?`<p class="source">${esc(r.source)}</p>`:''}${r.lien?`<p class="source" style="margin-top:4px"><a href="${esc(r.lien.url)}" target="_blank" rel="noopener">${LIENS[r.lien.type]} : ${esc(r.lien.nom)}</a></p>`:''}</section></div></div></div></article>
 ${voisines(r).length?`<section class="in fin voisines"><h2 style="margin-bottom:30px">Dans le même esprit</h2>${grille(voisines(r))}</section>`:''}`;
 const c=S.coches[r.id];if(c&&Date.now()-c.t<432e5)cases().forEach((x,i)=>x.checked=c.l.includes(i));coches()}
const cases=()=>[...document.querySelectorAll('.corps input')],coches=()=>{const b=$('decoche');if(b)b.hidden=!cases().some(x=>x.checked)};
const noteCoches=()=>{const id=location.hash.slice(1),l=cases().flatMap((x,i)=>x.checked?[i]:[]);if(l.length)S.coches[id]={t:Date.now(),l};else delete S.coches[id];garde();coches()};
// L'écran reste allumé pendant qu'on cuisine, quand l'appareil le permet.
let veille=null;const eveil=async on=>{try{if(on&&!veille&&!document.hidden){veille=await navigator.wakeLock.request('screen');veille.onrelease=()=>veille=null}else if(!on)veille?.release()}catch{}};
document.addEventListener('visibilitychange',()=>eveil(document.body.dataset.vue==='fiche'));

/* ---------- grands titres : le mot remplit la largeur ---------- */
const toile=document.createElement('canvas').getContext('2d');
function ajuste(){
 document.querySelectorAll('.ajuste').forEach(h=>{const c=getComputedStyle(h);toile.font=`100px ${c.fontFamily}`;h.style.setProperty('--em',(toile.measureText(h.textContent).width/100-.025*h.textContent.length+.04).toFixed(3))});
 const t=$('titre');if(!t)return;t.style.fontSize='';let s=parseFloat(getComputedStyle(t).fontSize);const max=t.textContent.length>45?4:3;
 while(s>32&&(t.scrollWidth>t.clientWidth+1||t.offsetHeight>s*.98*max+4)){s-=s>80?4:2;t.style.fontSize=s+'px'}}
let largeur=innerWidth;addEventListener('resize',()=>{if(innerWidth!==largeur){largeur=innerWidth;ajuste()}});
document.fonts?.ready.then(ajuste);document.fonts?.addEventListener?.('loadingdone',ajuste);

/* ---------- navigation ---------- */
const VUES={accueil,chercher:accueil,recettes,ingredients,frigo,idees,surprise};
// Pages traversées, avec la hauteur où l'on s'était arrêté : Retour revient à la précédente, au même endroit.
let pile=[];const groupe=k=>page(k)?.h||k;
function route(){let h=decodeURIComponent(location.hash.slice(1));const r=rec(h);
 if($('feuille').open)$('feuille').close();
 if(!r&&!Object.hasOwn(VUES,h)&&!page(h)&&!ingr(h))h='accueil';
 const avant=vue,n=pile.length,haut=pile[n-1];let y=null;vue=h;
 if(h==='accueil'){S.q='';pile=[pile.find(x=>x.k===h)||{k:h,y:0}]}
 else if(haut&&haut.k!==h&&page(h)&&groupe(haut.k)===groupe(h)){haut.k=h;y=Math.min(scrollY,haut.y=scrollY)}
 else if(n>1&&pile[n-2].k===h)pile.pop();
 else if(n>1&&page(h)&&groupe(pile[n-2].k)===groupe(h)){pile.pop();pile[n-2].k=h}
 else if(!n||haut.k!==h)pile.push({k:h,y:0});
 const garder=h==='chercher'&&avant==='accueil'&&$('cherche');
 document.body.dataset.vue=r?'fiche':page(h)?'categorie':ingr(h)?'ingredient':h;
 if(garder)resultats();else r?fiche(r):page(h)?categorie(h):ingr(h)?ingredient(ingr(h)):VUES[h]();
 const menu=r||h==='recettes'||page(h)?'recettes':h==='ingredients'||ingr(h)?'ingredients':h==='frigo'||h==='idees'?'frigo':h==='accueil'?h:'';
 document.querySelectorAll('.menu a').forEach(a=>a.hash==='#'+menu?a.setAttribute('aria-current',menu===h?'page':'true'):a.removeAttribute('aria-current'));
 document.title=(r?r.titre+' · ':page(h)?page(h).n+' · ':ingr(h)?cap(ingr(h))+' · ':'')+'Les recettes de Maman';
 ajuste();scrollTo(0,y??pile[pile.length-1].y);
 if(pret){if(h==='chercher'){if(document.activeElement!==$('cherche'))$('cherche').focus({preventScroll:true})}else if(y===null)$('page').focus({preventScroll:true});else document.querySelector('.filtres [aria-current]')?.focus({preventScroll:true})}
 const a=document.querySelector('.filtres [aria-current]');if(a)a.parentNode.scrollLeft=a.offsetLeft-(innerWidth-a.offsetWidth)/2;
 eveil(!!r);ou()}
// Sur téléphone, le raccourci de la partie affichée est allumé.
function ou(){const f=$('prep');if(!f)return;const v=f.getBoundingClientRect().top<200?'prep':'ingr';
 document.querySelectorAll('.raccourcis [data-s]').forEach(b=>b.dataset.s===v?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
addEventListener('scroll',ou,{passive:true});
const taille=()=>document.documentElement.style.setProperty('--z',z);
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),b=e.target.closest('button');
 if(a){if('page' in a.dataset){e.preventDefault();$('page').focus();$('page').scrollIntoView();return}
  if(!a.hash||a.target)return;
  if(a.closest('.menu,.logo')){pile.forEach(x=>x.y=0);if(a.hash===(location.hash||'#accueil')){scrollTo(0,0)}}
  else if(pile.length)pile[pile.length-1].y=scrollY;
  if(a.hash==='#idees')S.plus=0;return}
 if(!b)return;const d=b.dataset;
 if(d.i){S.frigo=S.frigo.includes(d.i)?S.frigo.filter(x=>x!==d.i):[...S.frigo,d.i];garde();frigoMaj()}
 else if(b.id==='vider'){S.frigo=[];garde();frigoMaj();scrollTo(0,0)}
 else if(b.id==='plus'){const n=12+S.plus;S.plus+=12;idees();ajuste();document.querySelectorAll('.proposition')[n]?.focus({preventScroll:true})}
 else if(d.idee){S.idee=hasard(RECETTES.filter(r=>est(d.idee)(r)&&r.id!==S.idee)).id;if(vue==='surprise'){surprise();scrollTo(0,0);document.querySelector('.surprise .bt').focus({preventScroll:true})}else{pile[pile.length-1].y=scrollY;location.hash='surprise'}}
 else if(b.id==='decoche'){cases().forEach(x=>x.checked=false);noteCoches()}
 else if(d.s)$(d.s).scrollIntoView();
 else if('r' in d){const r=rec(vue);location.hash=pile.length>1?pile[pile.length-2].k:r?groupe(PAGES.find(p=>p.ok(r))?.h||'recettes'):ingr(vue)?'ingredients':'accueil'}
 else if(d.z){z=Math.min(1.6,Math.max(.85,+(z+.15*d.z).toFixed(2)));taille();try{localStorage.setItem('taille',z)}catch{}}
 else if(d.o){const i=$('feuille').querySelector('img');i.src=d.o;i.alt=d.alt;$('feuille').showModal()}
 else if(b.id==='ferme')$('feuille').close();
 else if(b.id==='efface'){S.q=$('cherche').value='';resultats();$('cherche').focus()}});
document.addEventListener('input',e=>{if(e.target.id!=='cherche')return;S.q=e.target.value;if(vue!=='chercher'){if(S.q.trim()){pile[pile.length-1].y=0;location.hash='chercher'}}else resultats()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cherche')e.target.blur()});
document.addEventListener('change',e=>{if(e.target.closest('.corps'))noteCoches()});
addEventListener('hashchange',route);
// design-livre.js redessine la page en place quand le design change.
let pret=false;window.redessine=()=>{if(!pret)return;const y=scrollY,q=S.q;route();S.q=q;scrollTo(0,y)};
const h=window.claude?.hot;h?.snapshot?.(()=>({S,vue}));
const start=d=>{if(d?.S)S={...S,...d.S};taille();route();pret=true};
h?.ready?h.ready(start):start(h?.data);
}
