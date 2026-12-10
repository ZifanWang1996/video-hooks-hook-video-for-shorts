/* Each job gets its own worker and in-memory filesystem. */
importScripts('ffmpeg-core.js');
self.onmessage = async ({data}) => {
  try {
    const parts = await Promise.all(['engine-1.bin','engine-2.bin'].map(async name => {
      const response=await fetch(new URL(name,self.location.href));
      if(!response.ok) throw Error('Video engine download failed.');
      return response.arrayBuffer();
    }));
    const core = await createFFmpegCore({wasmBinary:await new Blob(parts).arrayBuffer()});
    const {file, caption, style, duration} = data;
    const intro = Math.min(2,duration/2);
    core.FS.writeFile('source',new Uint8Array(await file.arrayBuffer()));
    core.FS.writeFile('caption.png',new Uint8Array(await caption.arrayBuffer()));
    const vertical = 'scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1';
    const body = 'scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2:color=0x12181d,setsar=1';
    const start = style === 'reveal' ? duration-intro : 0;
    const closeup = vertical+',crop=540:960,scale=720:1280';
    const focus = style === 'detail' ? closeup : vertical;
    const first = '[0:v:0]trim=start='+start.toFixed(4)+':duration='+intro.toFixed(4)+',setpts=PTS-STARTPTS,';
    let opener = first+focus+'[opening]';
    if(style==='split') opener = first+'split=2[top][bottom];[top]scale=720:640:force_original_aspect_ratio=increase,crop=720:640,setsar=1[a];[bottom]'+closeup+',crop=720:640,setsar=1[b];[a][b]vstack[opening]';
    const graph = opener+';[opening]fps=24,format=yuv420p[head];[0:v:0]setpts=PTS-STARTPTS,'+body+',fps=24,format=yuv420p[main];[head][main]concat=n=2:v=1:a=0[combined];[combined][1:v]overlay=enable=lt(t\\,'+intro.toFixed(4)+')[out]';
    core.setProgress(({time})=>postMessage({progress: Math.min(99,Math.round(time/1e6/(duration+intro)*100))}));
    let diagnostic='';
    core.setLogger(({message})=>{diagnostic=message;});
    const code=core.exec('-hide_banner','-threads','1','-i','source','-i','caption.png','-filter_complex_threads','1','-filter_complex',graph,'-map','[out]','-map','0:a:0?','-af','adelay='+Math.round(intro*1000)+':all=1','-c:a','aac','-c:v','libx264','-threads','1','-preset','ultrafast','-crf','21','-pix_fmt','yuv420p','-t',(duration+intro).toFixed(4),'-movflags','+faststart','out.mp4');
    if(code!==0) throw Error('Encoding failed: '+diagnostic.slice(-100));
    const bytes=core.FS.readFile('out.mp4');postMessage({bytes},[bytes.buffer]);
  }catch(error){postMessage({error:String(error.message||error)});}
};
