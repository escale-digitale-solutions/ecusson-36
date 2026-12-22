import {useEffect, useState, useRef} from 'react';
import { ShoppingBag, Tag, Check, Menu, X, Waves, Copy, Plus, TicketPercent } from 'lucide-react';
import { Brand,Gallery,HeroObject,Viewer,Watch,VIDEO } from './visuals';
import { Basket,Quantity } from './basket';
import { amount, money, MAX_QTY } from './product';

const nav=[['accueil','Accueil'],['boutique','La boutique'],['createur','Le créateur'],['faq','FAQ']];
const questions=[
  ["Que comprend ma commande ?", "Chaque unité correspond à un écusson rond « Secours Nautiques » du SDIS 36. Le sweat et la veste montrent comment le porter. Ils ne sont pas inclus."],
  ["Comment profiter des 10 % de réduction ?", "Sélectionnez le code MIKI en haut de la page ou saisissez-le dans votre panier. Le prix passe de 12 € à 10,80 € par écusson, quelle que soit la quantité."],
  ["C’est quoi, Miki Prime ?", "C’est la livraison express de Miki. Il promet 24 h en bateau contre 48 h à la nage. Tout dépend de la marée et de sa motivation."],
  ["Est-ce que je vais vraiment recevoir mon écusson ?", "Non, c’est une boutique pour rire. Vous pouvez remplir votre panier et simuler une commande sans donner vos coordonnées. Aucun paiement, aucun envoi. Même avec Miki Prime."],
];
const key="ecusson-36-panier-v1";
export default function Shop(){
  const [active,setActive]=useState("accueil");
  const [viewer,setViewer]=useState<number|null>(null);
  const [open,setOpen]=useState(false),[menu,setMenu]=useState(false);
  const [promo,setPromo]=useState(false),[qty,setQty]=useState(0),[chosen,setChosen]=useState(1);
  const [ready,setReady]=useState(false);
  const [stuck,setStuck]=useState(false);
  const [dock,setDock]=useState(false);
  const [notice,setNotice]=useState("");
  const toast=useRef<ReturnType<typeof setTimeout>|null>(null);
  const head=useRef<HTMLElement>(null);
  useEffect(()=>{
    try{
      const data=JSON.parse(localStorage.getItem(key)||"{}");
      if(Number.isInteger(data.q)&&data.q>=0&&data.q<=MAX_QTY)setQty(data.q);
      setPromo(data.p===true);
    }catch{}
    setReady(true);
    function scroll(){
      const top=window.scrollY;
      setStuck(top>38);
      const anchors=nav.map(([id])=>document.getElementById(id)!.getBoundingClientRect().top);
      const last=window.innerHeight+top>=document.documentElement.scrollHeight-4;
      setActive(last?'faq':nav[anchors.reduce((current,start,i)=>start<Math.min(210,window.innerHeight*.32)?i:current,0)][0]);
      const firstBtn=document.getElementById('quick')!.getBoundingClientRect();
      const secondBtn=document.getElementById('add')!.getBoundingClientRect();
      setDock(firstBtn.bottom<72&&(secondBtn.top>window.innerHeight-24||secondBtn.bottom<72));
    }
    function dismiss(e:KeyboardEvent){if(e.key==="Escape")setMenu(false)}
    function outside(e:PointerEvent){if(!head.current?.contains(e.target as Node))setMenu(false)}
    scroll();window.addEventListener("scroll",scroll,{passive:true});window.addEventListener('resize',scroll);
    window.addEventListener("keydown",dismiss);document.addEventListener('pointerdown',outside);
    return ()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);window.removeEventListener('keydown',dismiss);document.removeEventListener('pointerdown',outside);if(toast.current)clearTimeout(toast.current)};
  },[]);
  useEffect(()=>{if(ready)try{localStorage.setItem(key,JSON.stringify({q:qty,p:promo}))}catch{}},[qty,promo,ready]);
  function activate(){
    if(!promo&&navigator.clipboard)navigator.clipboard.writeText('MIKI').catch(()=>{});
    setPromo(true);
    if(toast.current)clearTimeout(toast.current);
    setNotice("Code MIKI appliqué · 10,80 € l’écusson");toast.current=setTimeout(()=>setNotice(""),2600);
  }
  function add(n:number){
    setQty(q=>Math.min(q+n,MAX_QTY));setOpen(true);setMenu(false);setNotice("");setChosen(1);
  }
  function watch(){setViewer(VIDEO)}
  return <>
    <div id="accueil" className="topline">
      <button onClick={activate} aria-label={promo?'Code MIKI activé':'Appliquer et copier le code MIKI'}>
        {promo?<Check/>:<Tag/>}<span>{promo?<>Remise de <b>10 %</b> avec le code</>:<><b>−10 %</b> sur votre commande avec le code</>}</span>
        <strong>MIKI {promo?<Check/>:<Copy/>}</strong>
      </button>
    </div>
    <header className={'mast'+(stuck?' stuck':'')+(menu?' expanded':'')} ref={head}>
      <div className="shell mast-in">
        <div onClick={()=>setMenu(false)}><Brand/></div>
        <nav id="navigation" aria-label="Navigation principale">{nav.map(([id,text])=><a href={'#'+id} key={id} onClick={()=>setMenu(false)} aria-current={active===id?'location':undefined}>{text}</a>)}</nav>
        <div className="end">
          <button className="bag" aria-label={'Panier, '+qty+' article'+(qty>1?'s':'')} onClick={()=>{setOpen(true);setMenu(false)}}><ShoppingBag size={19}/><span>Panier</span><b key={qty}>{qty}</b></button>
          <button className="hamburger icon-btn" aria-label={menu?"Fermer le menu":"Ouvrir le menu"} aria-controls="navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
        </div>
      </div>
    </header>
    <main>
      <section className="hero" aria-labelledby="titre">
        <div className="sea" aria-hidden="true"/>
        <div className="shell hero-in">
          <div className="headline">
            <div className="kicker hero-kicker"><span className="flag" aria-hidden="true"/>Écusson SDIS 36</div>
            <h1 id="titre"><span>Secours</span><span>Nautiques</span></h1>
          </div>
          <HeroObject onClick={()=>setViewer(1)}/>
          <div className="hero-order">
            <p>Portez les couleurs des sapeurs-pompiers de l’Indre avec l’écusson Secours Nautiques.</p>
            <div className="actions">
              <button className="primary" id="quick" onClick={()=>add(1)}><ShoppingBag size={21}/><span>Ajouter au panier</span><b>{money(amount(1,promo))}</b></button>
              <Watch onClick={watch}/>
            </div>
          </div>
        </div>
      </section>
      <section id="boutique" className="shell product" aria-labelledby="produit">
        <Gallery open={setViewer}/>
        <div className="product-copy">
          <div className="kicker label"><Waves/> La boutique</div>
          <h2 id="produit">Écusson Secours Nautiques</h2>
          <p className="product-sub">SDIS 36 · Indre</p>
          <div className="price">{promo&&<s>12 €</s>}<strong>{money(amount(1,promo))}</strong><span>l’unité</span></div>
          <p>Le casque de plongée, le pavillon rouge et blanc, les trois vagues… Un écusson rond à porter sur votre tenue ou à ajouter à votre collection.</p>
          <div className="select-buy">
            <Quantity value={chosen} set={setChosen}/>
            <button type="button" className="primary" id="add" onClick={()=>add(chosen)}><ShoppingBag size={20}/><span>Ajouter au panier</span><b>{money(amount(chosen,promo))}</b></button>
          </div>
          <button type="button" className={"discount"+(promo?" success":"")} onClick={activate}>
            {promo?<Check size={19}/>:<TicketPercent size={21}/>}
            <span>{promo?<>Code <b>MIKI</b> appliqué · −10 %</>:<>−10 % avec le code <b>MIKI</b></>}</span>{!promo&&<u>Appliquer</u>}
          </button>
          <p className="fine">Écusson vendu seul. Boutique humoristique, commande simulée.</p>
        </div>
      </section>
      <section id="createur" className="author" aria-labelledby="auteur">
        <div className="shell author-in">
          <div className="story"><div className="kicker label"><Waves/>Le créateur</div>
            <h2 id="auteur">Derrière l’écusson</h2>
            <p>Miki a créé cet écusson. Depuis, il ne rate pas une occasion de vous le vendre. En tenue, en sweat, même en mer… il en a toujours un sous la main.</p>
            <Watch onClick={watch}>Voir sa présentation</Watch>
          </div>
          <button onClick={()=>setViewer(5)} className="portrait" aria-label="Agrandir le portrait du créateur"><img src="./media/createur.webp" loading="lazy" alt="Le créateur présente l’écusson aux côtés de son dessin grand format"/></button>
        </div>
      </section>
      <section className="shell faq" id="faq" aria-labelledby="questions">
        <div><div className="kicker label"><Waves/>FAQ</div><h2 id="questions">Questions fréquentes</h2></div>
        <div className="answers">{questions.map(([q,a])=><details key={q}><summary>{q}<Plus size={21}/></summary><p>{a}</p></details>)}</div>
      </section>
    </main>
    <footer><div className="shell foot-in">
      <Brand/><span>Boutique humoristique · Commandes fictives</span>
      <div><a href="#accueil">Haut de page</a></div>
    </div></footer>
    <div className={"dock"+(dock?" on":"")} aria-hidden={!dock}><button className="primary" tabIndex={dock?0:-1} onClick={()=>add(1)}><ShoppingBag size={19}/>Ajouter au panier<b>{money(amount(1,promo))}</b></button></div>
    <div role="status" className={'toast'+(notice?' on':'')}>{notice&&<><Check size={18}/>{notice}</>}</div>
    {open&&<Basket quantity={qty} setQuantity={setQty} promo={promo} setPromo={setPromo} close={()=>setOpen(false)}/>}
    {viewer!==null&&<Viewer start={viewer} close={()=>setViewer(null)}/>}
  </>;
}
