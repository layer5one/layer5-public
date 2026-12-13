"""Loopback preview. Aiohttp supports movie seeking. Plain Python also works for playback."""
from pathlib import Path

root = Path(__file__).resolve().parent / 'site'
host, port = '127.0.0.1', 8376

if __name__ == '__main__':
    try:
        from aiohttp import web
    except ImportError:
        from functools import partial
        from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
        print(f'Open http://{host}:{port}/')
        ThreadingHTTPServer((host, port), partial(SimpleHTTPRequestHandler, directory=root)).serve_forever()
    else:
        async def entry(request):
            return web.FileResponse(root / 'index.html')

        app = web.Application()
        app.router.add_get('/', entry)
        app.router.add_static('/', root)
        web.run_app(app, host=host, port=port)
