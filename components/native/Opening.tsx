'use client';
import {useEffect,useRef,useState} from 'react';


const sample='/clips/fern-original.mp4';
function paint(canvas:HTMLCanvasElement,v:HTMLVideoElement,style:string,text:string,start:number,end:number){
  if(v.readyState<2 || !v.videoWidth)return;
  const ctx=canvas.getContext('2d')!, t=v.currentTime;
  const zoom=style==='Punch in'?1+.28*Math.min(1,t/.45):style==='Pull back'?1+.4*Math.max(0,1-t/2):1;
  const k=Math.max(720/v.videoWidth,1280/v.videoHeight)*zoom;
  const w=v.videoWidth*k,h=v.videoHeight*k;
  ctx.drawImage(v,(720-w)/2,(1280-h)/2,w,h);
  if(!text.trim() || !(t>=start && t<end))return;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 56px sans-serif';
  const lines=[''];
  for(const ch of text.trim()){
    const i=lines.length-1;
    if(ctx.measureText(lines[i]+ch).width>590){
      const space=lines[i].lastIndexOf(' ');
      if(space>0){lines.push(lines[i].slice(space+1)+ch);lines[i]=lines[i].slice(0,space);}
      else lines.push(ch);
    }else lines[i]+=ch;
  }
  const y=Math.min(style==='Lower third'?920:640,1200-lines.length*38)-(lines.length-1)*38;
  lines.forEach((line,i)=>{
    const size=Math.min(590,ctx.measureText(line).width)+40;
    ctx.fillStyle='rgba(0,0,0,.84)';ctx.fillRect(360-size/2,y+i*76-38,size,76);
    ctx.fillStyle='white';ctx.fillText(line,360,y+i*76,590);
  });
}

