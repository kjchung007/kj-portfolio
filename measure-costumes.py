"""Read sprite alpha components and emit frame coordinates; images are unchanged."""
from PIL import Image
from collections import deque
from pathlib import Path
import json
out={}
for name in ['secondary','stpm']:
    im=Image.open(f'dist/assets/penguin-{name}.png');w,h=im.size
    a=bytearray(v>200 for v in im.getchannel('A').getdata());parts=[];q=deque()
    for i in range(w*h):
        if not a[i]: continue
        a[i]=0;q.append(i);n=0;x0=w;y0=h;x1=y1=0
        while q:
            j=q.popleft();x=j%w;y=j//w;n+=1;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)
            for k in (j-1 if x else -1,j+1 if x<w-1 else -1,j-w if y else -1,j+w if y<h-1 else -1):
                if k>=0 and a[k]:a[k]=0;q.append(k)
        if n>3000:parts.append(dict(x=x0,y=y0,w=x1-x0+1,h=y1-y0+1))
    assert len(parts)==24,(name,len(parts))
    rows=[]
    for r in range(4):
        row=sorted([p for p in parts if int((p['y']+p['h']/2)/(h/4))==r],key=lambda p:p['x'])
        assert len(row)==6
        rows.append(row)
    out[name]=rows
Path('dist/costumes.js').write_text('const UNIFORM_FRAMES='+json.dumps(out)+';\n',encoding='utf-8')
print('Measured 24 isolated frames per uniform sheet.')
