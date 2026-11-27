# StudyQuest - 勉強クエスト

**▶ 今すぐ遊ぶ: https://u1corn-works.github.io/StudyQuest/**

勉強をゲーム化するRPG風学習PWA。4択クイズに答えてXP・コイン・宝箱を集め、レベルと称号を上げていく。
インストール不要でブラウザからそのまま遊べ、スマホでは「ホーム画面に追加」でアプリとしても使える（オフライン対応）。

- 英単語（基礎 / TOEIC / 上級）・情報系（基本情報 / CS基礎）の問題を収録
- XP・レベル・称号、連続日数（ストリーク）、デイリーミッション、実績、宝箱
- データは端末内（localStorage）に保存。サーバー不要

仕様は [SPEC.md](SPEC.md)、次期バージョンの企画は [GAME_DESIGN.md](GAME_DESIGN.md) を参照。

## 技術

React 18 / TypeScript / Vite / vite-plugin-pwa。`npm run deploy` でビルドして `gh-pages` ブランチに push し、GitHub Pages で公開する。

## ローカルで動かす

```powershell
npm install        # 初回のみ
npm run dev        # http://localhost:5173 で起動
```

PCと同じWi-Fiのスマホから試すときは `npm run host` を実行し、表示される `Network: http://192.168.x.x:5173` を開く。

## 問題の追加方法

`src/data/english.ts` / `src/data/it.ts` の配列に追記するだけ。
新しい科目は `src/data/subjects.ts` に登録する。

```ts
{ id: 'e1-21', q: '「example」の意味は？', choices: ['例', '結果', '原因', '理由'], answer: 0, expl: '...' }
```

`answer` は `choices` の正解index（表示時に自動シャッフルされるので、常に0番目に正解を書いてOK）。
