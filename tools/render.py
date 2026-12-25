import subprocess,sys,os
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));M=H+'/../media/'
def pipe(pg,name,dur,fps,args,out):
    tmp=M+'tmp_'+out
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','-',*args,tmp],stdin=subprocess.PIPE)
    for i in range(round(dur*fps)):
        pg.evaluate('([n,t])=>draw(n,t)',[name,i/fps]);p.stdin.write(pg.screenshot(type='jpeg',quality=92))
    p.stdin.close();assert p.wait()==0;os.replace(tmp,M+out)
with sync_playwright() as w:
    b=w.chromium.launch();pg=b.new_page(viewport={'width':960,'height':540});pg.goto('file://'+H+'/scenes.html')
    if sys.argv[1]=='check':
        for n,t in [('intro',2),('intro',5),('intro',6.9),('intro',9),('intro',13),('clear',.3),('fanfare',.4),('stop',.5),('procedure',.4),('leak',.6),('dismissed',.3)]:
            pg.evaluate('([n,t])=>draw(n,t)',[n,t]);pg.screenshot(path=f'{sys.argv[2]}/{n}_{t}.png')
    else:
        g='fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none'
        for n in ['clear','fanfare','stop','procedure','leak','dismissed']: pipe(pg,n,2,12,['-vf',g,'-loop','0'],n+'.gif')
        pipe(pg,'intro',14.4,30,['-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p'],'silent.mp4')
        pg.evaluate("draw('intro',14)");pg.screenshot(path=M+'poster.jpg',type='jpeg',quality=88)
