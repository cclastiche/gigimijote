// Branche le design system sur le livre. Le design vient, dans l'ordre :
// 1. de l'atelier, quand il affiche le livre pour un essai (jamais enregistré tant qu'on n'a pas fait OK) ;
// 2. de la base (document design/livre) ; 3. des valeurs par défaut de design.js.
// Hors de claude.ai, seul le point 3 sert : pour publier ailleurs, mettre le design choisi dans DEF et design.css.
{
const lit=()=>{try{return JSON.parse(localStorage.getItem('design'))}catch{return null}};
let officiel=DS.valide(lit()),essai=null,vu='',doc=null,embed=null,lu=false,peut=false,dernier=null,salut=null;
window.DESIGN=()=>essai||officiel;
function affiche(){const E=DESIGN();DS.applique(E);
 const c=JSON.stringify([E.pal,E.image,E.emoji,E.em,E.fonds]);if(c!==vu){vu=c;window.redessine?.()}}
const dis=m=>{try{embed?.emit?.(m)}catch{}};
const etat=()=>{if(lu)dis({type:'etat',design:officiel,peut:peut&&!!doc})};
async function enregistre(id,d){
 try{if(!doc||!peut)throw 0;await doc.set(d);officiel=d;dis({type:'ok',id,design:d})}catch{dis({type:'erreur',id})}}
function recoit(m,premier){if(!m||typeof m!=='object')return;
 essai=m.design?DS.valide(m.design):null;affiche();
 if(m.salut!==salut){salut=m.salut;etat()}
 if(m.enregistre&&m.enregistre!==dernier){dernier=m.enregistre;if(!premier&&essai)enregistre(m.enregistre,essai)}}
affiche();
(async()=>{const use=window.claude?.use;if(!use)return;
 use('embed').then(async e=>{if(!e?.input)return;embed=e;recoit(await e.input(),true);e.onInput?.(m=>recoit(m))}).catch(()=>{});
 use('user').then(async u=>{peut=!!((await u?.canEdit?.())||(await u?.isOwner?.()));etat()}).catch(()=>{});
 const db=await use('db');if(!db){lu=true;return etat()}
 doc=db.doc('design/livre');
 doc.onSnapshot(s=>{if(s.metadata?.fromCache&&!s.exists)return;
  officiel=DS.valide(s.exists?s.data():null);lu=true;
  try{localStorage.setItem('design',JSON.stringify(officiel))}catch{}
  affiche();etat()},()=>{doc=null;lu=true;etat()})
})().catch(()=>{});
}
