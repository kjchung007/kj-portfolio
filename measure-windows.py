from PIL import Image
from pathlib import Path
from collections import deque
import json
frames=json.loads(Path('dist/plane-frames.js').read_text().split('=',1)[1].rstrip(';\n'))
im=Image.open('dist/assets/plane-sheet.png').convert('RGBA');allrows=[]
for row in frames[:2]:
    items=[]
    for f in row:
        w,h=f['w'],f['h'];pixels=list(im.crop((f['x'],f['y'],f['x']+w,f['y']+h)).getdata())
        a=bytearray(int(b>90 and b>r*1.4 and b>g*1.2 and alpha>200 and h*.4< i//w <h*.78) for i,(r,g,b,alpha) in enumerate(pixels));parts=[];q=deque()
        for i in range(w*h):
            if not a[i]:continue
            a[i]=0;q.append(i);n=0;left=w;top=h;right=bottom=0
            while q:
                j=q.popleft();x=j%w;y=j//w;n+=1;left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
                for k in (j-1 if x else -1,j+1 if x<w-1 else -1,j-w if y else -1,j+w if y<h-1 else -1):
                    if k>=0 and a[k]:a[k]=0;q.append(k)
            if n>20 and right-left>4 and bottom-top>4:parts.append([left,top,right-left+1,bottom-top+1])
        parts=sorted(parts,key=lambda a:a[0]);assert len(parts)>=5,(f,parts)
        items.append(parts)
    allrows.append(items)
Path('dist/plane-windows.js').write_text('const PLANE_WINDOWS='+json.dumps(allrows)+';\n')
print('Measured window openings:',allrows[0][0],allrows[1][0])
