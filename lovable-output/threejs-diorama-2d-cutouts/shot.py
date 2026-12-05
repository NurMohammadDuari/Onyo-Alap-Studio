import sys, base64, asyncio
from playwright.async_api import async_playwright
async def main():
    ts=[float(x) for x in sys.argv[2:]]; out=sys.argv[1]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/bin/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1920,'height':1080})
        logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
        await pg.goto('http://localhost:8124/index.html')
        try: await pg.wait_for_function('window.__ready===true',timeout=120000)
        except Exception as e: print('\n'.join(logs)); raise
        for t in ts:
            await pg.evaluate(f'renderAt({t})'); d=await pg.evaluate('grab(0.92)')
            open(f'{out}_{t:06.2f}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        print('\n'.join(logs[-10:]))
        await b.close()
asyncio.run(main())
