/* π1. Extract the publisher's PDF in memory. The catalog contains coordinates only.
   Item positions are pinned to this report revision and the vendored PDF.js version. */
import {getDocument,GlobalWorkerOptions} from './pdfjs/pdf.min.js';
GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.min.js',import.meta.url).href;
const report='https://www.pi.website/download/pi1.pdf';
const node=(tag,value='')=>{const el=document.createElement(tag);el.textContent=value;return el;};

function rangeText(pages,[page,start,offset,end,limit]){
  const items=pages[page];
  let out='';
  for(let i=start;i<=end;i++){
    const item=items[i];
    if(!item||i===end&&!limit)break;
    let s=item.str.slice(i===start?offset:0,i===end?limit:undefined);
    // The publisher outlines the letter pi and leaves its subscript as a text object.
    if(s==='1'&&item.height<=7.1)s='π₁';
    else if(['0.5','0.7'].includes(s)&&item.height<=7.1)s='π'+s;
    if(item.hasEOL&&s.endsWith('-')&&/^[a-z]/.test(items[i+1]?.str||'')&&!/(?:multi|pre|co|sub|long|fine|low|real|high|action|cross|open|task|world|end|non|zero|self|video|value|text|short|post|vision)-$/i.test(s))s=s.slice(0,-1);
    else if(item.hasEOL&&!s.endsWith('-'))s+=' ';
    out+=s;
  }
  return out.replace(/\s+/g,' ').replace(/\s+([,.;:)])/g,'$1').trim();
}

export async function articleFromReport(doc,host,signal,progress,onBytes){
  if(doc.paperId!=='p220'||doc.pdfUrl!==report)throw Error('Unexpected report');
  const layout=doc.reportLayout;
  const response=await fetch(report,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok||response.url!==report)throw Error('Report unavailable');
  // Keep the publisher's file in memory. Count bytes without cloning the response.
  let download=response;
  if(onBytes&&response.body?.pipeThrough&&typeof TransformStream==='function'){
    const total=Number(response.headers.get('content-length'));
    let received=0;
    download=new Response(response.body.pipeThrough(new TransformStream({
      transform(chunk,stream){
        received+=chunk.byteLength;
        onBytes(received,total);
        stream.enqueue(chunk);
      }
    })));
  }
  const bytes=await download.arrayBuffer();
  onBytes?.(bytes.byteLength,bytes.byteLength,true);
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useWasm:false});
  signal.addEventListener('abort',()=>task.destroy(),{once:true});
  const pdf=await task.promise;
  if(pdf.fingerprints[0]!==layout.fingerprint)throw Error('Report revision changed');
  const pages={};
  for(let p=1;p<=layout.pageItems.length;p++){
    const pg=await pdf.getPage(p);
    pages[p]=(await pg.getTextContent()).items;
    if(pages[p].length!==layout.pageItems[p-1])throw Error('Report text changed');
    progress(p,layout.pageItems.length);
  }
  const article=node('article');
  article.className='pi-article';
  article.append(node('h1',doc.title),node('p','Physical Intelligence · December 2026'));
  const jobs=new Map();
  async function imageFor(key){
    const [page,left,top,right,bottom]=layout.figures[key];
    const pg=await pdf.getPage(page);
    const canvas=node('canvas'),scale=key.startsWith('TAB')?4:3;
    canvas.width=(right-left)*scale;canvas.height=(bottom-top)*scale;
    const viewport=pg.getViewport({scale,offsetX:-left*scale,offsetY:-top*scale});
    await pg.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    canvas.width=canvas.height=0;
    if(!blob)throw Error('Image unavailable');
    return URL.createObjectURL(blob);
  }
  const observe=new IntersectionObserver(entries=>{
    for(const {target:img,isIntersecting} of entries){
      if(!isIntersecting)continue;
      observe.unobserve(img);
      const key=img.dataset.crop;
      if(!jobs.has(key))jobs.set(key,imageFor(key));
      jobs.get(key).then(src=>{img.src=src;}).catch(()=>{img.alt+=' · 请查看原稿';});
    }
  },{rootMargin:'650px'});
  function illustration(key,label){
    const [,left,top,right,bottom]=layout.figures[key];
    const img=node('img');
    img.alt=label;img.dataset.crop=key;
    img.width=right-left;img.height=bottom-top;
    observe.observe(img);
    return img;
  }
  const sections=doc.sections;
  for(const section of sections){
    article.append(node('h2',section.englishTitle));
    for(const unit of section.units){
      const key=unit.id,ranges=layout.paragraphs[key];
      let block;
      if(ranges){
        block=node('p',ranges.map(r=>rangeText(pages,r)).join(' '));
        // The PDF encodes the action space exponent as separate glyphs.
        if(key==='P032'||key==='P038'){
          const parts=block.textContent.split(/RT\s*×\s*d/);
          if(parts.length===2)block.replaceChildren(parts[0]+'ℝ',node('sup','T×d'),parts[1]);
        }
        if(key==='P031')block.append(illustration('EQ1','Equation 1'));
      }else{
        const [page,,,,,a,b]=layout.figures[key];
        block=node('figure');
        block.append(illustration(key,unit.title),node('figcaption',rangeText(pages,[page,a,0,b,0])));
      }
      block.id='ax-'+unit.htmlAnchor;
      article.append(block);
    }
  }
  const refs=node('details');refs.append(node('summary','References'));
  refs.ontoggle=async()=>{
    if(!refs.open||refs.childElementCount>1)return;
    refs.append(node('p','…'));
    const list=document.createDocumentFragment();
    try{
      for(let p=20;p<=pdf.numPages;p++){
        if(!pages[p])pages[p]=(await (await pdf.getPage(p)).getTextContent()).items;
        const text=rangeText(pages,[p,p===20?23:3,0,pages[p].length-1,0]);
        for(const ref of text.split(/(?=\[\d+\]\s)/))list.append(node('p',ref));
      }
      refs.lastElementChild.replaceWith(list);
    }catch{refs.lastElementChild.textContent='请在官方报告中查看参考文献。';}
  };
  article.append(refs);host.replaceChildren(article);
  // Mobile excerpts are clones. Load a visible clone even if the source pane is hidden.
  const watch=()=>document.querySelectorAll('.excerpt img[data-crop]:not([src])').forEach(img=>observe.observe(img));
  new MutationObserver(watch).observe(document.getElementById('reading-units'),{childList:true,subtree:true});
}
