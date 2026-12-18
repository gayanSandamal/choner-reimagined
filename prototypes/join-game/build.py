import base64,json,sys,os
D=os.path.dirname(os.path.abspath(__file__))
shell=open(os.path.join(D,'shell.html'),encoding='utf-8').read()
audio='data:audio/mpeg;base64,'+base64.b64encode(open(os.path.join(D,'..','..','web','first-200','choner-welcome.mp3'),'rb').read()).decode()
def build(folder,cfg):
    js=open(os.path.join(D,folder,'game.js'),encoding='utf-8').read().replace('__LEVELS__',open(os.path.join(D,folder,'levels.json')).read())
    s=shell
    for k,v in cfg.items():
        if k!='HEAD': s=s.replace('%'+k+'%',v)
    s=s.replace('%JS%',js).replace('__AUDIO__',audio)
    ep=os.path.join(D,folder,'earth-2048.jpg')
    if '__EARTH__' in s and os.path.exists(ep): s=s.replace('__EARTH__','data:image/jpeg;base64,'+base64.b64encode(open(ep,'rb').read()).decode())
    if cfg.get('HEAD'): s=s.replace('</head>',cfg['HEAD']+'\n</head>',1)
    assert '%' not in ''.join(x for x in [s[:200]]), 'unreplaced'
    open(os.path.join(D,folder,'index.html'),'w',encoding='utf-8').write(s)
    print(folder,len(s))
build('sunrise',dict(TITLE='Sunrise',SEARCH="A tilt puzzle prototype for a waitlist page. At dawn over a city skyline, the player aims the first ray of sunlight by tilting the phone or pointing, bouncing it off mirrored panels into a sleeping partner's window across three levels. Winning plays a pronunciation clip and unlocks an apply button and a friend challenge.",
  H1="It's 5:59am. Wake them up.",SUB='Tilt your phone to aim the first sunlight into their window. Wake 3 people to earn your spot.',ARIA='A dawn skyline with a beam of sunlight to aim',
  OVP="Hold your phone the way you're holding it now, then tilt left and right.",FOOT='<span>Level <b id="ln">1</b> of 3 · <span id="tip"></span></span>',WON='Good morning. They\'re up.',CSS=''))
build('slide',dict(TITLE='Slide Together',SEARCH="A tilt puzzle prototype for a waitlist page. Picture tiles on a five by five board all slide at once in whichever direction the phone is tilted, swiped or arrowed, and the player rebuilds a picture of two people meeting in as few moves as possible across three levels. Winning plays a pronunciation clip and unlocks an apply button and a friend challenge.",
  H1='Put them back together.',SUB='Tilt your phone to slide every tile at once. Rebuild the picture in as few tilts as you can. Fix 3 to earn your spot.',ARIA='A sliding tile board with picture pieces',
  OVP="Hold your phone the way you're holding it now. Flick it to slide, then hold it flat again.",FOOT='<span>Picture <b id="ln">1</b> of 3 · Moves <b id="mv">0</b> · Best <b id="par">2</b></span><button class="link" id="reset" type="button">Restart picture</button>',WON='Back together.',CSS=''))

build('maze',dict(TITLE='Night Run',SEARCH="A 3D maze prototype for a waitlist page. At night in a dark city maze, the player tilts the phone, moves the mouse or drags to roll a glowing orange ball to a partner whose light shines through the streets, dodging moving excuse blocks across three mazes. Winning shows the route as a picture, plays a pronunciation clip and unlocks an apply button and a friend challenge.",
  H1="Find them.",SUB="Your partner is waiting somewhere in the maze. Tilt your phone to run to their light. Watch out for excuses.",ARIA='A dark 3D city maze',
  OVP="Hold your phone the way you're holding it now, then tilt to run.",FOOT='<span>Run <b id="ln">1</b> of 3 &middot; today\'s maze is the same for everyone</span>',WON='You found them.',CSS='',
  HEAD='<script>window.NO2D=1</script><script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'))
build('space',dict(TITLE='Warp Home',SEARCH="A 3D space flight prototype for a waitlist page. The player touches to jump to warp speed, then steers a small orange and white ship by tilting the phone, moving the mouse or dragging, dodging asteroids, a nebula and alien saucers across three 15 second stages while collecting orange orbs, and finally arrives at Earth. Winning plays a pronunciation clip and unlocks an apply button and a friend challenge.",
  H1="Someone's waiting on Earth.",SUB="Fly home through 3 stages of space. Dodge everything and grab the orange orbs.",ARIA='A 3D view of space from behind a small spaceship',
  OVP="Hold your phone the way you're holding it now. Tilt to steer.",FOOT='<span>Stage <b id="ln">1</b> of 3 &middot; Shields <b id="sh">&#9679;&#9679;&#9679;</b></span><span><b id="pt">0</b> pts</span>',WON='You made it home.',
  CSS='#s-won.on{animation:fin .7s ease}@keyframes fin{from{opacity:0;transform:translateY(8px)}}#box{background:#02050B}.overlay{background:rgba(2,5,11,.38)!important;backdrop-filter:none!important}.overlay p{color:#D5DEE6!important}#flash{position:absolute;inset:0;pointer-events:none;opacity:0;background:#fff}',
  HEAD='<script>window.NO2D=1</script><script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'))

# single-file prototypes: only the voice clip (and Pair Up's levels) to fill in
for f in ['meet3','pairup','roll','hidden','getup']:
    s=open(os.path.join(D,f,'src.html'),encoding='utf-8').read().replace('__AUDIO__',audio)
    if '__LEVELS__' in s: s=s.replace('__LEVELS__',open(os.path.join(D,f,'levels.json')).read())
    open(os.path.join(D,f,'index.html'),'w',encoding='utf-8').write(s);print(f,len(s))
# the reflex game: shared styles and ending screens from Get Up & Go
s=open(os.path.join(D,'reflex','game.html'),encoding='utf-8').read()
s=s.replace('%CSS%',open(os.path.join(D,'reflex','base.css'),encoding='utf-8').read()).replace('%SCREENS%',open(os.path.join(D,'reflex','screens.html'),encoding='utf-8').read())
open(os.path.join(D,'reflex','index.html'),'w',encoding='utf-8').write(s.replace('__AUDIO__',audio).replace('__LIVE__','false'));print('reflex',len(s))
# the live copy: saves scores, hands Reserve my spot to the join form, and loads the voice clip beside it
live=os.path.join(D,'..','..','web','first-200','game.html')
open(live,'w',encoding='utf-8').write(s.replace('__AUDIO__','choner-welcome.mp3').replace('__LIVE__','true'));print('web/first-200/game.html',len(s))
