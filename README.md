# 学生コミュニティCONNECT

Node.js 24。外部パッケージ不要。npm run dev で http://127.0.0.1:4173 を起動。変更後は再起動。
npm test で内部リンクと問い合わせ先を確認。npm run build で dist にHTMLを出力。Vercelでは cleanUrls を使用。

原稿は build.js、掲載時の案件情報は src/data/projects.js、参加先と連絡先は src/data/site.js で管理する。
HTMLに直接展開するため、管理者が確認した静的な原稿のみ使用する。募集状況は公開前に確認する。
メールは利用者のメールアプリから送信する。サイトに送信機能はない。