export default function Opening(){
  const video=useRef<HTMLVideoElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const audio=useRef<{context:AudioContext,source:MediaElementAudioSourceNode}|null>(null);
  const cancel=useRef<null|(()=>void)>(null);
  const [src,setSrc]=useState(sample),[style,setStyle]=useState('Punch in');
  const [text,setText]=useState('Watch this leaf unfold'),[start,setStart]=useState('0'),[end,setEnd]=useState('3');
  const [duration,setDuration]=useState(0),[time,setTime]=useState(0),[playing,setPlaying]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState('');
  const [format,setFormat]=useState('webm');
  const invalid=!text.trim() || !start || !end || !(+start>=0 && +start<+end && +end<=duration+.001);
  function draw(){paint(canvas.current!,video.current!,style,text,+start,+end);}
  useEffect(()=>()=>{if(src.startsWith('blob:')) URL.revokeObjectURL(src);},[src]);
  useEffect(()=>()=>{if(result)URL.revokeObjectURL(result);},[result]);
  useEffect(()=>()=>{cancel.current?.();void audio.current?.context.close();},[]);
  useEffect(()=>{
    let frame=0;
    function tick(){draw();if(!video.current!.paused)frame=requestAnimationFrame(tick);}
    tick();return ()=>cancelAnimationFrame(frame);
  },[playing,src,style,text,start,end]);
  const [edited,setEdited]=useState(false);
  function reset(){setEdited(true);video.current!.pause();setPlaying(false);setError('');}
  function replace(url:string){reset();setDuration(0);setTime(0);setSrc(url);if(url===src)video.current!.load();}
  async function toggle(){
    const v=video.current!;
    if(!v.paused){v.pause();return;}
    setError('');
    try{await audio.current?.context.resume();await v.play();}catch{setError('Playback failed. Try another MP4.');}
  }
  async function record(){
    reset();setBusy(true);setTime(0);
    const v=video.current!,c=canvas.current!;
    let stream:MediaStream|undefined,rec:MediaRecorder|undefined,dest:MediaStreamAudioDestinationNode|undefined;
    let aborted=false, loading=false, timer=0;
    const onHide=()=>{if(document.hidden)cancel.current?.();};
    try{
      if(!audio.current){
        const context=new AudioContext(),source=context.createMediaElementSource(v);
        source.connect(context.destination);audio.current={context,source};
      }
      const {context,source}=audio.current;
      await context.resume();
      loading=true;
      const {Input,BlobSource,ALL_FORMATS,Conversion,Output,BufferTarget,WebMOutputFormat,Mp4OutputFormat}=await import('mediabunny');
      loading=false;
      dest=context.createMediaStreamDestination();source.connect(dest);
      stream=c.captureStream(30);stream.addTrack(dest.stream.getAudioTracks()[0]);
      const mimeType=['video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
      const recorder=rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:5000000});
      const chunks:Blob[]=[];
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      await new Promise<void>((resolve,reject)=>{
        const fail=()=>reject(new Error('Recording interrupted'));
        cancel.current=()=>{aborted=true;fail();};
        document.addEventListener('visibilitychange',onHide);
        timer=window.setTimeout(fail,15000+duration*1100);
        recorder.onerror=fail;recorder.onstop=()=>resolve();
        v.onerror=fail;v.onended=()=>{if(recorder.state==='recording')recorder.stop();else fail();};
        v.onseeked=()=>{
          v.onseeked=null;draw();
          try{recorder.start();draw();void v.play().catch(fail);}catch{fail();}
        };
        v.currentTime=0;
      });
      if(!chunks.length || !v.ended)throw new Error();
      const blob=new Blob(chunks,{type:recorder.mimeType});
      // Remux the captured packets. Never use the source duration as container metadata.
      const webm=blob.type.includes('webm');
      const input=new Input({source:new BlobSource(blob),formats:ALL_FORMATS});
      const target=new BufferTarget();
      try{
        const output=new Output({target,format:webm?new WebMOutputFormat():new Mp4OutputFormat()});
        const conversion=await Conversion.init({input,output});
        if(!conversion.isValid || conversion.discardedTracks.length)throw new Error();
        await conversion.execute();
      }finally{input.dispose();}
      if(!target.buffer)throw new Error();
      const file=new Blob([target.buffer],{type:webm?'video/webm':'video/mp4'});
      const check=new Input({source:new BlobSource(file),formats:ALL_FORMATS});
      try{
        const track=await check.getPrimaryVideoTrack();
        if(!track)throw new Error();
        const first=await track.getFirstTimestamp(),last=await track.computeDuration();
        if(aborted || !Number.isFinite(last-first) || Math.abs(first)>.15 || Math.abs(last-duration)>.18 || Math.abs(await check.computeDuration()-duration)>.2)throw new Error();
      }finally{check.dispose();}
      setResult(URL.createObjectURL(file));setEdited(false);setFormat(webm?'webm':'mp4');
    }catch{setError(loading?'The video packaging script could not load. Check your connection and retry.':aborted?'Export stopped. Keep this tab visible and retry.':'Could not finish a complete recording. Keep this tab visible and retry in Chrome or Safari.');}
    finally{
      window.clearTimeout(timer);
      if(rec)rec.onstart=null;
      cancel.current=null;document.removeEventListener('visibilitychange',onHide);
      v.onended=v.onseeked=v.onerror=null;v.pause();
      if(rec?.state==='recording')rec.stop();
      stream?.getTracks().forEach(track=>track.stop());if(dest)audio.current?.source.disconnect(dest);
      setBusy(false);
    }
  }
  function ready(v:HTMLVideoElement){
          if(!v.videoWidth || !Number.isFinite(v.duration)){setError('Choose a video with a known duration.');return;}
          setDuration(v.duration);setStart('0');setEnd(String(Math.min(3,Math.floor(v.duration*1000)/1000)));draw();
          }
  useEffect(()=>{
    // Cached footage may already have fired loadeddata before hydration.
    const v=video.current!;
    if(v.readyState>=2)ready(v);
  },[]);
  return <section aria-label="Opening editor" className="ss-tool opening" data-tool="opening" data-state={busy?'working':error?'error':result&&!edited?'result':'idle'}>
    <div className="ss-tool-body" data-split="">
      <div className="ss-tool-part opening-screen">
        <video hidden playsInline ref={video} src={src} preload="auto" onLoadedData={e=>ready(e.currentTarget)} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onSeeked={draw} onPlay={e=>setPlaying(!e.currentTarget.paused)} onPause={()=>setPlaying(false)} onEmptied={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>setError('Cannot open this file. Choose another video or restore Fern.')}/>
        <canvas width={720} height={1280} ref={canvas} aria-label="Vertical opening preview"/>
        <button type="button" disabled={!duration} onClick={busy?()=>cancel.current?.():toggle}>{busy?'Stop export':playing?'Pause':'▶ Play preview'}</button>
        <input type="range" aria-label="Preview time" min="0" step="0.01" max={duration} value={time} disabled={busy} onChange={e=>video.current!.currentTime=+e.target.value}/>
        <small>{time.toFixed(2)} / {duration.toFixed(2)} s</small>
      </div>
      <div className="ss-tool-part opening-fields">
        <fieldset disabled={busy} onChange={reset}>
          <label>Opening template<select value={style} onChange={e=>setStyle(e.target.value)}>{['Punch in','Pull back','Lower third'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Replace video<input type="file" accept="video/*" onChange={e=>{const file=e.target.files?.[0];if(file)replace(URL.createObjectURL(file));e.target.value='';}}/></label>
          {src!==sample&&<button type="button" onClick={()=>replace(sample)}>Restore Fern</button>}
          <label>Opening caption<input value={text} maxLength={72} onChange={e=>setText(e.target.value)}/></label>
          <div className="opening-times"><label>Start (s)<input type="number" step="any" min="0" value={start} onChange={e=>setStart(e.target.value)}/></label><label>End (s)<input type="number" step="any" min="0" value={end} onChange={e=>setEnd(e.target.value)}/></label></div>
        </fieldset>
        <small>720 × 1280 · Processed on this device. Keep this tab open during export.</small>
        {error?<p role="alert">{error}</p>:duration>0&&invalid?<p role="status">Enter a caption and set its end after its start, within the video.</p>:null}
        {busy?<div role="status">Rendering {Math.round(time/duration*100)}% <progress max={duration} value={time}/></div>:result&&!edited?<><a className="contact-send" href={result} download={'opening.'+format}>Download {format.toUpperCase()}</a><a href="/contact/">How did your opening turn out? Send feedback</a></>:<button type="button" className="contact-send" disabled={!duration||invalid} onClick={record}>Export free</button>}
        {result&&edited&&<a href={result} download={'opening.'+format}>Download previous {format.toUpperCase()}</a>}
      </div>
    </div>
  </section>;
}
