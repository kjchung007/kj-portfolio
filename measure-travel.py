from pathlib import Path
from PIL import Image
import json
im=Image.open('dist/assets/travel-accessories.png');w,h=im.size;a=im.getchannel('A');rows=[]
for r in range(2):
    row=[]
    for c in range(4):
        x0=round(c*w/4);y0=round(r*h/2);x1=round((c+1)*w/4);y1=round((r+1)*h/2)
        box=a.crop((x0,y0,x1,y1)).point(lambda v:255 if v>200 else 0).getbbox();assert box
        l,t,right,b=box;row.append(dict(x=x0+l,y=y0+t,w=right-l,h=b-t))
    rows.append(row)
Path('dist/travel-frames.js').write_text('const TRAVEL_FRAMES='+json.dumps(rows)+';\n')
print('Measured passenger portraits and luggage frames.')
