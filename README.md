# DualSub 紹介ページ

GitHub Pages 向けの静的ランディングページです。ビルド工程・外部フォントはありません。外部スクリプトは Google Analytics（G-CR8FSYTVY6）のタグのみです。

## 構成
- `index.html`：日本語の紹介ページ
- `en/index.html`：英語の紹介ページ（日本語版と相互に hreflang でリンク）
- `assets/dualsub-landing/styles.css`：専用スタイル（2026年12月のリニューアル版。暗いスクリーニングルームを基調に、見出しを白・黄の2段字幕として組むデザイン）
- `assets/dualsub-landing/site.js`：ページの動き（スクロールでの出現、ヒーロー画面の傾きの解除、見出しの塗り、ヘッダー、カードのスポットライト）。`<head>` で同期読み込みし、`prefers-reduced-motion` ではすべて最終状態で止める
- `assets/dualsub-landing/og-image.png`・`og-image-en.png`：SNS共有用のリンクカード画像（1200×630、既存デモ素材から作成）
- `assets/dualsub-landing/favicon-32.png`・`apple-touch-icon.png`：アイコンから縮小・拡大したファビコン
- `assets/dualsub-landing/hero-scenes.webm`・`hero-scenes-poster.jpg`：ヒーローの動画（拡張機能の Welcome ページと同じ 3 シーン、960×540、24fps）とポスター画像
- `assets/dualsub-landing/hero-video.js`：ヒーロー動画に字幕デモを同期させる自前スクリプト（台詞の切り替えは Welcome と同じ 0 / 46 / 82 / 164 / 217 フレーム）。CSP は `script-src 'self'`・`media-src 'self'` のみ許可
- `assets/dualsub-landing/settings-screen.png`：使い方セクションの設定ポップアップ画面（拡張機能 1.0.18 のポップアップをモックデータで描画したキャプチャ、日本語メニュー・Pro 表示、1580×1240）
- `assets/dualsub-landing/*.png`（上記以外）：DualSubオリジナルのアイコンとストア掲載用デモ素材（配信作品の映像・実再生キャプチャではありません）

## 公開前に確認
- canonical・hreflang・og:url・og:image は `https://studio344.github.io/dualsub-site/` を前提にしています。独自ドメインなど別のURLで配信している場合は書き換えてください。
- デスクトップ・タブレット・スマートフォン幅での実ブラウザー表示を確認してください。現在は構造チェックのみ完了しており、実画面検証は未完了です。
- Chrome・Edge・Pro・プライバシーポリシーへのリンクと最新の料金・対応条件を再確認してください。
- GitHub Pages の設定・公開は、このファイルの存在だけでは完了しません。公開後は配信URLとファイル内容を確認してください。

© Studio344. 作品の映像・実字幕・第三者の画像は含みません。背景と字幕例はオリジナルの表示イメージです。デモ画像は既存素材のピクセルを維持し、字幕デモは中央の表示部分のみCSSで切り出しています。
