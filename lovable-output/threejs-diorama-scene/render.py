import sys, base64, asyncio, os
from playwright.async_api import async_playwright
a,b=int(sys.argv[1]),int(sys.argv[2]); out='/mnt/scratchpad/frames3d'; os.makedirs(out,exist_ok=True)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/bin/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await br.new_page(viewport={'width':1920,'height':1080})
        await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_function('window.__ready===true',timeout=300000)
        for f in range(a,b):
            fn=f'{out}/f{f:05d}.jpg'
            if os.path.exists(fn) and os.path.getsize(fn)>1000: continue
            await pg.evaluate(f'renderAt({f/30})'); d=await pg.evaluate('grab(0.94)')
            open(fn+'.tmp','wb').write(base64.b64decode(d.split(',')[1])); os.replace(fn+'.tmp',fn)
        await br.close()
asyncio.run(main())
