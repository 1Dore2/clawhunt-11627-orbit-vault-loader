"""Generate the original reference storyboard. Requires Pillow; runtime demo does not."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
W, H = 1800, 1020
BG = (7, 11, 12)
PANEL = (18, 24, 25)
LINE = (50, 62, 61)
INK = (235, 241, 239)
MUTED = (139, 153, 149)
ACCENT = (201, 255, 106)
SOFT = (139, 230, 208)

def font(size, mono=False):
    candidates = [
        r"C:\Windows\Fonts\consola.ttf" if mono else r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\segoeui.ttf",
    ]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            pass
    return ImageFont.load_default()

img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img)

for x in range(0, W, 72):
    draw.line((x, 0, x, H), fill=(17, 23, 24), width=1)
for y in range(0, H, 72):
    draw.line((0, y, W, y), fill=(17, 23, 24), width=1)

draw.text((72, 54), "ORBIT VAULT / LOADING STORYBOARD", font=font(22, True), fill=ACCENT)
draw.text((72, 94), "三阶段加载体验：描边连接 → 脉冲传输 → 确认完成", font=font(44), fill=INK)
draw.text((72, 154), "参考分镜 · 原创自制 · 1x 总时长 5.2s", font=font(19), fill=MUTED)

stages = [
    ("01", "描边连接", "ESTABLISH", "从准星与分段外环开始，\n建立连接方向感。", 0.18),
    ("02", "脉冲传输", "PROGRESS", "轨道轻微旋转，中心呼吸，\n进度与状态同步前进。", 0.66),
    ("03", "确认完成", "RESOLVE", "轨道停稳，图标退场，\n勾号与完成文案接管。", 1.0),
]

for i, (num, title, english, note, progress) in enumerate(stages):
    x = 72 + i * 565
    y = 220
    w, h = 520, 700
    draw.rounded_rectangle((x, y, x + w, y + h), radius=24, fill=PANEL, outline=LINE, width=2)
    draw.text((x + 34, y + 30), f"TRANSFER SESSION / {num}", font=font(15, True), fill=ACCENT)
    draw.text((x + 34, y + 60), title, font=font(31), fill=INK)
    draw.text((x + 34, y + 105), english, font=font(14, True), fill=MUTED)

    cx, cy = x + w // 2, y + 330
    for radius, color, width in [(178, LINE, 2), (122, LINE, 1), (72, LINE, 2)]:
        draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius), outline=color, width=width)

    box = (cx-178, cy-178, cx+178, cy+178)
    if progress < 0.8:
        end = 270 + int(progress * 360)
        draw.arc(box, 270, end, fill=SOFT, width=6)
    else:
        draw.arc(box, 0, 360, fill=ACCENT, width=6)

    for dx, dy, rr, color in [(0, -155, 6, ACCENT), (-120, -118, 4, SOFT), (96, 128, 3, INK)]:
        draw.ellipse((cx+dx-rr, cy+dy-rr, cx+dx+rr, cy+dy+rr), fill=color)

    if progress >= 1:
        draw.line(
            [(cx - 45, cy), (cx - 15, cy + 31), (cx + 54, cy - 44)],
            fill=ACCENT,
            width=13,
            joint="curve",
        )
    else:
        draw.rounded_rectangle((cx-64, cy-42, cx+64, cy+46), radius=17, outline=INK, width=5)
        draw.line([(cx, cy-19), (cx, cy+30)], fill=INK, width=5)
        draw.line([(cx-20, cy+4), (cx, cy-18), (cx+20, cy+4)], fill=INK, width=5)
        if progress > 0.3:
            for pulse_r in (95, 126):
                draw.ellipse((cx-pulse_r, cy-pulse_r, cx+pulse_r, cy+pulse_r), outline=SOFT, width=2)

    draw.text((x + 34, y + 555), note, font=font(19), fill=MUTED, spacing=12)
    bar_x, bar_y = x + 34, y + 642
    draw.rounded_rectangle((bar_x, bar_y, x + w - 34, bar_y + 7), radius=4, fill=(37, 46, 46))
    fill_w = int((w - 68) * {"drawing": .18, "transfer": .66, "success": 1.0}[["drawing", "transfer", "success"][i]])
    draw.rounded_rectangle((bar_x, bar_y, bar_x + fill_w, bar_y + 7), radius=4, fill=ACCENT)

    if i < 2:
        ax = x + w + 21
        draw.line((ax - 12, y + 330, ax + 12, y + 330), fill=ACCENT, width=2)
        draw.polygon([(ax + 12, y + 330), (ax + 4, y + 323), (ax + 4, y + 337)], fill=ACCENT)

draw.text((72, 956), "VISUAL DIRECTION: editorial serif / technical mono / lime signal / restrained mint orbit", font=font(16, True), fill=MUTED)
draw.text((1512, 956), "11627 · 01", font=font(16, True), fill=MUTED)
img.save(ROOT / "reference-storyboard.png", optimize=True)
