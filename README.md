# 實威國際 產品導覽

Formlabs 3D 列印與 SCANOLOGY 3D 掃描產品導覽網頁版。

- `index.html`：主頁（文字與版面）
- `assets/`：圖片與影片（animated WebP），切到該頁時才載入

開啟 GitHub Pages：Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main` / `(root)`。

## Form 4 系列產品導覽（單一檔案版）

- `form4.html`：Form 4／Form 4L 產品導覽，圖片影片都內嵌在檔案裡，可離線開啟
- `form4-guide.zip`：同一份檔案的壓縮檔，方便用 LINE 或 Email 傳給同事

## 產品資料下載頁（依產品分類）

- `downloads/index.html`：公開下載頁，網址 https://coffee-who.github.io/product-guide/downloads/
- `downloads/form4/`：Form 4 系列的產品網頁（html、zip）與介紹影片（橫版、直版），不含聯絡人與價格
- `downloads/form4/custom.html`、`custom.js`：自選內容頁，勾選主題後產生新的單一 HTML 或 zip。直接讀 `Formlabs-Form4-guide.html`，不用另外更新內容；導覽檔的程式結構改寫時要重新測試
- `downloads/scan/`：3D 掃描解決方案導覽（SCANOLOGY、Artec 3D、Geomagic Control X／Design X）的單檔網頁（html、zip）
- `downloads/form4/motion/`：Form 4 系列動態產品頁（已移除聯絡人與分機）
- `downloads/fusex1/`：Fuse X1 導入指南（公開版，不含鋪粉機構的內部剖視圖）
- `downloads/scan/compare/`：NimbleTrack-C Gen2 vs KSCAN-X 規格比較（網頁與 PDF）
- `downloads/tools/`：3D 列印 vs 射出開模 損益試算（示範數字）
- 新增產品：檔案放進 `downloads/<產品代號>/`，在 `downloads/index.html` 對應分類（SOLIDWORKS、Formlabs、SCANOLOGY）的 `items` 加一筆，`dir` 寫資料夾名稱
- 分享頁：每個分類一頁 `p/solidworks/`、`p/formlabs/`、`p/scanology/`（總頁的複製按鈕給這個），另有單一產品頁 `p/<代號>/`；只顯示該分類或產品，沒有連回總頁。每筆 `items` 的 `s` 就是代號；改完 `downloads/index.html` 要執行 `node tools/build-share.js` 重新產生
- 更新檔案時沿用原檔名，分享出去的網址就不會變
