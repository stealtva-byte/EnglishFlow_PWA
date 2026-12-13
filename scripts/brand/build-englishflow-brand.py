"""Generate the editable vectors for the approved EnglishFlow mark and outlined wordmark."""
from pathlib import Path
out=Path(__file__).resolve().parents[2]/'icons'/'brand'
out.mkdir(parents=True,exist_ok=True)
mark_paths='''
<path fill="url(#cap)" d="M426 300 733 162Q767 146 801 161L1110 286Q1128 293 1128 307q0 15-17 23l-32 15v75h-23v-74q0-24-20-35c-75-40-194-32-266-17-90 17-201 61-212 113l-131-59c-24-11-24-36-1-48Z"/>
<path fill="url(#dome)" d="M558 408c8-41 91-82 185-106 108-28 214-18 280 15q17 8 17 26v20l-71 33v92c0 24-19 35-45 44-56 17-113 6-182-30-63-32-112-48-184-49Z"/>
<path fill="url(#brim)" d="M558 408c8-41 91-82 185-106 108-28 214-18 280 15q17 8 17 26v20l-71 33c-50-35-109-43-172-34-86 12-169 50-209 91h-30Z"/>
<path fill="url(#tassel)" d="M1049 451q18-17 37 0c11 17 24 61 24 87 0 18-13 26-40 28-28 0-43-8-43-28 1-27 12-70 22-87Z"/>
<path fill="#fff" opacity=".12" d="M1064 453h10l10 103q-1 7-14 8l-14-2Z"/>
<circle cx="1068" cy="435" r="25" fill="url(#tassel)"/>
<path fill="url(#wave)" d="M371 615c19-73 77-126 153-136 76-10 146 27 214 55 102 43 191 49 263-24-34 74-114 111-199 101-64-5-126-40-189-57-81-23-164-5-242 63Z"/>
<path fill="url(#ripple)" d="M397 648c25-48 73-80 132-79 74 1 124 31 182 49 44 14 82 20 120 14-50 19-114 17-170 1-62-17-102-35-168-27-36 4-68 20-96 42Z"/>'''
# Wordmark is drawn as outlines, not dependent on a system font.
letters=[
'M159 710q0-24 25-24h89q10 0 10 10v13q0 10-10 10h-76v28h66q10 0 10 10v13q0 10-10 10h-66v33h76q10 0 10 10v14q0 10-10 10h-89q-25 0-25-24Z',
'M298 740q0-10 10-10h16q10 0 10 10v5q15-18 36-18c28 0 45 18 45 51v59q0 10-10 10h-16q-11 0-11-10v-53q0-26-21-26-22 0-22 27v52q0 10-10 10h-17q-10 0-10-10Z',
'M517 739q0-9 10-9h16q10 0 10 10v91c0 43-22 69-67 69-20 0-38-6-52-16q-4-3 0-9l10-15q4-6 10-2c10 7 20 11 31 11q32 0 32-35v-8c-10 12-24 19-38 19-31 0-54-24-54-57 0-35 22-61 54-61q23 0 38 18Zm-28 19c-17 0-28 12-28 29 0 16 11 27 28 27 16 0 28-12 28-28s-12-28-28-28Z',
'M568 682h26q10 0 10 10v145q0 10-10 10h-16q-10 0-10-10Z',
'M621 700a19.5 19.5 0 1 1 39 0 19.5 19.5 0 0 1-39 0Zm2 40q0-10 10-10h16q10 0 10 10v97q0 10-10 10h-16q-10 0-10-10Z',
'M672 761c0-22 19-34 45-34 18 0 33 4 46 12q6 4 2 9l-10 13q-4 5-10 1c-10-5-18-8-27-8q-12 0-12 8c0 6 8 8 24 12 23 6 41 13 41 35 0 25-20 41-53 41-18 0-34-5-46-13q-5-4-1-9l11-15q4-5 10 0 13 9 28 9 16 0 16-9c0-6-7-8-24-12-25-6-40-15-40-40Z',
'M781 692q0-10 10-10h16q10 0 10 10v53q14-18 36-18c28 0 44 19 44 51v59q0 10-10 10h-17q-10 0-10-10v-53q0-26-21-26-22 0-22 27v52q0 10-10 10h-16q-10 0-10-10Z',
'M916 709q0-23 23-23h75q10 0 10 10v13q0 10-10 10h-62v30h53q10 0 10 10v13q0 10-10 10h-53v55q0 10-10 10h-16q-10 0-10-10Z',
'M1033 692q0-10 10-10h16q10 0 10 10v145q0 10-10 10h-16q-10 0-10-10Z',
'M1079 789c0-35 27-62 63-62s63 27 63 62-27 61-63 61-63-26-63-61Zm63-31c-17 0-28 13-28 31s11 30 28 30 28-12 28-30-11-31-28-31Z',
'M1202 738q-3-8 7-8h22q8 0 11 8l14 60 22-61q3-7 11-7h14q7 0 10 7l19 61 23-61q3-7 12-7h22q9 0 5 8l-44 102q-3 7-11 7h-17q-8 0-11-7l-17-51-23 51q-3 7-11 7h-17q-8 0-11-7Z'
]
def gradients(dark):
    cap=('#D29AFF','#9758FF','#6131DB') if dark else ('#B94FFF','#7922E6','#3C0DB5')
    dome=('#9F63FF','#6126DB') if dark else ('#6411CF','#35069A')
    brim=('#A15BFF','#E2B9FF','#7132F0') if dark else ('#932CF8','#C985FF','#530DCB')
    wave=('#B77AFF','#8B49F5','#6A2CEA') if dark else ('#7414DC','#A842F7','#7114E6')
    ripple=('#B97EFF','#EDCAFF') if dark else ('#AD69EF','#E5BBFF')
    tassel=('#CA8CFF','#7C35ED') if dark else ('#9D43FF','#4A07D1')
    flow=('#D19FFF','#A96AFA') if dark else ('#7912DC','#6412D4')
    def lg(n,p,x):
        return f'<linearGradient id="{n}" x1="{p[0]}" y1="{p[1]}" x2="{p[2]}" y2="{p[3]}" gradientUnits="userSpaceOnUse">' + ''.join(f'<stop offset="{j/(len(x)-1):g}" stop-color="{v}"/>' for j,v in enumerate(x)) + '</linearGradient>'
    return '<defs>'+''.join([lg('cap',(560,185,968,450),cap),lg('dome',(850,538,903,331),dome),lg('brim',(566,403,1053,320),brim),lg('wave',(386,570,978,527),wave),lg('ripple',(410,616,808,645),ripple),lg('tassel',(1027,441,1103,524),tassel),lg('flow',(917,700,1400,850),flow)])+'</defs>'
