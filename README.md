# Derpy's portfolio

一個用紙模型立體書呈現的互動作品集：往下滑一次就翻一頁，桌子跟著職涯一路長大。

- 網址：https://derpyhsu.github.io
- 技術：three.js（CDN 載入）、[Papercraft](https://github.com/xikhar/papercraft) 紙模型工具組（MIT，見 `lib/LICENSE-papercraft.txt`）
- 純靜態網站，不需要 build，GitHub Pages 直接提供

## 本機預覽

```bash
python3 -m http.server 8000
# 打開 http://localhost:8000
```

## 檔案

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 介面：字卡、目錄、聯絡、實錄視窗、loading |
| `scene.js` | 10 幕場景、互動、小遊戲、文案 |
| `harness.js`、`lib/` | Papercraft 工具組（含小幅修改：像素比上限 `H.setPixelCap`） |
| `reels/` | 實錄影片（之後放 `<key>.mp4`，並在 `scene.js` 的 `REELS` 填上 `src`） |

## 效能

- 陰影只在有東西在動時重算，其餘時間每秒 10 次
- 依實際幀率自動調整解析度（最高 1.5x）
