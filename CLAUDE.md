# Derpy's portfolio — 交接說明（給接手的 Claude）

這份是 Derpy 的個人作品網站：three.js + Papercraft 紙模型立體書，往下捲一次翻一章。
網址 https://derpyhsu.github.io ，純靜態，push 到 main 就由 GitHub Pages 上線。

## 以這個 repo 為準
- **唯一的正式版本是這個 repo 的 main。** 舊帳號那邊另有一份 Claude artifact 鏡像和專案資料夾副本，都已經落後，不要再以它們為準。
- 彈窗開著時滾輪、觸控滑動、方向鍵不換章，讓彈窗自己捲動。
- 有 1 2 3… 分頁的彈窗（影片 clips，例如 3D 角色流程、課到 Kado）：滾輪可以翻頁。游標在畫面或分頁列上時一定翻頁；在其他地方要等彈窗捲到底（或頂）才翻。一次手勢翻一頁，第一頁往上、最後一頁往下不攔截。
- 左邊字卡展開「看更多」後，只有展開的內文（`p.long`）有最大高度、超過就在內文裡捲動；游標或手指在可捲動的內文上時不換章（`inCardScroll`）。換章時內文捲回頂端。
- 本機預覽：`python3 -m http.server 8000`。測試時用 `?fps` 看幀率與解析度，`?debug` 會把 `H` 與 `pieces` 掛在 `window.__portfolio`。

## 雙語（中 / EN）
- 右上角 `#lang` 切換。語言依序取 `?lang=`、localStorage `lang`，都沒有就是中文（Derpy 要預設中文，不看瀏覽器語言），在 `index.html` 開頭算好放在 `window.__LANG`。
- `scene.js` 開頭 `EN`、`L(zh, en)`：**所有顯示文字都要用 `L('中文', 'English')` 包**，包括畫在紙上的字、canvas 螢幕、COPY、REELS、台詞。長段 HTML（`VSYNC_HTML`、`STOCK_HTML` 的說明、`TRAFFIC_HTML`、`CONTACT`）是 `EN ? `英文` : `中文`` 兩份，改內容兩邊都要改。
- 紙上的字只在載入時印一次，所以切換語言會重新載入頁面，網址帶 `#chN` 回到原本那章。
- `index.html` 的靜態字用 `data-i18n="English"`（與 `data-i18n-aria`）。
- 英文名字目前用「Derpy Hsu」，變色龍台詞裡的名字用「Kojima Hikaru」，等 Derpy 確認。英文較長，畫在紙上的字要留意會不會超出（痛點看板英文版字級較小、標籤較寬）。

