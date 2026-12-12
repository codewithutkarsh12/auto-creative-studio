"""Optional browser run. Uses the local WebKitGTK fixture helper and an existing display."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
from webkit_local import LocalView

source = Path(__file__).resolve().parent
with TemporaryDirectory(prefix='avatar-exports-') as root:
    dist = Path(root, 'dist')
    dist.mkdir()
    subprocess.run(['node', str(source / 'exports-host.cjs'), '--webkit-fixtures', str(dist)], check=True)
    with LocalView(root, 1024, 790) as page:
        print('WebKitGTK', page.version)
        for material in ('flat','glass','fluffy'):
            before = len(page.requests)
            page.goto('dist/'+material+'.html')
            page.until(lambda: page.js("!!document.querySelector('#avatar canvas, #avatar [data-avatar-scene]')"))
            def painted():
                return page.js("""
                  (() => {
                    const c = document.querySelector('#avatar canvas');
                    if (!c) return !!document.querySelector('#avatar [data-avatar-scene]');
                    const pixels = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
                    return pixels.some((v,i)=>i%4===3 && v>0);
                  })()
                """)
            page.until(painted)
            assert page.js("document.querySelector('button').textContent") == 'Turn motion off'
            assert page.js("getComputedStyle(document.getElementById('poster')).display") == 'none'
            page.js("document.querySelector('button').click();true")
            page.until(lambda: page.js("document.querySelector('button').textContent") == 'Turn motion on')
            if material=='flat':
                page.until(lambda: page.js("!!document.querySelector('#avatar > svg')"))
            page.js("document.querySelector('button').click();true")
            page.until(painted)
            assert page.requests[before:] == ['/dist/'+material+'.html']
            print('Standalone HTML', material, 'requested · painted · motion off and on · single-file')
        page.goto('dist/host.html')
        page.until(lambda: page.js("document.querySelectorAll('canvas,[data-avatar-scene]').length") == 3)
        page.until(lambda: page.js("Array.from(document.querySelectorAll('canvas')).every(c=>c.width && c.height)"))
        assert page.js("document.querySelector('#label').textContent") == 'Idle'
        assert page.js("document.querySelector('#label').getAttribute('role')") == 'status'
        assert page.js("document.querySelector('#react [role=img]').getAttribute('aria-label')") == 'Controller'
        for action, label in [('start','Working'),('end','Blocked')]:
            page.js("document.getElementById('"+action+"').click();true")
            page.until(lambda: page.js("document.querySelector('#label').textContent") == label)
            page.wait(.15)
        page.js("document.getElementById('close').click();true")
        page.until(lambda: page.js("document.querySelectorAll('canvas,[data-avatar-scene]').length") == 0)
        assert not any(status >= 400 for _,status in page.status)
        print('React, JS and agent modules mounted · React image label · Idle → Working → Blocked · all three removed')
        print('PASS · no assertion failures. Material choice does not prove hardware rendering.')
