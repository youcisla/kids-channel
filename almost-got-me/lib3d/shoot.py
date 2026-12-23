import sys,base64,subprocess,threading,functools,http.server
from playwright.sync_api import sync_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory='.');http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
s=http.server.ThreadingHTTPServer(('127.0.0.1',8765),h);threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1280,'height':960});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://127.0.0.1:8765/stage.html')
    try: pg.wait_for_function('window.ready',timeout=30000)
    except Exception: print(errs);raise
    dec=lambda u:base64.b64decode(u.split(',')[1])
    if sys.argv[1]=='stills':
        for n in ['hero','shock','busted']: open(n+'.jpg','wb').write(dec(pg.evaluate(f'still("{n}")')))
    else:
        ff=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -framerate 30 -i - -c:v libx264 -pix_fmt yuv420p -crf 20 acting_test.mp4'.split(),stdin=subprocess.PIPE)
        for i in range(180): ff.stdin.write(dec(pg.evaluate(f'seek({i/30})')))
        ff.stdin.close();ff.wait()
    print(errs[:3])