## 結構
- `scene.js`：全部場景、互動、文案。重要常數：
  - `COPY`：9 章字卡（idx / title / stat / short / body / tip）。
  - `POSES`、`MOODOF`、`SCREEN`、`ME_SAYS`、`CHAM_COL`：每章鏡頭、光線、螢幕內容、桌上人物台詞、變色龍顏色，都是 9 筆，順序一致；`index.html` 的 `#dots` 也是 9 個。
  - `put(range, hinge, delay, info)`：把物件註冊到章節範圍。物件的範圍是用舊的 10 章編號寫的，`put` 內的 `FROM8` / `TO8` 會轉成現在的 9 章。舊編號的物件如果範圍跨過個人專案章（`PERSONAL` = 6），會自動跳過那一章（`skip`），只有家裡書桌那幾樣（桌子、我、椅子、主螢幕、檯燈、馬克杯、大盆栽、鍵盤）留下。
  - `putAt(from, to, ...)`：直接用現在的章節編號，不轉換。個人專案章和之後的新物件用這個；桌上的用 `onDeskAt`。
  - `REELS`：點開的影片 / GIF 彈窗，素材放 `reels/`。沒有素材也沒有連結的 reel，`reelOf` 會讓它點不開（刻意的，避免半成品）。
  - `REELS.perf`（`perfReport()`）：slot-page-perf 在一款範例 slot 上的實跑報告截圖（`reels/perf-sample.webp`，Derpy 給的，已是示意資料），跟 art-preflight 一樣用 `longshot` 長圖、彈窗捲動。舊的兩次實跑 CSS 分頁版已拿掉。
  - 第 2 章投影機：點了在新分頁開 Lighthouse 分享簡報（`LINKS.lighthouse`，本帳號的 Claude artifact，需設為公開）。claude.ai artifact 不能被 iframe 嵌入，所以用新分頁。
  - 第 5 章「CPU / GPU 資源排查」白板：點了在新分頁開 Cocos Spin 效能分析簡報（本帳號 artifact，需設為公開；原檔已由 Derpy 去識別化，函式名稱保留）。hover 仍顯示原本的 tip。
  - `REELS.art`（`artReport()`）：AI 章 slot-page-perf 左邊的 art-preflight 白板。點開是兩款老虎機的完整報告長圖（`reels/art-case1.webp` 輕量、`art-case2.webp` 重量級），CSS 分頁切換、往下滑看，彈窗用 `wide: true` 加寬到 1080px 讓字接近原尺寸。長圖是 Derpy 去識別化過的版本（無遊戲名、檔名隨機），白板上的數字取自案例 1。hover 顯示的是 `h`（工具的價值，一句話），彈窗副標是 `d`；其他 reel 沒有 `h` 就顯示 `d`。
  - AI 章鏡頭（`POSES[5]`）為了讓兩塊白板都入鏡拉遠過（dist 45）。手機直式畫面太窄，art-preflight 白板會在左側畫面外。
  - AI 章的節拍器（`metro`，`REELS.vsync`）：Derpy 在第三份工作改寫的 Cocos 2.4 幀率限速（每次 vsync 醒來、推估更新率、整除決定跑哪幾格）。擺錘是卡片上的 group，`H.onStep` 裡只在看得見時擺動。點開是 `VSYNC_HTML` 加 `vsyncDemo`：三排刷新刻度的慢動作示意，可切 60／120／144Hz。彈窗只講概念和虛擬碼，**不貼原始 patch**。手機上節拍器改放書桌左邊（桌機那個位置在手機畫面外）。
  - `REELS` 可以只有 `html`（不一定要影片或連結）；有 `mount(el)` 的會在彈窗打開時執行，回傳的函式在關閉時呼叫（停動畫）。
  - `REELS.model3d`：10 段，順序 Tripo → Blender ×2 → Cocos 3.3 ×6（particle ×3、因應角色調整 particle ×1（兩個角色同一頁一左一右：`pair` 左邊 `model3d-cocos-particle-tune.mp4` 冰藍色、右邊 `-tune2.mp4` 紅色；`pair` 也可以放影片）、地圖場景、自寫 shader 並調整 material ×1、調試不同 shader 搭配選出角色風格 ×1（`model3d-cocos-shader-compare.mp4`，三隻同角色套不同 shader 並排）；依據 ZombieFishing 專案的自寫 effect `pvz-standard`（對齊 Blender Material Preview）、`toon-lit`，各角色 material 再調參數）→ 3D 魚機遊戲。說明一律寫「階段：做了什麼」，同一階段用同一句（Derpy 要求統一命名）。素材都轉成 mp4（GIF 太大）。第 1 段左邊並排丟給 Tripo 的原圖（`model3d-tripo-beanie-still.webp`，clip 的 `pair` 欄位：同一步驟裡靜態圖放左、影片放右）。第 1 段 Tripo 原片 1080×1080、角色偏下，已裁成 800×720 只留角色（上方的「Created With Tripo Studio」字樣和 QR code 一起裁掉）。最後一段 `model3d-fish-game.mp4` 原片 3–6 秒有「永生寶可夢 · 水箭龜」橫幅，Derpy 選擇剪掉；片中其他怪物照原樣保留。
  - 影片類彈窗（非直式）用加寬的 1080px 彈窗，畫面高度 min(62vh, 640px)；直式（`tall`）維持 720px。影片以原尺寸置中、超過才等比縮小，播放區背景透明（不要黑框）：完整顯示、不裁切、不放大超過原尺寸（Derpy 不要被縮放的感覺）；`lift` 裁切放大不要再用。
  - 個人專案章的彈窗標題一律「名稱：一句話」：`課到 Kado：教練約課 APP`、`stock-backtest：股票策略回測`、`traffic-report：檢舉專用相機`（traffic-report 之後打算做成 App 上架，內文先不動）。海報上的「GitHub ↗」字樣已拿掉，個人專案章字卡底下的 GitHub 連結也拿掉了，stock-backtest 和課到 Kado 都不放 GitHub 連結。
  - `REELS.stock`（`STOCK_HTML`）：stock-backtest 模擬帳戶 v6 對加權指數的逐年報酬／最大回撤表（2020-01-02 現金起算到 2026-12-01，資料 2019 起，第一年當暖身；數字取自 stock-backtest repo 的 `results/重測_2020/README.md`），加上每晚 22:00 排程、Telegram 推播在做什麼。漲紅跌綠（台股慣例）。數字更新時從那份 README 抄。
  - `CONTACT`：聯絡彈窗。
  - 浮動名牌（`info.tag`、`.ptag`）：所有點了會開 reel、連結或聯絡卡的物件，加上效能章的「Cocos 原生載入排隊」白板，上方都一直浮著一個只寫名稱的深色小標籤，不用 hover。hover 說明出現時，同一塊的名牌先藏起來。新增可點的物件就加 `tag: L('名稱', 'Name')`。原本的紅色閃光（beacons）已依 Derpy 要求拿掉，名牌取代它當「可點」的提示，不要加回。
  - 能點開東西的物件 hover 一定要有說明：reel 用 `t` / `d`（或 `h`），連結和聯絡卡用 `info.tip = { t, d, cta }`。`cta` 是說明框底下的行動標籤（reel 預設「▶ 看實錄」、連結預設「開新分頁 ↗」）。
  - 螢幕右上角的紙變色龍是 Derpy 真的養的「小島輝」，每章換色，是彩蛋，**不要在文案裡另外介紹牠**。
