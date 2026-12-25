#!/usr/bin/env python3
"""Build burned-in ASS subtitles from work/words.json (timing.py output).

Style (AEYDAM stickman short): 1-3 words at a time, bold white, thick black
outline, lower-third centre, current word highlighted yellow. This matches
the fast word-by-word caption style of curiosity stickman shorts.

Usage:
  python3 subtitles.py [work/words.json] [out/subtitles.ass]
Then finish.sh burns out/subtitles.ass into the MP4 automatically.
"""
import json, os, re, sys

MAX_WORDS = 3          # words per caption chunk
MAX_CHARS = 22         # keep chunks short so text stays big
HIGHLIGHT = r"{\c&H00FFFF&}"   # yellow (ASS BGR)
RESET = r"{\c&HFFFFFF&}"       # white

HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Aeydam,Anton,64,&H00FFFFFF,&H0000FFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,2,2,60,60,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def ts(sec):
    sec = max(0.0, sec)
    h = int(sec // 3600); m = int(sec % 3600 // 60); s = sec % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def chunks(words):
    """Group words into 1-3 word chunks, breaking at punctuation."""
    out, cur = [], []
    for w in words:
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        if (len(cur) >= MAX_WORDS or len(text) >= MAX_CHARS
                or re.search(r"[,.;:!?]$", w["w"])):
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else "work/words.json"
    dst = sys.argv[2] if len(sys.argv) > 2 else "out/subtitles.ass"
    words = json.load(open(src))
    if not words:
        print("no words in", src); sys.exit(1)
    lines = [HEADER]
    for chunk in chunks(words):
        for i, w in enumerate(chunk):
            start, end = w["s"], w["e"]
            if i + 1 < len(chunk):
                end = chunk[i + 1]["s"]
            parts = []
            for j, x in enumerate(chunk):
                t = x["w"].replace("{", "").replace("}", "")
                parts.append(HIGHLIGHT + t + RESET if j == i else t)
            lines.append(
                f"Dialogue: 0,{ts(start)},{ts(end)},Aeydam,,0,0,0,,"
                + " ".join(parts))
    os.makedirs(os.path.dirname(dst) or ".", exist_ok=True)
    open(dst, "w").write("\n".join(lines) + "\n")
    print(f"{dst}: {len(lines) - 1} caption events from {len(words)} words")


if __name__ == "__main__":
    main()
