"""Measure source rectangles only; the generated image remains unchanged."""
from PIL import Image
from collections import deque
from pathlib import Path
import json
im=Image.open('dist/assets/plane-sheet.png');w,h=im.size
out=[]
for row in range(3):
    items=[]
    for col in range(4):
        x0=round(col*w/4);x1=round((col+1)*w/4);y0=round(row*h/3);y1=round((row+1)*h/3)
        a=im.getchannel('A').crop((x0,y0,x1,y1));cw,ch=a.size
        mask=bytearray(v>200 for v in a.getdata());parts=[];q=deque()
        for i in range(cw*ch):
            if not mask[i]:continue
            mask[i]=0;q.append(i);n=0;left=cw;top=ch;right=bottom=0
            while q:
                j=q.popleft();x=j%cw;y=j//cw;n+=1;left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
                for k in (j-1 if x else -1,j+1 if x<cw-1 else -1,j-cw if y else -1,j+cw if y<ch-1 else -1):
                    if k>=0 and mask[k]:mask[k]=0;q.append(k)
            if n>100:parts.append((n,left,top,right,bottom))
        main=max(parts)
        # Include nearby disconnected landing gear and cloud lobes, excluding isolated noise.
        parts=[p for p in parts if p[0]>max(200,main[0]*.008)]
        left=min(p[1] for p in parts);top=min(p[2] for p in parts);right=max(p[3] for p in parts);bottom=max(p[4] for p in parts)
        items.append(dict(x=x0+left,y=y0+top,w=right-left+1,h=bottom-top+1))
    out.append(items)
Path('dist/plane-frames.js').write_text('const PLANE_FRAMES='+json.dumps(out)+';\n')
print('Measured 8 aircraft and 4 cloud source rectangles:',im.size)