- `index.html`：字卡、右側目錄、聯絡按鈕、彈窗、loading（DERPY 字卡）。
- `harness.js`、`lib/`：Papercraft 工具組，有少量標註過的修改（`H.setPixelCap`、PCSS 取樣數、MSAA samples）。

## 章節（9 章）
簡介 → 第一份工作 全端 → 第一份工作 Tech Lead → 第二份工作 Cocos 遊戲 → 第二份工作 效能 · 3D → 第三份工作 AI → 個人專案 → 接下來 → 聯絡。
idx 格式固定為「年份 · 第 N 份工作 · 職位」；個人專案章例外，idx 是「Side Projects · 個人專案」。公司之間**不要**加轉折章節。
- 個人專案章：家裡的書桌（雙螢幕：主螢幕是簡單的 FPS 射擊遊戲畫面（`screenMode` 'fps'，走廊、原創的綠色靶子史萊姆、準星、槍、HUD）、左邊副螢幕是 stock-backtest）。桌上左前方有一隻原創的綠色恐龍玩具（Derpy 原本要哥吉拉，因版權改成原創造型，不要畫成哥吉拉或任何既有角色），桌子右前方地上有啞鈴，stock-backtest、coach-booking 兩張海報從 AI 章搬來這裡。桌上的相機、書架、照片板、模型公仔櫃**只是場景道具**，Derpy 明確說文案不要寫興趣（不寫喜歡拍照、讀書、收模型），點了也不跳對話泡泡。之後的新個人專案都放這章，Derpy 會再補。
- 個人專案章的 traffic-report 白板（`REELS.traffic`，`TRAFFIC_HTML`）：私人 repo（derpyhsu/traffic-report），**不放 GitHub 連結**。彈窗內容刻意很短（Derpy 嫌細節太多）：一張簡單的 HTML 流程圖（影片 → 抽畫面 → OCR → 分兩支：投票定車牌 → 關鍵影格；路名比對 → Google Maps → 地址），三張實際跑出來的證據圖（`reels/traffic-1~3.webp`，取自 Derpy 電腦上 traffic-report/output 的 plate_01.jpg），加一行產出說明。不要再加回長篇流程說明或 report.json 摘錄。**所有車牌都打馬賽克**：紅框裡的車牌、角落放大圖與標籤，還有旁邊車輛的車牌和車身倒影。Derpy 嫌太重，調輕到「每塊約半個字寬」，再輕就讀得出來。要換圖時記得連背景車牌一起打。文案不要寫出車牌號碼，也不要寫 OCR 從招牌讀到的人名。手機上白板改放照片板的位置（照片板在手機上不出現）。

## 文案原則（Derpy 明確要求過的）
- 依履歷與 Derpy 補充的實際工作寫，**不要戲劇化**、不要編情節；標題就是那段時期的主要職責。
- **網站上不寫公司名稱**；錄影 / 截圖只能用假資料，不放公司正式產出。
- **不放會因裝置而失準的數字**（例如 fps、ms）。要證明效能，引導讀者 clone GitHub 專案自己測。例外：slot-page-perf 看板上的示意分數是 Derpy 要的（紅 54 / 綠 90 / 黃 71 這種好壞對比）。
- 第三份工作**不要寫成「轉職 AI」**：他是進公司後才開始把 AI 導入開發流程。
- 已拿掉的、不要加回：MCP「任務時間與 token 減少 20–30%」、Go「p99」、「一句話生出 slot」、遠端 / 兼職字樣、iPhone 側錄 / 機器人巡房 / E2E 的錄影彈窗、「先封盤」「每 30 秒巡一次房」等小話、卡片下方的操作提示。
- 不需要強調「愛玩遊戲」，也不加獨立的興趣頁。