def tag(box, body, title, wh=None):
    dim=f' width="{wh[0]}" height="{wh[1]}"' if wh else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"{dim} role="img" aria-label="{title}">{body}</svg>\n'
def word(dark):
    return '<g fill-rule="evenodd">' + ''.join(f'<path fill="{("#F6EEFF" if dark else "#29075D") if i<7 else "url(#flow)"}" d="{path}"/>' for i,path in enumerate(letters))+'</g>'
def save(name, value): (out/name).write_text(value)
for tone in ['light','dark']:
    d=tone=='dark'; g=gradients(d)
    save('mark-'+tone+'.svg',tag('356 142 786 526',g+mark_paths,'EnglishFlow'))
    horizontal=g+f'<g transform="translate(-56 -14) scale(.155)">{mark_paths}</g><g transform="translate(100 -100) scale(.19)">{word(d)}</g>'
    save('horizontal-'+tone+'.svg',tag('0 0 375 96',horizontal,'EnglishFlow'))
    save('vertical-'+tone+'.svg',tag('142 137 1264 778',g+mark_paths+word(d),'EnglishFlow'))
icon_bg='''<defs><linearGradient id="square" x2="1" y2="1"><stop stop-color="#371475"/><stop offset="1" stop-color="#190B39"/></linearGradient><radialGradient id="light"><stop stop-color="#652CCE" stop-opacity=".85"/><stop offset="1" stop-color="#652CCE" stop-opacity="0"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#square)"/><circle cx="385" cy="414" r="430" fill="url(#light)"/>'''
save('icon-master.svg',tag('0 0 1024 1024',gradients(True)+icon_bg+'<g transform="translate(-180 141) scale(.92)">'+mark_paths+'</g>','EnglishFlow app icon'))
# The full symbol is deliberately closer to center in the circular mask-safe zone.
save('icon-maskable.svg',tag('0 0 1024 1024',gradients(True)+icon_bg+'<g transform="translate(-229 124) scale(.986 .986) translate(215 116) scale(.72)">'+mark_paths+'</g>','EnglishFlow maskable icon'))
small='<rect x="1" y="1" width="62" height="62" rx="14" fill="#EEE5FF"/><path fill="#6C19D4" d="M7 25 31 13q1-1 3 0l23 10q3 2 0 4l-3 1v10h-3V28q-11-5-26 0-10 3-10 7L7 29q-3-2 0-4Z"/><path fill="#4B0BB0" d="M16 34q12-9 32-7v12q0 5-8 6-8 1-18-5l-6-1Z"/><path fill="#7430E5" d="M5 51q8-15 24-8l7 3q11 5 17-2-5 14-18 11-6-1-12-4Q12 46 5 54Z"/><path fill="#A666F0" d="M7 57q9-8 18-3 10 5 15 3-8 5-16 1-9-3-17 0Z"/><path fill="#7B28DA" d="M52 35q4 0 4 8 0 4-4 4t-4-4q0-8 4-8Z"/>'
save('favicon.svg',tag('0 0 64 64',small,'EnglishFlow favicon'))
