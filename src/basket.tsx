import { Check, Tag, X, Trash2, Minus, Plus, ShoppingBag, Ship, Waves } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Modal, Patch } from "./visuals";
import { PRICE,CODE,MAX_QTY,money,amount,normalize } from "./product";

export function Quantity({value,set}:{value:number,set:(n:number)=>void}){
  return <div className="quantity" role="group" aria-label="Quantité">
    <button aria-label="Enlever un écusson" disabled={value<=1} onClick={()=>set(value-1)}><Minus size={17}/></button>
    <output aria-label="Nombre d’écussons">{value}</output>
    <button aria-label="Ajouter un écusson" disabled={value>=MAX_QTY} onClick={()=>set(value+1)}><Plus size={17}/></button>
  </div>
}
type Props={quantity:number,promo:boolean,setQuantity:(n:number)=>void,setPromo:(p:boolean)=>void,close:()=>void};
type Receipt={total:number,quantity:number};
export function Basket({quantity,promo,setQuantity,setPromo,close}:Props) {
  const [code,setCode]=useState(""), [prime,setPrime]=useState(true);
  const [receipt,setReceipt]=useState<Receipt|null>(null);
  const total=amount(quantity,promo);
  const [codeError,setCodeError]=useState(false);
  function redeem(e?:FormEvent){
    e?.preventDefault();
    if(normalize(code)===CODE){setPromo(true);setCode("");setCodeError(false)}
    else setCodeError(true);
  }
  function simulate(){
    if(!promo&&code.trim()){redeem();if(normalize(code)!==CODE)return}
    setReceipt({quantity,total:amount(quantity,promo||normalize(code)===CODE)});
    setQuantity(0);setPromo(false);
  }
  return <Modal label="Votre panier" variant="basket" close={close}>
    <div className="basket-in">
      <div className="drawer-title spread"><h2>{receipt?"Commande simulée":"Votre panier"}</h2><button className="icon-btn" onClick={close} aria-label="Fermer le panier"><X/></button></div>
      {receipt?<div className="empty victory" role="status">
        <div className="thumb-up"><img src="./media/miniature.webp" alt="Miki lève le pouce, écusson à la main"/><span><Check size={26}/></span></div>
        <div className="kicker label">{prime?<Ship/>:<Waves/>}{prime?'Miki Prime':'Livraison à la nage'}</div>
        <h3>{prime?'Miki a pris le large !':'Miki a enfilé ses palmes !'}</h3>
        <p>{prime?"Livraison prévue dans 24 h. Enfin, dès qu’il aura retrouvé les clés du bateau.":"Livraison prévue dans 48 h. Un peu plus si le courant est de face."}</p>
        <b>{receipt.quantity} {receipt.quantity>1?"écussons":"écusson"} · {money(receipt.total)}</b>
        <p className="fine">C’était pour rire. Aucun débit, aucun envoi et aucune commande transmise.</p>
        <button className="primary" onClick={close}>Retour à la boutique</button></div>
      :!quantity?<div className="empty"><ShoppingBag size={56} strokeWidth={1.4}/><h3>Votre panier est vide</h3>
        <a href="#boutique" className="primary" onClick={close}>Découvrir l’écusson</a></div>
      :<>
        <div className="drawer-product">
          <div className="cart-image"><Patch/></div>
          <div><h3>Écusson Secours Nautiques</h3>
            <p>SDIS 36 · {money(PRICE)} l’unité</p>
            <Quantity value={quantity} set={setQuantity}/>
          </div>
          <button className="icon-btn discard" aria-label="Retirer du panier" onClick={()=>setQuantity(0)}><Trash2 size={19}/></button>
        </div>
        <div className="coupon">
          {promo?<div className="redeemed spread"><span className="inline"><Check size={19}/>MIKI appliqué · −10 %</span><button onClick={()=>setPromo(false)} className="icon-btn" aria-label="Retirer le code"><X size={18}/></button></div>:
          <form onSubmit={redeem}><label htmlFor="promo"><Tag size={18}/>Code promo</label>
            <div className="inline"><input autoComplete="off" maxLength={20} id="promo" placeholder="Votre code" value={code} onChange={e=>{setCode(e.target.value);setCodeError(false)}}/>
              <button type="submit" className="dark">Appliquer</button></div>
            {codeError&&<span className="error" role="alert">Code non reconnu. Essayez MIKI.</span>}
            <button type="button" className="text-link" onClick={()=>{setPromo(true);setCode("");setCodeError(false)}}>Utiliser MIKI pour économiser {money(amount(quantity,false)-amount(quantity,true))}</button>
          </form>}
        </div>
        <fieldset className="delivery"><legend>Mode de livraison</legend>
          <label><input type="radio" name="delivery" checked={prime} onChange={()=>setPrime(true)}/><Ship size={20}/><b>Miki Prime</b><span>24 h</span></label>
          <label><input type="radio" name="delivery" checked={!prime} onChange={()=>setPrime(false)}/><Waves size={20}/><b>À la nage</b><span>48 h</span></label>
        </fieldset>
        <div className="bill" aria-live="polite">
          {promo&&<><div className="spread">Sous-total<span>{money(quantity*PRICE)}</span></div>
          <div className="spread saving">Réduction MIKI (10 %)<b>−{money(quantity*PRICE-total)}</b></div></>}
          <div className="spread">Livraison<span>Offerte</span></div>
          <div className="spread grand">Total<b>{money(total)}</b></div>
        </div>
        <div className="cart-bottom">
          <button className="primary" onClick={simulate}>Simuler la commande</button>
          <p>Commande fictive · Aucun paiement ni envoi</p>
          <button className="text-link" onClick={close}>Continuer ma visite</button>
        </div>
      </>}
    </div>
  </Modal>;
}