## Derpy 補充的事實（比履歷準）
- 年資 8–9 年，在找**全職**。首頁標題「Cocos 遊戲前端 · 全端工程師」。
- Tech Lead：約 10+ 人（人員流動），角色接近架構師：技術決策、新專案架構設計、協助需求規劃拆解、新人訓練、和團隊一起訂規範。網站文案不要寫「成員隨專案進出」「角色接近架構師」（Derpy 覺得怪，已拿掉）。
- Go：約 3 年後端水準，熟 RESTful API 與服務開發，沒做過 Go 效能調校。
- 效能手法：Chrome DevTools 側錄，讀火焰圖與 CPU 峰值找阻塞；iPhone 上用 Safari Web Inspector 側錄，看影像記憶體與 JS allocation 在哪個階段飆高，找堆積、洩漏、占比。這些**不需要錄影**。
- 記憶體檢查流程：Agent + Chrome DevTools MCP，固定跑 50 轉、Free Game、開關下注紀錄後查殘留 / 堆積，再用 Safari 看圖像占幾 MB；最後收進 slot-page-perf。只寫「有這套做法」，不寫成團隊 SOP。
- AI 產生 slot：實際是下規格，例如「產生 4×4 的 Way Game Slot，Free Game 要 3×3」。
- MCP Server：把既有 workflow 中固定的步驟（例如 E2E 產出 spec）改用寫好的 TypeScript 工具執行，包成 MCP 給 Agent 用。
- Side projects：stock-backtest（為自己投資而寫）、coach-booking（為教練約課需求做的），照實寫，不用多解釋；放在個人專案章，第三份工作的字卡不再列它們的連結。
- 幀率限速（vsync 對齊）是第三份工作做的，Cocos 2.4。彈窗表格裡的「跑幾幀」是由螢幕 Hz 除出來的，不是實測數字，所以不違反「不放裝置數字」。

## 隱私
- 可公開：姓名、Email、GitHub、Telegram（@the_real_derpy，t.me 連結）、地點台中。
- 聯絡彈窗的 Telegram：連結 + QR code 都放。QR（`reels/tg-qr.svg`，自己產生的乾淨版，內容是 https://t.me/the_real_derpy，容錯等級 H，中間挖空放深色圓底 + 紙飛機的 Telegram 圖示，跟 Telegram 原版一樣；底下不加說明文字，Derpy 嫌「手機掃描…」那種字太 AI）只在桌機顯示，手機（≤640px 或 pointer: coarse）隱藏，因為同一支手機掃不到自己的螢幕。
- **電話已依 Derpy 要求從網站拿掉，不要加回。** 聯絡彈窗也拿掉了「工作以外」那段（stock-backtest / coach-booking 的 GitHub 連結）。
- **絕不公開住址。**

## 待辦
- ~~coach-booking 的截圖 / 錄影~~：已完成。素材取自 coach-booking repo 的 `docs/showcase`（假資料），放在 `reels/coach-*`；個人專案章 coach-booking 海報的 hover 與點開標題是「個人開發 APP：課到 Kado」（`REELS.coach`，直式畫面用 `tall: true`）。彈窗不放 GitHub 連結、說明不寫「畫面都是假資料」（Derpy 要求拿掉）。海報右上的「製作中」是對的：App 還沒上架，上架前不要拿掉。
- 舊的讀者回饋紀錄在舊帳號的專案資料夾，結論已反映在上面的文案原則裡。

## 效能注意
- 手機像素比上限 1、桌機 2；依實際幀率自動降解析度（手機最低 0.6、桌機 0.75）。
- 手機（`PHONE`，pointer: coarse）另用較輕的設定：陰影圖 1024、軟陰影取樣 4 / 8、景深 8 taps、關掉 contact AO / sharpen / chroma / edge line（AO 每個像素讀 15 次深度，最吃手機）、有東西在動時陰影最多 30 Hz 重算。桌機不變。線上實測舊版手機第一頁約 7 fps。
- `?full` 讓手機用桌機畫質、`?phone` 讓桌機用手機畫質，方便同一台裝置比較；`?fps` 會顯示倍率與目前是哪一套設定。
- 桌上螢幕在 night / off / bye 這幾個不動的畫面，只有游標閃的時候才重畫、重新上傳貼圖。
- 陰影只在有東西動時重算，其餘約 4 Hz。
- 新增會動的物件，記得在 `H.onStep` 裡用 `group.visible` 跳過看不見的，並控制重繪頻率（現在的 canvas 螢幕是 15–24 fps）。
