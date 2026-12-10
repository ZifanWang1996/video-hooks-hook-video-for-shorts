'use client';
import {useEffect,useRef,useState} from 'react';

const styles = [
  {id:'reveal',name:'Result first', text:'Show the ending, then rewind.', caption:'Here’s how it started.',clip:'fern'},
  {id:'detail',name:'Punch in', text:'Lead with a close-up of the action.',caption:'Watch this detail.',clip:'aurora'},
  {id:'split',name:'Double take', text:'Pair the full shot with a close crop.',caption:'Same moment. Two views.',clip:'fern'},
];
async function subtitle(text:string) {
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280;
  const ctx=canvas.getContext('2d')!;
  ctx.font='bold 46px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const lines:string[]=[];let line='';
  for(const token of text.trim().split(/(\s+)/u)) {
    if(ctx.measureText(line+token).width>586 && line.trim()){lines.push(line.trim());line='';}
    for(const character of token){if(ctx.measureText(line+character).width>586){lines.push(line.trim());line='';}line+=character;}
  }
  if(line.trim())lines.push(line.trim());
  const y=895, h=lines.length*58;
  if(lines.length){ctx.fillStyle='rgba(10,15,20,.82)';ctx.fillRect(40,y-h/2-12,640,h+24);ctx.fillStyle='white';lines.forEach((l,i)=>ctx.fillText(l,360,y-h/2+29+i*58));}
  return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Could not draw caption.'))));
}
export default function OpenerStudio(){
  const [style,setStyle]=useState(styles[0]),[caption,setCaption]=useState(styles[0].caption);
  const [file,setFile]=useState<File>(),[duration,setDuration]=useState(0),[source,setSource]=useState('');
  const [output,setOutput]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const worker=useRef<Worker|null>(null),generation=useRef(0);
  useEffect(()=>()=>worker.current?.terminate(),[]);
  useEffect(()=>()=>{if(source) URL.revokeObjectURL(source)},[source]);
  useEffect(()=>()=>{if(output) URL.revokeObjectURL(output)},[output]);
  function clear(){generation.current++;worker.current?.terminate();worker.current=null;setBusy(false);setOutput('');setMessage('');}
  function choose(f?:File){if(!f)return;clear();setDuration(0);setSource('');setFile(undefined);
    if(f.size>60*1024*1024){setMessage('Choose a video under 60 MB.');return;}setFile(f);setSource(URL.createObjectURL(f));}
  async function render(){if(!file||!duration||busy)return;clear();const id=generation.current;setBusy(true);setMessage('Preparing your opener…');
    try{const image=await subtitle(caption);if(id!==generation.current)return;
      const w=new Worker('/openers/render.js');worker.current=w;
      function finish(){w.terminate();worker.current=null;setBusy(false);}
      w.onerror=()=>{finish();setMessage('The video engine could not start. Try reloading the page.');};
      w.onmessage=({data})=>{if(id!==generation.current)return;
        if(data.error){finish();setMessage('Could not render this video. Try a shorter MP4.');}
        else if(data.bytes){finish();setOutput(URL.createObjectURL(new Blob([data.bytes],{type:'video/mp4'})));setMessage('Ready to preview and download.');}
        else setMessage('Rendering · '+data.progress+'%');};
      w.postMessage({file,caption:image,style:style.id,duration});
    }catch{if(id===generation.current){clear();setMessage('Could not prepare the preview. Please try again.');}}}
  return <div className="opener">
    <h1>Give your video a new opening.</h1><p className="intro-copy">Play a template, add your clip and caption, then export a free vertical MP4.</p>
    <div className="opener-grid">{styles.map(item=><article key={item.id} className={item.id===style.id?'chosen':''}>
      <video aria-label={item.name+' example'} controls muted playsInline preload="metadata" poster={'/openers/'+item.id+'.jpg'} src={'/openers/'+item.id+'.mp4'}/>
      <h2>{item.name}</h2><p>{item.text}</p>
      <button type="button" aria-pressed={style.id===item.id} onClick={()=>{if(style.id!==item.id){clear();setStyle(item);setCaption(item.caption);}}}>{style.id===item.id?'Selected':'Use template'}</button>
    </article>)}</div>
    <section className="opener-editor"><div><h2>Make it yours</h2><label>Your video<input type="file" accept="video/*" onChange={e=>choose(e.target.files?.[0])}/></label><small>Up to 30 seconds · 60 MB · processed on this device</small>
    <label>Opening caption<input type="text" maxLength={90} value={caption} onChange={e=>{clear();setCaption(e.target.value);}}/></label>
    <button className="make" disabled={!duration||busy} onClick={render}>Preview my video</button>{busy&&<button onClick={()=>{clear();setMessage('Render canceled.');}}>Cancel</button>}
    <p role="status">{message}</p>{output&&<a className="download-opener" download={'video-hooks-'+style.id+'.mp4'} href={output}>Download free MP4</a>}</div>
    <div>{source&&<video key={source} className={output?'source-hidden':'opener-output'} src={source} controls playsInline preload="metadata" aria-label="Your original video" onLoadedMetadata={e=>{const v=e.currentTarget;if(Number.isFinite(v.duration)&&v.duration>0&&v.duration<=30){setDuration(v.duration);}else setMessage('Choose a clip up to 30 seconds long.');}} onError={()=>{setDuration(0);setMessage('Your browser could not read this file. Try an MP4.');}}/>}
    {output&&<video className="opener-output" src={output} controls playsInline aria-label="Finished video preview"/>}</div></section>
    <a href="/hook-video-for-shorts/">Browse and download individual clips →</a>
  </div>;
}
