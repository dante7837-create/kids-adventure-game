# 英文數學冒險王國｜可部署版本

這是一個可直接部署到 **Vercel** 或 **Netlify** 的 React + Vite 兒童學習遊戲。

## 本機執行

```bash
npm install
npm run dev
```

## 建置

```bash
npm run build
```

## 部署到 Vercel

1. 把整個專案上傳到 GitHub
2. 到 Vercel 匯入這個 repository
3. Framework 選 Vite（通常會自動辨識）
4. 直接 Deploy

## 功能

- 英文看圖選字
- 發音拼字
- 句型練習
- 數學闖關
- 寶箱獎勵
- 魔王關卡
- 本地存檔
- 每日任務
- 連續天數
- 音效開關
- 手機 / 平板友善版面

## 注意

- 語音朗讀使用瀏覽器內建 SpeechSynthesis
- 音效使用 Web Audio API
- 本地存檔使用 localStorage
