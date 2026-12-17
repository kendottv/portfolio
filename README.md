# kendottv/portfolio

砍豆個人作品集網站（互動滾動風格）。

## 本機預覽與建置

```bash
npm install
npm run build
npm run preview
```

`npm run preview` 預設在 http://localhost:4173/ 提供靜態輸出。

部署由砍豆自己做。本 repo 的 GitHub Pages workflow 僅支援手動觸發（workflow_dispatch）。

## 更新內容

所有作品內容來自 `content/projects.json`。只改這個檔案即可更新頁面文字。

- StarkLab、交易工具：依已知事實撰寫，勿加入無來源數字或功能。
- GCCCE 2027：摘要與公開連結若以「【待補」或「[TODO」開頭，頁面會以佔位樣式顯示。填入真實摘要後即正常顯示；公開連結若改為 https 網址，會自動變成可點的外部連結。狀態維持「投稿中」／「Submitted」，直到砍豆提供新狀態。不得出現投稿編號或「接受」「錄取」「Accepted」。
- 結尾段落不放聯絡方式。

執行 `npm run check:content` 可驗證 JSON 結構與 GCCCE 欄位。

## 手動啟用 GitHub Pages

1. 在 GitHub repo Settings → Pages 選擇 GitHub Actions。
2. 手動執行 workflow「Deploy to GitHub Pages」（僅 workflow_dispatch）。
3. 網站位址為 https://kendottv.github.io/portfolio/。

## 第三方程式庫授權

- three.js：MIT License
- Vite：MIT License（開發用）
