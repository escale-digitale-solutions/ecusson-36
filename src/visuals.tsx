import {useEffect,useRef,useState, type ReactNode} from 'react';
import {X, ChevronLeft, ChevronRight, Play, Expand, ZoomIn, ZoomOut} from "lucide-react";

export const photos=[
  {file:"bateau",label:"L’écusson en main",alt:"Le créateur montre son écusson sur le bateau"},
  {file:"face",label:"Vue de face",alt:"Écusson rond Secours Nautiques SDIS 36, casque de plongée et vagues"},
  {file:"veste",label:"Sur une veste",alt:"L’écusson porté sur la veste rouge du créateur"},
  {file:"sweat",label:"Sur un sweat",alt:"L’écusson porté sur un sweat bleu marine"},
  {file:"miniature",label:"La vidéo du créateur",alt:"Le créateur présente l’écusson en vidéo"},
  {file:"createur",label:"Le créateur",alt:"Le créateur en tenue de pompier, son écusson à la main"}
];
export const VIDEO=4;
const media=(n:number)=>"./media/"+photos[n].file+".webp";

export function Patch({hero=false}:{hero?:boolean}) {
  return <span aria-hidden="true" className={'patch'+(hero?' patch-hero':'')}>
    <span className="print"><img draggable={false} src="./media/createur.webp" alt="" fetchPriority="high"/></span>
    {hero&&<span className="reflets"/>}
  </span>;
}
export function Photo({n}:{n:number}) {
  return n===1 ? <span className="studio"><Patch/></span> : <img alt={photos[n].alt} src={media(n)} draggable={false} loading="lazy"/>;
}
export function HeroObject({onClick}:{onClick:()=>void}) {
  const box=useRef<HTMLButtonElement>(null);
  function rotate(x=0,y=0){
    const target=box.current;
    if(!target||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    target.style.setProperty("--x",x+"deg");target.style.setProperty("--y",y+"deg");
  }
  return <div className="hero-art">
    <button ref={box} aria-label="Agrandir l’écusson" onClick={onClick} className="showpiece"
      onPointerLeave={()=>rotate()} onPointerMove={e=>{
        if(e.pointerType!=="mouse")return;
        const r=e.currentTarget.getBoundingClientRect();
        rotate(((e.clientX-r.left)/r.width-.5)*16,((e.clientY-r.top)/r.height-.5)*-14);
      }}><span className="drift"><span className="tilt"><Patch hero/></span></span></button>
  </div>
}
export function Brand(){return <a className="brand" href="#accueil" aria-label="Écusson 36, accueil"><Patch/><span className="brand-word">ÉCUSSON <em>36</em></span></a>}
export function Watch({onClick,children}:{onClick:()=>void,children?:ReactNode}){
  return <button className="watch" onClick={onClick}><span><Play size={16} fill="currentColor" strokeWidth={1.4} /></span>{children||"Voir la vidéo"}</button>;
}
export function Modal({label,close,children,variant}:{label:string,close:()=>void,children:ReactNode,variant:string}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current!;
    const last=document.activeElement as HTMLElement|null;
    const before=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    dialog.showModal();
    return ()=>{ dialog.close();document.documentElement.style.overflow=before;last?.focus({preventScroll:true}); };
  },[]);
  return <dialog className={variant} ref={ref} aria-label={label} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>{children}</dialog>;
}
function Pagers({n,set,max}:{n:number,set:(n:number)=>void,max:number}){
  return <><button className="icon-btn previous" aria-label="Média précédent" onClick={()=>set((n+max-1)%max)}><ChevronLeft/></button>
      <button className="icon-btn next" aria-label="Média suivant" onClick={()=>set((n+1)%max)}><ChevronRight/></button></>;
}
function useSwipe(n:number,set:(next:number)=>void,max:number,zoom=false){
  const origin=useRef([0,0]);
  return {onTouchStart:(e:React.TouchEvent)=>{origin.current=[e.touches[0].clientX,e.touches[0].clientY]},onTouchEnd:(e:React.TouchEvent)=>{
    const dx=e.changedTouches[0].clientX-origin.current[0], dy=e.changedTouches[0].clientY-origin.current[1];
    if(!zoom && Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.4)set((n+(dx>0?-1:1)+max)%max);
  }};
}
export function Gallery({open}:{open:(n:number)=>void}){
  const [n,set]=useState(0);
  const max=5;
  const swipe=useSwipe(n,set,max);
  return <div className="gallery" aria-label="Photographies et vidéo de l’écusson">
    <div className="current" {...swipe}>
      <button className={'big-photo media-'+n} key={n} aria-label={n===VIDEO?"Lire la vidéo":"Agrandir · "+photos[n].label} onClick={()=>open(n)}>
        <Photo n={n}/>
        {n===VIDEO?<span className="play-large"><Play fill="currentColor"/></span>:<span className="expand"><Expand size={18}/></span>}
      </button>
      <Pagers n={n} max={max} set={set}/>
    </div>
    <div className="thumbs">{photos.slice(0,max).map((photo,i)=><button type="button" className={'thumb media-'+i} key={photo.file}
      onClick={()=>{set(i);if(i===VIDEO)open(i)}} aria-pressed={i===n} aria-label={photo.label}><Photo n={i}/>{i===VIDEO&&<span><Play size={20} fill="white"/>0:10</span>}</button>)}</div>
  </div>;
}
export function Viewer({start,close}:{start:number,close:()=>void}){
  const [n,setN]=useState(start), [zoom,setZoom]=useState(false);
  const max=photos.length;
  const video=useRef<HTMLVideoElement>(null);
  const img=useRef<HTMLDivElement>(null);
  function set(i:number){setZoom(false);setN(i)}
  const swipe=useSwipe(n,set,max,zoom);
  useEffect(()=>{
    function keys(e:KeyboardEvent){
      if(document.activeElement?.tagName==='VIDEO')return;
      if(e.key==='ArrowRight')set((n+1)%max);
      if(e.key==='ArrowLeft')set((n+max-1)%max);
    }
    window.addEventListener("keydown",keys);
    if(n===VIDEO)video.current?.play().catch(()=>{});
    return ()=>window.removeEventListener("keydown",keys);
  },[n,max]);
  useEffect(()=>{const el=img.current;if(el&&zoom){el.scrollLeft=(el.scrollWidth-el.clientWidth)/2;el.scrollTop=(el.scrollHeight-el.clientHeight)/2}},[zoom]);
  return <Modal label="Galerie de l’écusson" variant="viewer" close={close}>
    <div className="viewer-content">
      <div className="viewer-controls">{n!==VIDEO&&<button className="icon-btn" onClick={()=>setZoom(!zoom)} aria-label={zoom?"Réduire":"Zoomer"}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>}<button className="icon-btn" onClick={close} aria-label="Fermer la galerie"><X/></button></div>
      <div className="slide" {...swipe} key={n}>
        {n===VIDEO?<video controls playsInline autoPlay ref={video} poster={media(VIDEO)} preload="metadata" src="./media/presentation.mp4">
          <track kind="captions" src="./media/fr.vtt" srcLang="fr" label="Français" default/>
        </video>:<div className={'slide-inner'+(zoom?' zoom':'')} ref={img}>
          <button aria-label={zoom?"Réduire la photo":"Zoomer sur la photo"} onClick={()=>setZoom(!zoom)}><Photo n={n}/></button></div>}
      </div>
      <div className="viewer-nav"><Pagers n={n} max={max} set={set}/><p aria-live="polite">{photos[n].label}</p></div>
    </div>
  </Modal>;
}
