# Contact sheet of one problem's screenshots: python tests/sheet.py <problem>
import glob, sys
from PIL import Image
i = sys.argv[1]
def grid(kind, w, cols):
    ims = [Image.open(f).convert('RGB') for f in sorted(glob.glob(f'shots/{i}-{kind}-*.png'))]
    ims = [x.resize((w, int(x.height * w / x.width))) for x in ims]
    if not ims: return Image.new('RGB', (1, 1))
    s = Image.new('RGB', (cols * w, -(-len(ims) // cols) * ims[0].height), 'white')
    for n, x in enumerate(ims): s.paste(x, (n % cols * w, n // cols * x.height))
    return s
grid('desktop', 640, 4).save(f'shots/sheet-{i}-d.png'); grid('mobile', 270, 9).save(f'shots/sheet-{i}-m.png')
