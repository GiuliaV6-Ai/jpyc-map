# ここ！JPYCツカエルMAP

JPYCで支払えるお店や場所を、みんなで日本地図に登録するマップです。

- 地図：地理院タイル（国土地理院）。無料・APIキー不要。
- 住所検索：国土地理院の住所検索API・逆ジオコーダ。
- 投稿の共有：Firebase（Cloud Firestore）の無料プラン。

`config.js` が空のままでも動きます（その場合、投稿は見ている人のブラウザにだけ保存される「お試しモード」）。

## 1. GitHub Pages で公開する

1. リポジトリの **Settings → Pages** を開く
2. **Source** を「Deploy from a branch」、**Branch** を `main`、フォルダを `/ (root)` にして **Save**
3. 1〜2分後、`https://<ユーザー名>.github.io/<リポジトリ名>/` で公開されます

## 2. みんなで共有できるようにする（Firebase）

1. https://console.firebase.google.com で **プロジェクトを追加**（Googleアナリティクスはオフで可）
2. **構築 → Authentication → 始める → Sign-in method** で **匿名** を有効にする
3. **構築 → Firestore Database → データベースを作成**（本番環境モード、ロケーションは `asia-northeast1` 東京）
4. Firestore の **ルール** タブに、このリポジトリの `firestore.rules` の中身を貼り付けて **公開**
5. **プロジェクトの設定（歯車）→ マイアプリ → ウェブ（</>）** でアプリを登録し、表示された `firebaseConfig` の中身を `config.js` の `window.FIREBASE_CONFIG = { ... };` に貼り付けてコミット
6. **Authentication → 設定 → 承認済みドメイン** に `<ユーザー名>.github.io` を追加

Firebase の `apiKey` は公開しても問題ない値です（守りは `firestore.rules` が担います）。

## 3. 管理者（他人の投稿を編集・削除できる人）を設定する

1. 公開したサイトを開き、一覧の下に出る「あなたのID」をコピー
2. Firestore の **データ** タブで、コレクション `admins` を作り、ドキュメントIDに そのID を入れて保存（フィールドは何でも可。例：`role` = `owner`）

## 出典

- 地図：[地理院タイル](https://maps.gsi.go.jp/development/ichiran.html)（国土地理院）
- 住所検索：国土地理院 住所検索API／逆ジオコーダ
- 市区町村名：[jp-zipcode-lookup](https://github.com/kawanet/jp-zipcode-lookup)（日本郵便 郵便番号データより）

JPYCが使えるかどうかは、お支払い前に各店舗でご確認ください。
