// DESIGN SYSTEM : la logique. Voir DESIGN.md. Aucune interface ici.
// Un « design » est un petit objet JSON (palette, rôles, polices, formes, emojis, images).
// DS.variables(design) en tire les variables CSS de design.css. Même fichier dans le livre et dans l'atelier.
{
const copie=structuredClone;
const BASE={jaune:"#FFE9A6",bleu:"#1B2A66",creme:"#FFFAEC",...P,blanc:"#FFFFFF"},NOM={jaune:"Jaune pastel",bleu:"Bleu nuit",creme:"Crème",...NOMS,blanc:"Blanc",perso1:"Ma couleur 1",perso2:"Ma couleur 2",perso3:"Ma couleur 3"};
const PERSO=["perso1","perso2","perso3"];
const ROLES={fond:"Fond de page",encre:"Textes",bandeau:"Bandeaux et boutons",accent:"Bouton choisi",carte:"Pages à lire",lien:"Liens",note:"Annotations de maman"};
const AMB={
"Affiche":{bandeau:"bleu",fond:"jaune",accent:"bleu",lien:"bleu",note:"jaune",encre:"bleu",carte:"creme"},
"Cave à vin":{bandeau:"oxblood",fond:"parcel",accent:"chambray",lien:"oxblood",note:"chambray",encre:"fig",carte:"blanc"},
"Potager":{bandeau:"capers",fond:"parcel",accent:"chartreuse",lien:"capers",note:"chambray",encre:"fig",carte:"blanc"},
"Torchon bleu":{bandeau:"chambray",fond:"blanc",accent:"oxblood",lien:"oxblood",note:"chartreuse",encre:"fig",carte:"blanc"},
"Citronnier":{bandeau:"chartreuse",fond:"blanc",accent:"oxblood",lien:"capers",note:"chambray",encre:"fig",carte:"blanc"},
"Figue":{bandeau:"fig",fond:"parcel",accent:"chambray",lien:"oxblood",note:"chartreuse",encre:"fig",carte:"blanc"},
"Le soir":{bandeau:"oxblood",fond:"fig",accent:"chartreuse",lien:"chambray",note:"capers",encre:"parcel",carte:"blanc"}};
// nom de la police : graisses à charger
const TITRES={"Young Serif":"","Marcellus":"","Gloock":"","Caprasimo":"","DM Serif Display":"","Yeseva One":"","Abril Fatface":"","Fraunces":"","Playfair Display":"","Cormorant Garamond":"","Lora":"","Sansita":"","Grand Hotel":"","Caveat":""};
const T3=":wght@400;600;700",TEXTES={"Figtree":T3,"Nunito":T3,"Karla":T3,"Atkinson Hyperlegible Next":T3,"Alegreya Sans":":wght@400;500;700","Literata":T3,"Source Serif 4":T3,"Lora":T3};
const EMO={"Viandes":["🍖","🍗","🥩","🐓"],"Poissons":["🐟","🐠","🦐","🎣"],"Légumes":["🥕","🍆","🍅","🥬"],"Fruits":["🍎","🍋","🍐","🍓"],"Œufs et fromages":["🧀","🥚","🐐","🐄"],"Épicerie":["🫒","🌾","🍯","🍚"]};
// v : version du design system. Un design enregistré avec une version plus ancienne est ignoré.
const V=2,DEF={v:V,...AMB.Affiche,pal:BASE,police:"Caprasimo",texte:"Figtree",r:24,z:1,grain:false,image:"photos",emoji:"titres",em:Object.fromEntries(Object.entries(EMO).map(([k,v])=>[k,v[0]])),fonds:Object.fromEntries(Object.keys(DESSINS).map(k=>[k,DESSINS[k].fonds[0]]))};
const hex=v=>/^#[0-9a-f]{6}$/i.test(v);
// Ne garde que des valeurs connues, toujours dans le même ordre (la comparaison en dépend).
function valide(s){const o=copie(DEF);if(!s||typeof s!=='object'||s.v!==V)return o;
 for(const k of[...Object.keys(BASE),...PERSO])if(hex(s.pal?.[k]))o.pal[k]=s.pal[k].toUpperCase();
 for(const k in ROLES)if(o.pal[s[k]])o[k]=s[k];
 if(s.police in TITRES)o.police=s.police;if(s.texte in TEXTES)o.texte=s.texte;
 if(+s.r>=0&&+s.r<=32)o.r=+s.r;if(+s.z>=.9&&+s.z<=1.4)o.z=+s.z;
 if(typeof s.grain==='boolean')o.grain=s.grain;if(['photos','dessins'].includes(s.image))o.image=s.image;if(['aucun','titres','partout'].includes(s.emoji))o.emoji=s.emoji;
 for(const k in EMO)if(EMO[k].includes(s.em?.[k]))o.em[k]=s.em[k];
 for(const k in DESSINS)if(DESSINS[k].fonds.includes(s.fonds?.[k]))o.fonds[k]=s.fonds[k];
 return o}
const lum=h=>{const[a,b,c]=rgb(h).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*a+.7152*b+.0722*c};
const con=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return(x+.05)/(y+.05)};
// Texte lisible sur une couleur : la couleur des textes, sinon celle du fond, sinon foncé ou blanc.
const sur=(c,E)=>{for(const k of['encre','fond'])if(con(c,E.pal[E[k]])>=4.5)return E.pal[E[k]];const f=lum(E.pal.fig)<.05?E.pal.fig:"#29100C";return con(c,f)>con(c,"#FFFFFF")?f:"#FFFFFF"};
const charge=new Set(["Caprasimo|","Figtree|"+T3]);
function police(n,g){const c=n+'|'+g;if(charge.has(c))return;charge.add(c);const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+n.replace(/ /g,'+')+g+'&display=swap';document.head.append(l)}
const pareil=(a,b)=>JSON.stringify(valide(a))===JSON.stringify(valide(b));
function variables(E){const c=k=>E.pal[E[k]],f=c('fond'),i=sur(f,E),v=k=>[k,c(k)],s=k=>['sur-'+k,sur(c(k),E)];
 return Object.fromEntries([v('fond'),['encre',i],['encre-douce',mix(i,f,.72)],['trait',mix(i,f,.2)],v('bandeau'),s('bandeau'),v('accent'),s('accent'),v('lien'),['lien-sur-carte',con(c('lien'),c('carte'))<4.5?sur(c('carte'),E):c('lien')],v('note'),s('note'),v('carte'),s('carte'),['sur-carte-douce',mix(sur(c('carte'),E),c('carte'),.75)],['trait-carte',mix(sur(c('carte'),E),c('carte'),.2)],
  ['rayon',E.r+'px'],['echelle',E.z],['police-titre',`"${E.police}",Georgia,serif`],['police-texte',`"${E.texte}",system-ui,sans-serif`],['papier',E.grain?'var(--papier-grain)':'none']])}
function applique(E,html=document.documentElement){const v=variables(E);police(E.police,TITRES[E.police]);police(E.texte,TEXTES[E.texte]);
 for(const k in v)html.style.setProperty('--'+k,v[k]);
 // Le fond des dessins suit la palette ; les aliments gardent leurs couleurs.
 for(const k in P)P[k]=E.pal[k]}
window.DS={BASE,NOM,PERSO,ROLES,AMB,TITRES,TEXTES,EMO,DEF,hex,copie,valide,pareil,contraste:con,police,variables,applique};
}
