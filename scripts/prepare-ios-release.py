#!/usr/bin/env python3
"""Stage only BLOOM 30.68 runtime assets; leave development archive intact."""
from pathlib import Path
import shutil, re, subprocess, argparse
parser=argparse.ArgumentParser()
parser.add_argument('--production',action='store_true',help='Reject test-only functionality before store packaging')
args=parser.parse_args()
root=Path(__file__).resolve().parent.parent
src=root/'www'
dst=root/'www-release'
game=(src/'bloom-alpha30-68-game.html').read_text()
wrapper=(src/'bloom-alpha30-68.html').read_text().replace('Anılar birleştiriliyor...','Oyun hazırlanıyor...')

if args.production:
    blockers=[]
    if 'Temporary QA shortcut' in game: blockers.append('QA auto-solve shortcut')
    if re.search(r'BLOOM_TEST_UNLIMITED_REWARDS\s*=\s*true',game): blockers.append('Unlimited test rewards')
    if 'Test reklamını izle' in game: blockers.append('Simulated advertisement UI')
    if blockers: raise SystemExit('Production blocked: '+', '.join(blockers))
files=["ice-victory-logo.PNG","logo_hd.webp","photo_stack.webp","play.webp","album.webp","bloom-bg262.webp","bloom-portrait262.webp","bloom-game270.webp","floral_blank.webp","back.webp","close.webp","floral.webp","locked.webp","music.webp","sound.webp","vibration.webp","on.webp","off.webp","plain_blank.webp","cover.webp","trophy.webp","next.webp","bloom-sophia226.webp","bloom-victory-sophia.webp","bloom-header-sophia.webp","bloom-game-frame.webp","ice-bg.webp","ice-header.webp","ice-settings.webp","ice-star.webp","ice-hint.webp","ice-deck.webp","ice-banner.webp","ice-victory-card.webp","ice-completed.webp","ice-stat.webp","ice-victory.webp","ice-time.webp","ice-moves.webp","loading-bg.webp","loading-bar-empty.webp","loading-bar-fill.webp","loading-logo.webp","loading-sophia.webp"]
files += [f'assets/bloom10/bloom_{i:03}.webp' for i in range(1,2035)]
files += [f'sophia_{i:02}.webp' for i in range(1,115)]
files += [x+'.mp3' for x in ['Blooming Puzzle','Whimsical Puzzle Time','Whimsical Puzzle Time_2','Whimsical Puzzle Time_3','Whimsical Puzzle Time_4','Whimsical Puzzle Time_5']]
files += ["level-label.PNG"] + [f"level-{i}.PNG" for i in range(10)]
missing=[x for x in files if not (src/x).is_file()]
if missing: raise SystemExit('Missing runtime assets: '+', '.join(missing))
for html in (game,wrapper):
    for js in re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',html,re.S|re.I):
        subprocess.run(['node','--check','-'],input=js,text=True,check=True)
pixi=root/'node_modules'/'pixi.js'
for name in ('dist/pixi.min.js','LICENSE'):
    if not (pixi/name).is_file(): raise SystemExit('Missing PixiJS dependency: '+name+'; run npm install')
if dst.exists(): shutil.rmtree(dst)
dst.mkdir()
for x in files:
    p=dst/x
    p.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(src/x,p)
(dst/'vendor').mkdir()
shutil.copy2(pixi/'dist/pixi.min.js',dst/'vendor'/'pixi.min.js')
shutil.copy2(pixi/'LICENSE',dst/'vendor'/'pixi-LICENSE.txt')
(dst/'index.html').write_text(wrapper)
(dst/'bloom-alpha30-68-game.html').write_text(game)
subprocess.run(['node',str(root/'scripts/test-bloom-runtime.cjs'),str(dst/'bloom-alpha30-68-game.html')],check=True)
for path in dst.rglob('*'):
    if path.is_file() and path.stat().st_size==0: raise SystemExit('Empty runtime asset: '+str(path))
print('Release files:',sum(p.is_file() for p in dst.rglob('*')))
print('Release bytes:',sum(p.stat().st_size for p in dst.rglob('*') if p.is_file()))
