"""Render send2note promo with FFmpeg, Cairo and librsvg on Apple Silicon."""
from pathlib import Path
import ctypes as c, math, os, sys, subprocess as sp
os.environ.setdefault('XDG_CACHE_HOME','/private/tmp/send2note-font-cache')
portrait='--portrait' in sys.argv
W,H=(1080,1920) if portrait else (1920,1080)
fps=24
mark=Path('SendToNote/public/send2note.svg').read_text()
from xml.etree import ElementTree
mark_width=float(ElementTree.fromstring(mark).attrib["width"])
mint='#79d8c7'; paper='#f7f3e9'; soft='#bdcece'; bg='#10191c'; coral='#ffb786'
def ease(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)
def g(s,x=0,y=0,k=1,a=1):
    return f'<g opacity="{a:.4f}" transform="translate({x} {y}) scale({k})">{s}</g>'
def show(s,t,x=0,y=0):
    k=ease(t*2)
    return g(s,x,y+32*(1-k),1,k) if k else ''
def box(x,y,w,h,col,r=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{col}"/>'
def text(x,y,s,size=34,col=paper,style=''):
    font='Georgia' if 's' in style else 'Avenir Next, sans-serif'
    return f'<text x="{x}" y="{y}" fill="{col}" font-size="{size}" font-family="{font}" text-anchor="{"middle" if "c" in style else "start"}" font-weight="{600 if "b" in style else 400}" font-style="{"italic" if "i" in style else "normal"}">{s}</text>'
def dot(x,y,r,col):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>'
def word(x,y,w):
    return g(mark,x,y,w/mark_width)
def check(x,y,t):
    return g(dot(0,0,22,mint)+'<path d="M-10 0L-3 7 11 -8" stroke="#10191c" stroke-width="4" fill="none"/>',x,y,ease(t/.3))
defs="""<defs>
<linearGradient id="shade"><stop stop-color="#071012" stop-opacity=".98"/><stop offset="1" stop-color="#071012" stop-opacity=".08"/></linearGradient>
<linearGradient id="tall" x2="0" y2="1"><stop stop-color="#071012" stop-opacity=".96"/><stop offset=".7" stop-color="#071012" stop-opacity=".12"/></linearGradient>
<radialGradient id="light"><stop stop-color="#1c4544"/><stop offset="1" stop-color="#10191c"/></radialGradient>
<linearGradient id="blue" x2="1" y2="1"><stop stop-color="#88efe2"/><stop offset="1" stop-color="#234170"/></linearGradient>
<linearGradient id="rose" x2="1" y2="1"><stop stop-color="#ffbb86"/><stop offset="1" stop-color="#592e78"/></linearGradient>
</defs>"""
def thumbnail(n):
    if n==2:
        return box(0,0,160,110,'#30454b',14)+box(53,17,56,77,paper,5)+''.join(box(65,y,32,4,'#35736a') for y in (38,53,68))
    return (box(0,0,160,110,['#253959','#422947'][n],14)+box(29,19,102,67,soft,5)+box(32,22,96,61,'url(#'+['blue','rose'][n]+')',2)+'<path d="M29 86 H131 L144 94 H16Z" fill="#cbd3d9"/>')
def panel(title):
    return box(-2,-2,904,714,'#385052',37)+box(0,0,900,710,'#1b2327',36)+text(52,88,title,50,paper,'s')+box(0,130,900,2,'#354043')
def library(t):
    s=panel('Library')
    for n,(title,caption) in enumerate([('Aero 14 review','YouTube  ·  14 min'),('Field 13 review','YouTube  ·  11 min'),('Buying checklist','Note  ·  14 hours of playback')]):
        k=t-.2-n*.65
        s+=show(box(0,0,810,154,'#252f34',18)+g(thumbnail(n),22,22)+text(212,66,title,37,paper,'b')+text(212,112,caption,28,soft)+check(755,76,k-.42),k,45,165+n*172)
    return s
def research(t):
    s=panel('Research')+text(575,83,'Entire library',30,mint)
    q='Which laptop lasts 14 hours?'
    typed=q[:max(0,int((t-.25)*18))]
    s+=box(50,168,800,112,'#234641',20)+text(80,238,typed+('|' if len(typed)<len(q) else ''),41)
    if t<2.65:
        for i in range(3):s+=dot(90+i*34,370,8+3*math.sin(8*t-i),mint)
    s+=show(text(55,365,'Only the Aero 14 clears your goal.',41,paper,'b'),t-2.55)
    for i,(label,duration,time,length,col) in enumerate([('Aero 14','16h 22m','8:42',1,mint),('Field 13','12h 48m','5:18',768/982,coral)]):
        k=t-3-i*.6
        bar=text(0,0,label)+text(270,0,duration,34,col,'b')+box(604,-44,180,58,'#303e43',14)+text(635,-4,'▶  '+time,28,col)
        bar+=box(0,30,780,17,'#37444a',8)+box(0,30,780*length*ease(k/.95),17,col,8)
        s+=show(bar,k,57,458+i*122)
    s+=show(text(55,681,'Finding saved' if t>6.2 else 'Save finding',30,mint,'b')+check(323,670,t-6.2),t-4.95)
    return s
def document(t):
    s=panel('Documents')+text(615,83,'3 sources',30,mint)
    s+=show(text(55,233,'Laptop recommendation',50,paper,'s'),t-.05)
    s+=show(text(55,326,'Choose the Aero 14.',42,mint,'b')+text(55,400,'It beat the playback target by 2h 22m.',35),t-.45)
    for n,label in enumerate(['Aero 14 review   ·   8:42','Field 13 review   ·   5:18','Buying checklist']):
        s+=show(box(0,0,790,64,'#26373b',12)+text(22,44,label,30,soft)+text(722,44,'↗',32,mint),t-1.05-.25*n,55,444+78*n)
    return s
def frame(t):
    cx=W/2
    s=box(0,0,W,H,bg)
    if t<5:
        s=box(0,0,W,H,'url(#tall)' if portrait else 'url(#shade)')
        x,y=(76,242) if portrait else (130,165)
        s+=show(word(x,y,310),t)
        for i,label in enumerate(['A 14-hour flight.','Which laptop','lasts?']):
            s+=show(text(0,0,label,107 if portrait else 113,mint if i else paper,'si' if i else 's'),t-.25-i*.42,x,y+245+i*142)
        s+=g(box(0,0,W,H,bg),a=ease((t-4.52)/.48))
    elif t<21:
        i=0 if t<9 else 1 if t<16.5 else 2
        u=t-[5,9,16.5][i]
        x,y=(78,72) if portrait else (120,89)
        px,py=(90,810) if portrait else (905,190)
        s+=dot(px+440,py+340,880,'url(#light)')+word(x,y,274)
        h=[('Save both','reviews.'),('Ask your','library.'),('Keep the','evidence.')][i]
        cap=['Two videos and a checklist.','Check the playback tests.','Turn findings into a document.'][i]
        a,b=(80,318) if portrait else (120,335)
        left=text(0,0,['01    /    SAVE','02    /    COMPARE','03    /    DECIDE'][i],29,mint,'b')
        left+=text(0,146,h[0],108,paper,'s')+text(0,260,h[1],108,mint,'si')+text(0,353,cap,38 if portrait else 35,soft)
        art=[library,research,document][i](u)
        s+=g(show(left,u,a,b)+show(art,u,px,py),a=1-ease((t-[8.7,16.2,20.7][i])/.3))
        s+=text(x,H-74,'Fictional product demo',24,soft)
    else:
        u=t-21
        y=H/2
        width=800 if portrait else 900
        s+=g(dot(cx,y,900,'url(#light)'),a=ease(u/.6))
        s+=show(word(cx-width/2,y-233,width),u)
        s+=show(text(cx,y+68,'Request beta access',66,paper,'sc'),u-.4)
        s+=show(text(cx,y+185,'send2note.com',59,mint,'bc'),u-.72)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{defs}{s}</svg>'.encode()

def function(lib,name,ret,*args):
    fn=getattr(lib,name)
    fn.restype=ret
    fn.argtypes=args
    return fn

cairo=c.CDLL('/opt/homebrew/lib/libcairo.2.dylib')
svg=c.CDLL('/opt/homebrew/lib/librsvg-2.2.dylib')
ptr,I=c.c_void_p,c.c_int
surface=function(cairo,'cairo_image_surface_create_for_data',ptr,ptr,I,I,I,I)
context=function(cairo,'cairo_create',ptr,ptr)
load=function(svg,'rsvg_handle_new_from_data',ptr,c.c_char_p,c.c_size_t,ptr)
paint=function(svg,'rsvg_handle_render_cairo',I,ptr,ptr)
release=function(svg,'g_object_unref',None,ptr)
destroy=function(cairo,'cairo_destroy',None,ptr)
finish=function(cairo,'cairo_surface_destroy',None,ptr)

def render():
    custom=Path('build/send2note-opening.mp4')
    workshop='--workshop' in sys.argv
    src=custom if not workshop else Path('site/assets/vid/workshop.mp4')
    out='build/send2note-'+('workshop-' if workshop else '')+('portrait' if portrait else 'wide')+'.mp4'
    crop=f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}'
    decoder=sp.Popen(['ffmpeg','-loglevel','error','-ss','0' if not workshop else '2.8','-i',str(src),'-an','-vf',f'fps={fps},{crop}','-frames:v',str(5*fps),'-pix_fmt','bgra','-f','rawvideo','-'],stdout=sp.PIPE)
    encoder=sp.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-s',f'{W}x{H}','-pix_fmt','bgra','-r',str(fps),'-i','-','-an','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=sp.PIPE)
    buf=bytearray(W*H*4)
    bufptr=(c.c_ubyte*len(buf)).from_buffer(buf)
    for i in range(26*fps):
        if i<fps*5:
            if decoder.stdout.readinto(buf)!=len(buf):raise ValueError('Opening shot shorter than 5 seconds')
        layer=frame(i/fps)
        handle=load(layer,len(layer),None)
        img=surface(bufptr,0,W,H,W*4)
        ctx=context(img)
        if not handle or not paint(handle,ctx):raise ValueError('Bad SVG')
        release(handle)
        destroy(ctx)
        finish(img)
        encoder.stdin.write(buf)
    encoder.stdin.close()
    if encoder.wait() or decoder.wait():raise RuntimeError('Encoding error')
    print(out)
if __name__=='__main__': render()
