// Rebuild only the middle GOPs. Match the new fingerprint to the original moving wall.
import {execFileSync} from 'node:child_process';
import {mkdtempSync, openSync, readSync, writeSync, closeSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const tmp=mkdtempSync(join(tmpdir(),'fvh-blend-'));
const path=name=>join(tmp,name);
const ff=(...args)=>execFileSync('ffmpeg',['-v','error','-n',...args.map(String)],{stdio:'inherit'});
const W=1920,H=1080,start=64,end=152;
const ramp=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)));
// Wall geometry measured at half-second intervals. Units are pixels at 1080p.
// Frame, center X and Y, width scale, height scale, distance to the near console.
const keys=[
 [64,965,440,.49,.49,630],[72,965,433,.53,.52,630],[84,965,424,.58,.57,634],
 [96,964,411,.64,.63,637],[108,963,397,.70,.69,644],[120,962,377,.77,.75,649],
 [132,961,355,.85,.83,657],[144,960,322,.94,.92,675],[152,960,295,1,1,691]
];
function composite(frame,base,light) {
  const i=keys.findIndex(k=>k[0]>frame),a=keys[i-1],b=keys[i];
  const [,cx,cy,sx,sy,edge]=a.map((n,j)=>n+(b[j]-n)*(frame-a[0])/(b[0]-a[0]));
  const mix=ramp((frame-start)/19)*ramp((end-1-frame)/20);
  const pulse=mix*ramp((frame-78)/18)*ramp((145-frame)/26);
  // Interpolate each YUV plane at its native resolution, including half-size chroma.
  for(let plane=0;plane<3;plane++){
    const d=plane?2:1,w=W/d,offset=plane?W*H+(plane-1)*W*H/4:0;
    for(let y=0;y<860/d;y++) {
      const dy=y*d-cy;
      const sourceY=Math.max(0,dy/sy+294)/d, iy=Math.floor(sourceY), fy=sourceY-iy;
      const v=ramp((edge-y*d)/44)*ramp((sourceY*d-36+24*pulse)/130);
      for(let x=510/d;x<1410/d;x++){
        const dx=x*d-cx, u=dx/sx;
        const mask=mix*v*ramp((195-Math.abs(u))/66);
        const idx=offset+y*w+x;
        let value=base[idx];
        if(mask>0) {
          const sourceX=(956+u)/d,ix=Math.floor(sourceX),fx=sourceX-ix;
          const j=offset+iy*w+ix;
          const sample=(light[j]*(1-fx)+light[j+1]*fx)*(1-fy)
            +(light[j+w]*(1-fx)+light[j+w+1]*fx)*fy;
          value+=(sample-value)*mask;
        }
        // Soft cyan spill around the etching and on the console as it illuminates.
        const glow=pulse*Math.max(0,1-mask)*(1-dx*dx/202500)**2*Math.max(0,1-dy*dy/250000)**2;
        base[idx]=clamp(value+glow*[14,4,-6][plane]);
      }
    }
  }
}
try {
  ff('-i','phase4_bioprint_original.mp4','-map','0:v','-c','copy','-f','segment','-segment_frames',start+','+end,'-reset_timestamps',1,path('part%d.mp4'));
  function decode(file,first,name) {
    ff('-i',file,'-vf','trim=start_frame='+first+':end_frame='+(first+end-start)+',unsharp=5:5:0.8:5:5:0.0','-pix_fmt','yuv420p','-f','rawvideo',path(name));
    return openSync(path(name),'r');
  }
  const main=decode('leg_bioprint.mp4',start,'base');
  const test=decode('phase4_bioprint_master.mp4',start-12,'light');
  const out=openSync(path('mix'),'w');
  const base=Buffer.alloc(W*H*3/2),light=Buffer.alloc(base.length);
  for(let f=start;f<end;f++){
    if(readSync(main,base)!==base.length||readSync(test,light)!==light.length)throw Error('Incomplete render');
    composite(f,base,light);
    writeSync(out,base);
  }
  [out,main,test].forEach(fd=>closeSync(fd));
  ff('-f','rawvideo','-pixel_format','yuv420p','-video_size','1920x1080','-framerate',24,'-i',path('mix'),'-c:v','libx264','-preset','slow','-crf',23,'-g',8,'-keyint_min',8,'-sc_threshold',0,path('middle.mp4'));
  writeFileSync(path('list'),"file part0.mp4\nduration 2.666667\nfile middle.mp4\nduration 3.666667\nfile part2.mp4\n");
  ff('-f','concat','-i',path('list'),'-c','copy','-movflags','+faststart','phase4_bioprint_hybrid.mp4');
} finally {
  rmSync(tmp,{recursive:true,force:true});
}
