'use client';

import {useEffect,useRef,useState} from 'react';
import {clips,findClips} from '@/lib/clip-library';
import type {clipLibraryStrings} from '@/lib/ui-strings';

const filters = ['all','reveal','impact','motion'] as const;
const tracks = ['original','crop'] as const;
type Track = typeof tracks[number];
type Strings = typeof clipLibraryStrings;

export default function ClipLibrary({t}:{t:Strings}) {
  const [query,setQuery] = useState('');
  const [action,setAction] = useState('all');
  const [selected,setSelected] = useState('');
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const restore = () => {
      const p = new URLSearchParams(location.search);
      setQuery(p.get('q') ?? '');
      setAction(filters.find(f=>f===p.get('action')) ?? 'all');
      setSelected(p.get('clip') ?? '');
    };
    restore();
    addEventListener('popstate',restore);
    return () => removeEventListener('popstate',restore);
  },[]);
  function update(q:string, a:string, id='') {
    setQuery(q); setAction(a); setSelected(id);
    const url = new URL(location.href);
    for (const [key,value] of [['q',q.trim()],['action',a==='all'?'':a],['clip',id]]) {
      if(value) url.searchParams.set(key,value); else url.searchParams.delete(key);
    }
    history.replaceState(history.state,'',url);
  }
  const {matches,related} = findClips(query,action);
  const clip = clips.find(c=>c.id===selected);
  const tiles = (items:typeof clips, exact:boolean) => <div className="clip-tiles">{items.map(c=><button key={c.id} className="clip-tile" type="button" data-clip={exact?c.id:undefined} aria-pressed={c.id===selected} onClick={()=>update(query,action,c.id)}><img src={c.poster} alt="" width={90} height={160}/><span>{c.title}<small>{c.seconds.toFixed(2)} s</small></span></button>)}</div>;
  return <section id="tool" className="clip-tool" aria-label={t.title} data-capability="clip-library" data-operation="search" data-tool="clip-library" data-tool-id="clip-library" data-state={matches.length?'result':'error'}>
    <form className="clip-filters" onSubmit={e=>{e.preventDefault();update(query,action);}}>
      <label htmlFor="query">{t.search}<input ref={search} id="query" name="query" data-tool-input="query" type="search" placeholder={t.placeholder} value={query} onChange={e=>update(e.target.value,action)}/></label>
      <label htmlFor="action">{t.action}<select id="action" name="action" data-tool-input="action" value={action} onChange={e=>update(query,e.target.value)}>{filters.map(f=><option key={f} value={f}>{t[f]}</option>)}</select></label>
      <button data-tool-primary type="submit">{t.find}</button>
    </form>
    <div data-tool-output data-state={matches.length?'result':'error'}>
      {matches.length?tiles(matches,true):<div className="clip-empty"><p role="status">{t.empty}</p><button type="button" onClick={()=>{update('','all');search.current?.focus();}}>{t.clear}</button></div>}
      {!!related.length&&<div><h3>{t.related}</h3>{tiles(related,false)}</div>}
      {clip&&<Preview key={clip.id} clip={clip} t={t}/>}
    </div>
  </section>;
}

function Preview({clip,t}:{clip:typeof clips[number],t:Strings}) {
  const media = useRef<Partial<Record<Track,HTMLVideoElement>>>({});
  const current = useRef<Track>('original');
  const sequence = useRef(false);
  const resume = useRef(false);
  const [paired,setPaired] = useState(false);
  const [state,setState] = useState({original:'idle',crop:'idle'});
  const [notice,setNotice] = useState('');
  const [buffer,setBuffer] = useState<Partial<Record<Track,number>>>({});
  const phase = (track:Track,value:string) => setState(p=>({...p,[track]:value}));
  function stop() {sequence.current=false;setPaired(false);}
  function play(track:Track) {
    current.current=track;phase(track,'loading');
    void media.current[track]?.play().catch(error=>{if(error?.name!=='AbortError'){phase(track,'error');stop();}});
  }
  function toggle() {
    if(sequence.current){stop();resume.current=true;media.current[current.current]?.pause();phase(current.current,'paused');return;}
    if(!resume.current){for(const video of Object.values(media.current)) video.currentTime=0;current.current='original';}
    sequence.current=true;setPaired(true);play(current.current);
  }
  return <div className="clip-preview">
    <div className="clip-frames">{tracks.map(track=><figure key={track}>
      <figcaption>{t[track]}</figcaption>
      <video ref={node=>{if(node) media.current[track]=node;else delete media.current[track];}} src={clip[track]} poster={track==='crop'?clip.poster:undefined} controls playsInline preload="none" aria-label={t[track]} data-preview={track} data-state={state[track]}
        onPlay={()=>{if(sequence.current&&current.current!==track){resume.current=false;stop();}media.current[track==='original'?'crop':'original']?.pause();}}
        onPlaying={()=>phase(track,'playing')}
        onPause={e=>{phase(track,'paused');if(!e.currentTarget.ended&&sequence.current&&current.current===track){resume.current=true;stop();}}}
        onWaiting={e=>{if(!e.currentTarget.paused)phase(track,'loading');}}
        onProgress={e=>{const v=e.currentTarget;if(v.buffered.length&&Number.isFinite(v.duration)&&v.duration>0){const value=Math.min(1,v.buffered.end(v.buffered.length-1)/v.duration);setBuffer(p=>({...p,[track]:value}));}}}
        onEnded={()=>{phase(track,'paused');if(sequence.current&&track==='original')play('crop');else{resume.current=false;stop();}}}
        onError={()=>{phase(track,'error');stop();}}/>
      {state[track]==='loading'&&<div role="status"><p>{t.loading}</p><progress max={1} value={buffer[track]} aria-label={t.loading}/></div>}
      {state[track]==='error'&&<div><p role="status">{t.error}</p><button type="button" onClick={()=>{media.current[track]?.load();play(track);}}>{t.retry}</button></div>}
    </figure>)}</div>
    <div className="clip-details"><h3>{clip.title}</h3>
      <dl><div><dt>{t.format}</dt><dd>MP4</dd></div><div><dt>{t.duration}</dt><dd>{clip.seconds.toFixed(2)} s</dd></div><div><dt>{t.dimensions}</dt><dd>{clip.width} × {clip.height}</dd></div><div><dt>{t.size}</dt><dd>{new Intl.NumberFormat('en').format(clip.bytes)} {t.bytes}</dd></div><div><dt>{t.cut}</dt><dd>{clip.cut.toFixed(2)} s</dd></div></dl>
      <p>{clip.creator&&<>{clip.creator}<br/></>}<a href={clip.source}>{t.source}: {clip.license}</a></p>
      <div className="clip-actions"><button type="button" onClick={toggle}>{paired?t.pause:t.play}</button><a className="clip-download" href={clip.crop} download onClick={()=>setNotice(t.started)}>{t.download}</a><button className="clip-link" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setNotice(t.copied);}catch{setNotice(t.copyError);}}}>{t.copy}</button></div>
      <p role="status">{notice}</p>
    </div>
  </div>;
}
