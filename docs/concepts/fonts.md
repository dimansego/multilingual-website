# Fonts for Lao and Khmer

Lao and Khmer need their own fonts and more line height than Latin text.

| Language | Font | Line height |
| --- | --- | --- |
| `vi`, `en`, `uk` | Inter | normal |
| `lo` | Noto Sans Lao Looped | 1.8 |
| `km` | Noto Sans Khmer | 1.8 |

`:lang()` rules in `css/style.css` pick the font from `<html lang>`. Inter has no Lao or Khmer glyphs, so without these rules the browser shows boxes ("tofu").

Neither language puts spaces between words. The CSS uses `overflow-wrap: anywhere` so long runs wrap instead of overflowing.

Check every change on Chrome desktop and Android.
