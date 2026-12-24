"""Run from repository root. Requires Playwright for Node and Chromium."""
import sys, subprocess, tempfile, functools, json, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

root = Path(__file__).resolve().parent
base = Path(tempfile.mkdtemp(prefix='doctor-'))
print('Evidence:', base, flush=True)
server = ThreadingHTTPServer(('127.0.0.1',0), functools.partial(SimpleHTTPRequestHandler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    for case in ('baseline','fixed','wide'):
        plan = json.loads((root/'phone.json').read_text())
        if case == 'wide':
            plan['viewport']['width'] = 1024
            for step in plan['steps']:
                if 'x' in step:
                    step['x'] = 512
        cfg = base/(case+'.json')
        cfg.write_text(json.dumps(plan))
        target = f'http://127.0.0.1:{server.server_port}/index.html'
        output = base/case
        result = subprocess.run(['node','skills/game-doctor/scripts/probe.cjs',
            target+('?fixed' if case=='fixed' else ''),str(cfg),str(output)])
        report = json.loads((output/'report.json').read_text())
        checks = [r['pass'] for r in report['steps'] if 'pass' in r]
        print(case, checks)
        if checks != [case!='baseline', True] or report['errors'] or result.returncode != int(case=='baseline'):
            sys.exit('Unexpected result, see report.json')
finally:
    server.shutdown()
    server.server_close()
