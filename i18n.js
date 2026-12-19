// 英語表示（訪日客向け）
// 画面の決まった文言だけを訳します。お店の名前・住所・メモ・チャットの本文など、
// みんなが書いた内容は translate="no" の中にあり、そのまま表示します。
(function(){
"use strict";
const PREF_EN=["Hokkaido","Aomori","Iwate","Miyagi","Akita","Yamagata","Fukushima","Ibaraki","Tochigi","Gunma","Saitama","Chiba","Tokyo","Kanagawa","Niigata","Toyama","Ishikawa","Fukui","Yamanashi","Nagano","Gifu","Shizuoka","Aichi","Mie","Shiga","Kyoto","Osaka","Hyogo","Nara","Wakayama","Tottori","Shimane","Okayama","Hiroshima","Yamaguchi","Tokushima","Kagawa","Ehime","Kochi","Fukuoka","Saga","Nagasaki","Kumamoto","Oita","Miyazaki","Kagoshima","Okinawa"];
const PREF_JA=["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const WD={"日":"Sun","月":"Mon","火":"Tue","水":"Wed","木":"Thu","金":"Fri","土":"Sat"};

const D={
// ヘッダー・地図
"ここ！":"HERE!","JPYCツカエルMAP":"JPYC Map","住所・地名で探す（例：渋谷区神南1-1）":"Search a place (e.g. Shibuya, Kyoto Station)","住所・地名で探す":"Search a place","探す":"Search",
"ログイン":"Log in","チャット":"Chat","日本地図":"Map of Japan","登録スポット一覧":"Spot list",
"地図":"Map","淡い地図":"Light map","航空写真":"Aerial photo","地理院タイル":"GSI Tiles","（写真）":" (photo)",
"ツカエル":"spots","JPYC ツカエル！":"JPYC OK!","営業中！":"OPEN!","移動販売":"Food truck","本日は終了":"Closed today","特典":"DEAL",
// 一覧
"か所":" spots","件":" items","JPYCで払える場所を、みんなで地図に。":"Places in Japan where you can pay with JPYC, mapped by the community.",
"一覧を開く":"Show list","地図を広く":"Show map","店名・住所で絞り込み":"Filter by name or address","都道府県":"Prefecture","全国":"All Japan",
"カテゴリ":"Category","すべてのカテゴリ":"All categories","全カテゴリ":"All categories","すべてのお店":"All shops","名前・住所":"Name / address","お店の名前・住所で絞り込む":"Filter by name or address","お店の種類":"Type",
"固定のお店も移動販売も":"Shops and food trucks","固定のお店だけ":"Shops only","移動販売：今営業中だけ":"Food trucks: open now","移動販売：すべて":"Food trucks: all",
"今営業中のお店":"Open now","★お気に入り":"★ Favorites","新着（2週間以内）":"New (last 2 weeks)","キャンペーン中":"Deals",
"近くのお店（現在地）":"Near me","近い順を解除":"Clear “near me”","現在地を確認中…":"Finding your location…","ホーム画面に追加":"Add to home screen","読み込み中…":"Loading…",
"条件に合う場所はありません":"No matching places","まだ看板がありません":"No spots yet","絞り込みを変えてみてください。":"Try changing the filters.",
"JPYCで払えるお店を知っていたら、最初の「ここ！」を立ててください。地図を拡大してタップしても始められます。":"Know a place that takes JPYC? Add the first spot. You can also zoom in and tap the map.",
"見るだけならログイン不要。看板を立てる・投票・チャットは「ログイン」から（X・ウォレット・Google）。":"No login needed to browse. Log in (X, wallet or Google) to add spots, vote or chat.",
" でログイン中。お支払い前にお店でもご確認ください。":" — logged in. Please confirm with the shop before paying.",
"お試しモード：投稿はこのブラウザにだけ保存されます。":"Trial mode: posts are saved only in this browser.","共有データを読み込めませんでした。":"Couldn't load the shared data.",
"デモ表示：架空のお店の見本です（実際の登録ではありません）。":"Demo: these are fictional sample shops.","共有に接続できなかったため、このブラウザにだけ保存しています。":"Couldn't connect, so posts are saved only in this browser.",
// カテゴリ・払い方
"飲食":"Food","カフェ・バー":"Café & bar","小売・ショップ":"Shopping","サービス":"Services","宿泊・観光":"Stay & sightseeing","オンライン":"Online","その他":"Other",
"店頭でQR・アドレス提示":"QR / address at the counter","請求書・送金":"Invoice / transfer","ECサイト決済":"Online checkout","Rejiレジ（金額入りQR）":"Reji POS (QR with amount)",
// 看板（ポップアップ）
"お気に入り":"Favorite","ここ！JPYCツカエル！":"HERE! JPYC accepted!","本日定休日":"Closed today","本日の営業は終了":"Closed for today",
"営業する時間":"Hours open","今ここで営業中":"Open here now","営業終了":"End","出店予定":"Schedule",
"掲示板":"Board","店主にメッセージ":"Message the owner","Googleマップ":"Google Maps","ここへ行く（経路）":"Get directions","お店のサイト":"Website","編集":"Edit","削除":"Delete","本当に削除":"Delete?",
"JPYCで払う（QR）":"Pay with JPYC (QR)","Xでシェア":"Share on X","リンクをコピー":"Copy link","通報":"Report","移動販売・いまは営業していません":"Food truck · not open now","移動販売・本日は終了":"Food truck · closed today",
// 写真・支払い・通報
"写真":"Photo","元の投稿を開く":"Open the original post","閉じる":"Close","で払う":" payment","アドレスをコピー":"Copy address","ウォレットで開く":"Open in wallet","QRを作成中…":"Creating QR…",
"QRを表示できませんでした。下のアドレスを使ってください。":"Couldn't show the QR. Please use the address below.","アドレスをコピーしました":"Address copied",
"閉店した・もう使えない":"Closed / no longer accepts JPYC","場所や情報がまちがっている":"Wrong location or info","いたずら・不適切な内容":"Spam or inappropriate","くわしく（任意）":"Details (optional)",
"通報は管理者だけが見られます。同じ看板への通報は1人1回です。":"Only the admin sees reports. One report per person per spot.","やめる":"Cancel","通報する":"Send report",
"通報しました。ありがとうございます":"Reported. Thank you","この看板はすでに通報済みです":"You already reported this spot","通報できませんでした":"Couldn't send the report",
// ログイン
"見るだけならログインは要りません。看板を立てる・投票・チャットに使います。どれも無料です。":"You don't need to log in to browse. Logging in lets you add spots, vote and chat. All free.",
"Xでログイン":"Log in with X","Xでログイン（休止中）":"Log in with X (paused)","Xログインは休止中です。Googleかウォレットでログインしてください（どちらも無料です）。":"X login is paused. Please log in with Google or a wallet (both free).","ウォレットでログイン（MetaMaskなど）":"Log in with a wallet (MetaMask etc.)","Googleでログイン":"Log in with Google",
"ウォレットが見つかりません。スマホでは ":"No wallet found. On a phone, ","MetaMaskアプリで開く":"open in the MetaMask app"," か、お使いのウォレットアプリ内のブラウザでこのページを開いてください。":" or open this page in your wallet app's browser.",
"ログインすると使えます":"Please log in to use this","Xログインの準備中です":"X login isn't ready yet","ログインできませんでした":"Couldn't log in","署名がキャンセルされました":"Signature cancelled",
"ウォレットでログインできませんでした":"Couldn't log in with the wallet","アドレスを確認できませんでした":"Couldn't verify the address","時間切れです。もう一度お試しください":"Timed out. Please try again","署名を確認できませんでした":"Couldn't verify the signature",
"Xでの許可がキャンセルされました":"X authorization was cancelled","ログインの有効期限が切れました。もう一度お試しください":"Login expired. Please try again","Xとの連携に失敗しました":"Couldn't connect with X",
"Xのアカウント情報を取得できませんでした":"Couldn't get your X account","ログイン処理でエラーが起きました":"Login error","ログアウトする？":"Log out?","ログアウトしました":"Logged out","ログイン中":"Logged in",
// チャット
"みんなの広場":"Lounge","メッセージ":"Messages","通報（管理者だけに見えます）":"Reports (admin only)","戻る":"Back",
"新しい書き込みをお知らせ：":"New post alerts: ","ブラウザ通知をオンにする":"Turn on browser notifications","通知をオンにする":"Turn on","お知らせは、このブラウザでブロックされています。使うときは、ブラウザの設定でこのサイトの通知を許可してください。":"Notifications are blocked in this browser. To use them, allow notifications for this site in your browser settings.","通知：オン":"Notifications: on","ブラウザ通知：オン":"Browser notifications: on","ブラウザ通知はブロック中（ブラウザの設定で許可）":"Notifications blocked (allow them in browser settings)",
"このページを開いている間、新しい書き込みを通知します":"You'll be notified of new posts while this page is open",
"表示名：":"Name: ","未設定":"Not set","ログインしていません":"Not logged in","変更":"Change","表示名（20文字まで）":"Display name (up to 20 characters)",
"私の店（自分が登録した看板から選べます）":"My shop (choose from spots you added)","選ばない":"None","保存":"Save","絵文字":"Emoji","絵文字を入れる":"Insert emoji",
"メッセージを入力":"Type a message","ログインすると書き込めます":"Log in to post","送信":"Send","Shift+Enterで改行":"Shift+Enter for a new line","改行はそのまま、送るときは「送信」":"Enter adds a new line; tap “Send” to post",
"入力欄を広げる":"Expand","元の大きさに戻す":"Shrink","リアクションを付ける":"Add a reaction","新着":"New","お相手":"Contact","読み込めませんでした。":"Couldn't load.",
"まだ書き込みがありません。JPYCを使えるお店どうし、気軽にあいさつしてみましょう。":"No posts yet. Say hello!","この店への最初の書き込みをどうぞ。使えた感想や情報など。":"Be the first to post about this shop — how paying went, tips and more.",
"最初のメッセージを送ってみましょう。":"Send the first message.","ログインすると、お店の人と1対1でやりとりできます。":"Log in to message shop owners one-on-one.",
"まだメッセージはありません。店主が登録した看板の「店主にメッセージ」から、お店の人と直接やりとりできます。":"No messages yet. Use “Message the owner” on spots registered by their owners to contact the shop directly.",
"よく使う":"Popular","お金・お店":"Money & shops","食べ物":"Food","あいさつ":"Greetings",
"リアクションできませんでした":"Couldn't add the reaction","表示名を決めてください":"Please set a display name","保存しました":"Saved","保存できませんでした":"Couldn't save",
"送信できませんでした（連続投稿は3秒あけてください）":"Couldn't send (wait 3 seconds between posts)","送信できませんでした":"Couldn't send",
"通報はありません。":"No reports.","看板を見る":"View spot","看板を削除":"Delete spot","通報を片付ける":"Dismiss","看板はもうありません":"The spot no longer exists",
// 登録フォーム
"白い看板をドラッグすると位置を微調整できます。":"Drag the white pin to adjust the position.","お店・場所の名前 *":"Shop / place name *","例：カフェ○○ 本店":"e.g. Café ○○","住所 *":"Address *",
"例：東京都渋谷区神南1-1-1":"e.g. 1-1-1 Jinnan, Shibuya-ku, Tokyo","地図へ":"Find","払い方":"How to pay","くわしい情報（任意）：営業時間・キャンペーン・写真":"More (optional): hours, deals, photo",
"開店":"Opens","閉店":"Closes","定休日":"Closed on","営業時間の補足":"Notes on hours","例：ラストオーダー19:30、祝日は不定休":"e.g. last order 19:30",
"キャンペーン（店主のみ）":"Deal (owner only)","例：JPYC払いで10%オフ":"e.g. 10% off with JPYC","キャンペーンの期限":"Deal ends","写真：XかInstagramの投稿URL":"Photo: X or Instagram post URL",
"移動販売（キッチンカー・屋台・イベント出店）":"Mobile (food truck, stall, event)","出店予定（任意）":"Schedule (optional)","メモ":"Notes","例：レジでQRを提示。500円から。":"e.g. Show the QR at the register. From ¥500.",
"お店のURL（https://〜）":"Website (https://…)","JPYCの受け取り（任意）":"Receive JPYC (optional)","看板を立てる":"Add spot","保存する":"Save","を編集":" — edit","JPYCツカエル！":"JPYC accepted!",
"看板に支払い用のQRコードが出ます。受け取れるチェーンにチェックを入れてください。":"A payment QR will show on your spot. Check the chains you accept.",
"名前と住所を入れてください":"Please enter a name and address","URLは https:// で始まるものにしてください":"The URL must start with https://","写真はXかInstagramの投稿URL（https://〜）を入れてください":"Photo must be an X or Instagram post URL (https://…)",
"キャンペーンの期限を入れてください":"Please set an end date for the deal","キャンペーンの期限は90日以内にしてください":"Deals can run up to 90 days","受け取れるチェーンを1つ以上選んでください":"Choose at least one chain",
"更新しました":"Updated","ここ！JPYCツカエル！ を立てました":"Spot added!","保存できませんでした。もう一度お試しください":"Couldn't save. Please try again","記録できませんでした":"Couldn't record",
"削除しました":"Deleted","削除できませんでした":"Couldn't delete","住所から場所を特定できませんでした。看板をドラッグして合わせてください。":"Couldn't find that address. Drag the pin to the right place.",
"看板を動かしたら「＋ お店を登録」で入力に戻れます":"After moving the pin, tap “＋ Add a shop” to return to the form","看板を置きました。ドラッグで調整し「＋ お店を登録」で戻る":"Pin placed. Drag to adjust, then tap “＋ Add a shop”",
"もう少し拡大してからタップすると看板を立てられます":"Zoom in a little more, then tap to add a spot",
// その他のお知らせ
"見つかりませんでした。別の書き方で試してください":"Not found. Try another name or a Japanese address","リンクをコピーしました":"Link copied","この端末では現在地を使えません":"Location isn't available on this device",
"3km以内にはまだ看板がありません":"No spots within 3 km yet","現在地の利用が許可されていません（ブラウザの設定で許可してください）":"Location access is blocked (allow it in browser settings)","現在地を取得できませんでした":"Couldn't get your location",
"Safariの下にある共有ボタン（□↑）→「ホーム画面に追加」で追加できます":"In Safari, tap Share (□↑) → “Add to Home Screen”","更新できませんでした":"Couldn't update","営業終了にしました":"Marked as closed",
"お気に入りに追加しました（絞り込みの「★お気に入り」で一覧できます）":"Added to favorites (see them with the “★ Favorites” filter)","お気に入りから外しました":"Removed from favorites",
"表示できませんでした。「元の投稿を開く」から見てください。":"Couldn't show it. Use “Open the original post”.",
"お店":"Shop","管理":"Admin","管理画面":"Admin","XかInstagramの投稿のURL":"URL of an X or Instagram post","例：LO 19:30／祝日は不定休":"e.g. Last order 19:30 / irregular on holidays","例：新住所 〇〇市〇〇町1-2":"e.g. New address: …","例：決済画面でJPYC（Polygon）を選べます":"e.g. Choose JPYC (Polygon) at checkout","例：Xの@ユーザー名、メール":"e.g. your X @handle or email","招待リンクを送った友だちだけが入れるチャットです（最大20人）。お店に集まるときにどうぞ。":"A chat only for friends you send the invite link to (up to 20). Handy for meeting up at a shop.","ログインすると、友だちだけのグループを作れます。":"Log in to create a group just for your friends.","まだグループはありません。作ったら「招待リンク」を友だちに送ってください。リンクを開いてログインした人だけが入れます。":"No groups yet. After creating one, send the invite link to your friends. Only people who open it and log in can join.","招待リンクをコピーしました。LINEなどで友だちに送ってください":"Invite link copied. Send it to your friends."," の掲示板に、使えたときのひとことを残せます（任意）。次に行く人の参考になります。":" — leave a short note on this shop's board (optional). It helps the next visitor.","看板を編集して「JPYCの受け取り」にチェックを入れ、受け取るチェーンを選びます。チェーンを選んでおくと、「Polygonで払える」などで絞り込む人にも見つけてもらえます。":"Edit the sign, tick “Accept JPYC” and choose the chains you accept. Choosing chains helps people who filter by chain (e.g. “Pay with Polygon”) find you.","お店の一覧":"Shop list","絞り込みを変えてみてください。":"Try changing the filters.","もう少し拡大してから押すと、看板を立てられます":"Zoom in a little more, then tap to add a sign","カテゴリの色分け（押すと絞り込み）":"Category colors (tap to filter)","📲 ホーム画面に追加（アプリのように使う）":"📲 Add to Home Screen (use like an app)","🔍 絞り込み":"🔍 Filter","📍 近くのお店":"📍 Near me","全チェーン":"All chains","受け取れるチェーン":"Accepted chain","ホーム画面に追加":"Add to Home Screen","ホーム画面に追加する":"Add to Home Screen","やり方":"How","ホーム画面に置くと、アプリみたいに使えるよ":"Add me to your home screen — works like an app!","ホーム画面に置くと、アプリのように1タップで開けます。電波が弱いところでも、前に見た地図が見られます。":"Put it on your home screen to open it in one tap like an app. You can see the last map you viewed even with a weak signal.","ホーム画面に追加しました":"Added to Home Screen","下のボタンを押すと、ホーム画面（アプリ一覧）に追加できます。":"Tap the button below to add it to your home screen.","Ethereumで払える":"Pay with Ethereum","Polygonで払える":"Pay with Polygon","Avalancheで払える":"Pay with Avalanche","Kaiaで払える":"Pay with Kaia","すべてのお店を表示しています":"Showing all shops","おみくじは1日1回。今日の運勢と、ありがたいひとことを授けるよ。":"Fortune: once a day, BO gives you a fortune and a word of wisdom.","1日1回、BOくんが今日の運勢と、ありがたいひとこと、ラッキーなジャンルを占うよ。":"Once a day, BO tells your fortune, shares a word of wisdom and your lucky shop type.","BOくんのありがたいひとこと":"BO's word of wisdom","今日のラッキーなジャンル":"Today's lucky type","今日はなにをやってもうまくいく日。":"Everything goes your way today.","いい出会いがありそうな日。":"A good encounter awaits.","小さな幸せが待っている日。":"Small joys are coming.","おだやかで、ほっとできる日。":"A calm, relaxing day.","あとからじわじわ良くなる日。":"Things get better as the day goes on.","毎日がかけがえのない良い日。今日という日を楽しもう。":"Every day is a good day. Enjoy today.","この出会いは一度きり。目の前の人を大切にしよう。":"Each meeting happens once. Cherish the people in front of you.","まあ、お茶でも飲んでいきなさい。ひと休みも大事だよ。":"Have a cup of tea. Taking a break matters too.","雲や水のように、こだわりすぎず自然にいこう。":"Like clouds and water, go with the flow.","おだやかに、敬い合い、すっきりと、静かな心で。":"Harmony, respect, purity, tranquility.","足るを知る。今あるものに「ありがとう」を。":"Know what is enough. Be thankful for what you have.","大切なのは、今この瞬間。":"What matters is this very moment.","持ちすぎた荷物は、思いきっておろしてしまおう。":"Put down the baggage you don't need.","自分の毎日の主人公は、自分自身。":"You are the main character of your own days.","ふだんどおりの心こそが、いちばん大切な道。":"An ordinary mind is the way.","毎日の一歩一歩が、そのまま修行の場。":"Every step is a place of practice.","何ごともない、おだやかな日こそ尊い。":"An uneventful, peaceful day is precious.","雲が晴れれば山が青く見える。悩みが晴れれば道も見える。":"When the clouds clear, the mountains look blue — and the way becomes clear.","柳は緑、花は紅。みんな、そのままでいい。":"Willows are green, flowers are red. Everything is fine as it is.","にっこり笑おう。笑顔が福を呼ぶよ。":"Smile — a smile brings good fortune.","おいしいもの運◎ おなかも心も満たされそう。":"Good luck with food — fill your stomach and heart.","カフェ運◎ ほっとひと息つくと、いいことがありそう。":"Good luck with cafés — take a breather.","お買いもの運◎ すてきな物に出会えそう。":"Good luck with shopping — you may find something nice.","おまかせ運◎ だれかにお願いすると、うまくいきそう。":"Good luck with services — ask someone for help.","おでかけ運◎ ちょっと遠くへ足をのばしてみよう。":"Good luck with outings — go a little further.","スタンプ帳":"Stamp book","おみくじ":"Fortune","紹介文とリンクをコピーしました。Instagramのストーリーズや投稿に貼ってください":"Message and link copied. Paste them into an Instagram story or post.","📣 このサイトをみんなに知らせる":"📣 Share this site","このサイトを知らせる":"Share this site","このサイトをみんなに知らせる":"Share this site","JPYCが使えるお店が増えるほど、もっと便利になります。友だちやSNSで広めてください。":"The more shops join, the more useful it gets. Please share with friends and on social media.","紹介文（自由に直せます）":"Message (edit freely)","スマホの共有メニュー":"Share menu","Xでポスト":"Post on X","LINEで送る":"Send on LINE","リンクと紹介文をコピー":"Copy link and message","目の前の人にQRコードで見せる":"Show a QR code","スマホのカメラで読み取ると、このサイトが開きます。":"Scan with a phone camera to open this site.","コピーしました。好きなところに貼ってください":"Copied. Paste it anywhere.","コピーできませんでした":"Couldn't copy","最初の画面に戻る":"Back to start","閉じる（保存しません）":"Close (not saved)","画像を貼る":"Attach image","画像を貼る（自動で小さくします）":"Attach image (resized automatically)","画像をやめる":"Remove image","貼る画像":"Image to send","画像を大きく見る":"View image","画像を読み込み中…":"Loading image…","画像は削除されました":"Image removed","画像を表示できませんでした":"Couldn't show the image","貼られた画像":"Attached image","チャットの画像":"Chat image","問題のある画像を知らせる":"Report this image","画像":"Image","画像は、みんなの広場・メッセージ・グループで貼れます":"Images can be posted in the Lounge, Messages and Groups","画像を小さくしています…":"Resizing image…","画像が大きすぎて小さくできませんでした":"The image is too large to resize","この画像は読み込めませんでした":"Couldn't read this image","画像ファイルを選んでください":"Please choose an image file","送信できませんでした（画像は1分に1枚までです）":"Couldn't send (one image per minute)","BOくんのひとこと":"Tips from BO","やあ、BOくんだよ。押すたびに、JPYCの豆知識や使い方のコツを話すよ。":"Hi, I'm BO! Tap me any time for JPYC tips.","JPYCは、1JPYC＝1円の日本円ステーブルコインだよ。":"JPYC is a Japanese yen stablecoin: 1 JPYC = 1 yen.","お店で使えたら、看板の「ツカエタ」を押してね。スタンプ帳にスタンプがたまるよ。":"If you paid with JPYC, tap “Paid with JPYC” on the sign. You'll get a stamp in your stamp book.","払う前に、お店がどのチェーンで受け取れるか確かめよう。看板に書いてあるよ。":"Before paying, check which chain the shop accepts. It's written on the sign.","送金には、チェーンごとの手数料（ガス代）がかかることがあるよ。そのチェーンの通貨を少し用意しておくと安心。":"Sending may cost a network fee (gas). Keep a little of that chain's coin just in case.","送ったJPYCは取り消せないよ。送り先のアドレスは、最初と最後の数文字を見比べて確かめよう。":"JPYC transfers can't be undone. Compare the first and last few characters of the address before sending.","「JPYCをあげる」というDMや、ウォレットの秘密の言葉（シードフレーズ）を聞いてくる人には、ぜったいに教えちゃだめだよ。":"Never share your wallet's secret recovery phrase, and ignore DMs offering free JPYC.","看板の「ここへ行く」を押すと、地図アプリで道順が出るよ。":"Tap “Directions” on a sign to get a route in your map app.","「近くのお店（現在地）」を押すと、近い順に並ぶよ。":"Tap “Shops near me” to sort shops by distance.","スタンプ帳の「制覇マップ」で、JPYCを使った都道府県が赤くなるよ。全部うめられるかな？":"In the stamp book, the conquest map turns prefectures red where you've used JPYC. Can you fill them all?","キッチンカーや屋台は、看板が「営業中！」になっているときに行こう。":"Food trucks: go when the sign says “Open now!”.","電波が弱いところでも、前に見た地図とお店は見られるよ。":"Even with a weak signal, you can still see the map and shops you viewed before.","文字が小さいときは「文字：標準」を押すと大きくなるよ。":"If the text is small, tap the text-size button to make it bigger.","行きつけのお店がまだJPYC未対応なら、「お店にJPYCをおすすめ」でカードを作って見せてみよう。":"If your favorite shop doesn't take JPYC yet, make a card with “Suggest JPYC to a shop”.","お店の人なら、いちばん下の「店主の方へ」から、かんたんに看板を立てられるよ。":"Shop owners can put up a sign easily from “For shop owners” at the bottom.","BOくんおみくじ":"BO's Fortune","おみくじを引く":"Draw a fortune","また明日引けるよ":"Come back tomorrow","このお店を見る":"See this shop","大吉":"Great luck","中吉":"Good luck","小吉":"Small luck","吉":"Luck","末吉":"Luck later","制覇マップ（":"Conquest map (","はじめての記念証":"First-time certificate","はじめての記念証をもらう":"Get your first-time certificate","お店にJPYCをおすすめ":"Suggest JPYC to a shop","画像を保存して、Xの投稿に付けて自慢しよう。":"Save the image and attach it to a post on X.","Xに投稿":"Post on X","画像を保存":"Save image","行きつけのお店に「JPYCで払えたらうれしい」と伝えるための文面とカードです。お店の人に見せたり、送ったりしてください。":"A message and card to tell your favorite shop you'd love to pay with JPYC. Show it or send it to them.","お店の名前（任意）":"Shop name (optional)","文面":"Message","例：〇〇食堂":"e.g. Sakura Diner","文面をコピー":"Copy message","カードを保存":"Save card","達成！":"Done!","挑戦中":"In progress","ログインすると挑戦できます":"Log in to take part","新しいお店で1回JPYCを使おう":"Use JPYC at a new shop","カフェ・バーでJPYCを使おう":"Use JPYC at a café or bar","飲食のお店でJPYCを使おう":"Use JPYC at a restaurant","今月2軒まわろう":"Visit 2 shops this month","小売・ショップでJPYCを使おう":"Use JPYC at a retail shop","まだ行っていない都道府県で使おう":"Use JPYC in a new prefecture","文面をコピーしました":"Message copied","まだスタンプがありません":"No stamps yet","イラスト：":"Illustration: ","ジュリア🧩｜BushiDAO":"GIULIA🧩｜BushiDAO","BOくんのスタンプ帳":"BO's Stamp Book","スタンプゲット！":"Stamp collected!","スタンプ帳を見る":"Open stamp book","Xで自慢する":"Share on X","お店でJPYCを使ったら、看板の「ツカエタ」を押すとスタンプが1つ押されます。同じお店は1つまでです。":"After paying with JPYC at a shop, tap “Paid with JPYC” on its sign to get a stamp. One stamp per shop.","ログインして、お店で「ツカエタ」を押すと、ここにスタンプがたまるよ。いっしょに回ろう！":"Log in and tap “Paid with JPYC” at shops to collect stamps here. Let's go around together!","まだスタンプがないね。近くのお店でJPYCを使って「ツカエタ」を押してみよう！":"No stamps yet. Pay with JPYC at a shop nearby and tap “Paid with JPYC”!","軒":" shops","都道府県":" prefectures","見習い前":"Newcomer","見習い":"Apprentice","修行中":"In training","一人前":"Full-fledged","達人":"Expert","名人":"Master","JPYC和尚":"JPYC Abbot","お店のお知らせ（休業・移転）":"Shop notice (closed / moved)","状態":"Status","ふだんどおり営業":"Open as usual","臨時休業":"Temporarily closed","移転しました":"Moved","休業の終わり（わかれば）":"Reopening date (if known)","ひとこと":"Note","例：店主の体調不良のため／新住所：〇〇市〇〇町1-2":"e.g. Owner is unwell / New address: …","移転したときは、新しい場所に看板を立て直してから、こちらを「移転しました」にして新住所を書くと親切です。":"If you moved, add a new sign at the new place, then set this to “Moved” and write the new address here.","臨時休業中":"Temporarily closed","休業中":"Closed","移転":"Moved","しばらくお休み":"Closed for now","休業の終わりは今日以降の日付にしてください":"Reopening date must be today or later","休業の終わりは180日以内にしてください（わからなければ空のままで大丈夫です）":"Reopening date must be within 180 days (leave it empty if unknown)","管理（管理者だけに見えます）":"Admin (visible to admins only)","まとめ":"Summary","登録":"Listings","新着（7日）":"New (7 days)","確認が古い（90日以上「ツカエタ」なし）":"Not confirmed for 90+ days","最新のバックアップ":"Latest backup","なし":"None","確認中…":"Checking…","新しい書き込みのお知らせの設定":"Notification settings","お知らせの設定":"Notification settings","新しい書き込みがあったとき、ブラウザでお知らせできます（このページを開いている間）。":"Get a browser notification for new posts (while this page is open).","店主のかんたん登録":"Quick setup for shop owners","お店をJPYCツカエルMAPに載せる手順です。上から順に進めると、3分ほどで支払いQRつきの看板ができます。終わった手順には印が付きます。":"Steps to list your shop. Follow them in order and you'll have a spot with a payment QR in about 3 minutes. Finished steps are marked.",
"どの看板の手順を見ますか":"Which spot?","ウォレットでログイン":"Log in with a wallet","支払いQRを出すには、ウォレット（MetaMaskなど）でのログインが必要です。ガス代はかかりません。":"To show a payment QR, log in with a wallet (MetaMask etc.). No gas fees.",
"今はXかGoogleでログインしています。看板は立てられますが、支払いQRを出すにはウォレットでログインし直してください。":"You're logged in with X or Google. You can add a spot, but to show a payment QR, log in again with a wallet.",
"ほかの方法でログイン":"Other login options","お店の看板を立てる":"Add your shop","店名・住所・払い方を入れます。お店の中にいるなら「今いる場所」が早いです。":"Enter the name, address and how to pay. If you're at the shop, “Use my location” is quickest.",
"今いる場所で立てる":"Use my location","住所で立てる":"Enter address","地図で見る":"Show on map","支払いQRを出す":"Show a payment QR","看板に「JPYCで払う（QR）」が出ています。":"Your spot shows “Pay with JPYC (QR)”.",
"看板を編集して「JPYCの受け取り」にチェックを入れ、受け取るチェーンを選びます。":"Edit your spot, check “Receive JPYC” and choose the chains you accept.","ウォレットでログインすると設定できます。":"Available after logging in with a wallet.","看板を編集する":"Edit spot",
"「私の店」に設定する":"Set as “My shop”","店主バッジが付き、お客さんから「店主にメッセージ」が届きます。":"You get an owner badge and customers can message you.","自分のお店だと示します。チャットに店主バッジが付き、お客さんからメッセージを受け取れます。":"Shows it's your shop: an owner badge in chat, and customers can message you.",
"この看板を私の店にする":"Set this as my shop","営業時間・キャンペーン・写真（任意）":"Hours, deals & photo (optional)","くわしい情報が載っています。":"Details are listed.","営業時間を入れると「今営業中」に出ます。期限つきのキャンペーンや、XかInstagramの写真も載せられます。":"With hours set, you'll appear under “Open now”. You can also add a time-limited deal and an X or Instagram photo.",
"くわしい情報を入れる":"Add details","お客さんに知らせる":"Tell your customers","看板へのリンクをXやお店のSNSで紹介してください。英語・韓国語の表示にも対応しているので、訪日客にも届きます。":"Share your spot's link on X or your shop's social media. It works in English and Korean too, so visitors can find you.",
"店主の方へ（かんたん登録）":"For shop owners (quick setup)","店主の方へ：かんたん登録を始める":"Shop owners: start quick setup","「私の店」に設定しました":"Set as your shop","設定できませんでした":"Couldn't set","済":"✓","お試し表示では、チャットは使えません。":"Chat isn't available in demo mode.","⚠ ネットショップ・ECサイトの一覧です。リンク先は運営が確認していないので、URL（ドメイン）を確かめてからご利用ください。":"⚠ Online shops & e-commerce sites. Links are not checked by the operator — check the URL (domain) before using.","すべて":"All","＋ 登録":"＋ Add","ネットショップを登録":"Add an online shop","開く ↗":"Open ↗","グループ":"Groups","🔗 招待リンク":"🔗 Invite link","集合を変更":"Edit meetup","退出":"Leave","グループを削除":"Delete group","本当に削除する":"Delete?","本当に退出する":"Leave?",
"👥 グループを作る":"👥 Create a group","👥 集合場所・日時を変更":"👥 Edit meeting place & time","招待リンクを送った友達だけが入れるチャットです（最大20人）。お店に集まるときにどうぞ。":"A chat only for friends you send the invite link to (up to 20). Handy for meeting up at a shop.",
"グループ名 *":"Group name *","例：土曜のカフェ会":"e.g. Saturday café meetup","集合場所（地図のお店から選べます）":"Meeting place (choose a spot on the map)","決めない":"Not decided","日時（任意）":"Date & time (optional)","作る":"Create",
"グループ名を入れてください":"Please enter a group name","👥 ここに集まる":"👥 Meet here","＋ グループを作る":"＋ Create a group","集合場所・日時は未定":"Meeting place & time not set","地図で見る":"Show on map",
"ログインすると、友達だけのグループを作れます。":"Log in to create a group just for your friends.",
"まだグループはありません。作ったら「招待リンク」を友達に送ってください。リンクを開いてログインした人だけが入れます。":"No groups yet. After creating one, send the invite link to your friends. Only people who open it and log in can join.",
"招待リンクをコピーしました。LINEなどで友達に送ってください":"Invite link copied. Send it to your friends.","招待リンクを作れませんでした":"Couldn't make an invite link","グループを削除しました":"Group deleted","グループから退出しました":"You left the group",
"グループに参加しました":"Joined the group","招待リンクが無効か、グループが満員（20人）です":"The invite link is invalid or the group is full (20)","グループに参加するには、ログインしてください":"Please log in to join the group","自分を「オンライン中」に表示しない":"Don't show me as online","ログイン中の人はいません":"No one logged in right now","地図のお店":"On the map","ネットで使える":"Online","🛍️ ネットで使える":"🛍️ Online","⚠ リンク先は運営が確認したものではありません。偽サイトに注意し、URL（ドメイン）を確かめてからお使いください。":"⚠ Links are not checked by the operator. Watch out for fake sites and check the URL (domain) before using.",
"ショップ名で絞り込む":"Filter by shop name","_old_ショップ名で絞り込み":"Filter by shop name","すべてのジャンル":"All genres","＋ ネットショップを登録":"＋ Add an online shop","ファッション":"Fashion","食品・飲料":"Food & drink","デジタル・ソフト":"Digital & software","本・音楽・エンタメ":"Books, music & entertainment","雑貨・ホビー":"Goods & hobbies",
"サイトを開く ↗":"Open site ↗","条件に合うショップはありません":"No matching shops","JPYCで払えるネットショップを知っていたら、最初の1件を登録してください。":"Know an online shop that takes JPYC? Add the first one.","JPYCで払えるオンラインのお店を知っていたら、最初の1件を登録してください。":"Know an online shop that takes JPYC? Add the first one.","🛍️ オンライン":"🛍️ Online",
"🛍️ ネットショップを登録":"🛍️ Add an online shop","🛍️ ネットショップを編集":"🛍️ Edit online shop","JPYCで支払えるネットショップ・ECサイト・オンラインサービス（予約、サブスク、デジタル素材など）を登録できます。地図には出ません。":"Add an online shop, e-commerce site or online service (bookings, subscriptions, digital goods…) that accepts JPYC. It won't appear on the map.","ネットショップ・ECサイト・オンラインサービスなど、ネットでJPYCが使えるところの一覧です。":"Online shops, e-commerce sites and services where you can pay with JPYC.",
"ショップ名 *":"Shop name *","例：○○オンラインストア":"e.g. ○○ Online Store","URL（https://〜） *":"URL (https://…) *","ジャンル":"Genre","ひとこと（200文字まで）":"Note (up to 200 characters)","例：決済画面でJPYC（Polygon）を選べます。送料無料あり。":"e.g. Choose JPYC (Polygon) at checkout. Free shipping available.",
"使えるチェーン（分かれば）":"Accepted chains (if known)","登録する":"Add","ショップ名とURLを入れてください":"Please enter a shop name and URL","このURLはすでに登録されています":"This URL is already listed","ネットショップを登録しました":"Online shop added","ありがとうございます！ほかの人の参考になります":"Thanks! This helps others.",
"一覧の上の「":"Use the “","」タブで、JPYCで払えるネットショップ・ECサイト・オンラインサービスを探したり登録したりできます（地図には出ません）。":"” tab above the list to find or add online shops that accept JPYC (not shown on the map).",
"リンク先は運営が確認したものではありません。URL（ドメイン）を確かめてからお使いください。":"Links are not checked by the operator. Check the URL (domain) before using.","🛍️ ネットで使える ":"🛍️ Online","非公式":"Unofficial","のコミュニティマップです。JPYC株式会社とは関係がありません。":" community map. Not affiliated with JPYC Inc.",
"利用規約・プライバシー":"Terms & privacy","お問い合わせ":"Contact","使い方":"How to use",
"非公式のサイトで、JPYC株式会社とは関係がありません。":"This is an unofficial site, not affiliated with JPYC Inc.",
"そのほかのご連絡は":"For anything else, use ","から。":". See also the ","利用規約・プライバシーポリシー":"Terms & privacy policy","もご覧ください。":".",
"ログインすると、":"By logging in, you agree to the ","に同意したことになります。":".",
"ログインなしで送れます。GIULIA（JPYCツカエルMAP運営）に届きます（運営者だけが読めます）。JPYCそのものについては、":"No login needed. This goes to GIULIA (JPYC Tsukaeru MAP). Only the operator can read it. For questions about JPYC itself, contact ",
"GIULIA（JPYCツカエルMAP運営）に届きます（運営者だけが読めます）。JPYCそのものについては、":"This goes to GIULIA (JPYC Tsukaeru MAP). Only the operator can read it. For questions about JPYC itself, contact ","へお問い合わせください。":".",
"内容の種類":"Type","掲載内容の訂正":"Correct a listing","掲載・データの削除の依頼":"Request removal of a listing or data","不具合の報告":"Report a bug",
"内容（1000文字まで）":"Message (up to 1000 characters)","例：○○店の住所がまちがっています。正しくは…":"e.g. The address of ○○ is wrong. It should be…",
"返信先（任意・100文字まで）":"Reply to (optional, up to 100 characters)","例：X の @ユーザー名、メールアドレス":"e.g. your X @handle or email","返信が必要な場合だけ書いてください。運営者だけが読めます。":"Only if you need a reply. Only the operator can read it.",
"送信する":"Send","送信しました。ありがとうございます":"Sent. Thank you","今は送れません。時間をおいてお試しください":"Can't send right now. Please try again later",
"送れませんでした（連続送信は3秒あけてください）":"Couldn't send (wait 3 seconds between sends)","送れませんでした。もう一度お試しください":"Couldn't send. Please try again","📰 JPYCニュース":"📰 JPYC news","JPYCニュース":"JPYC news","JPYC株式会社の公式発表（PR TIMES）の新着です。押すと元の記事が開きます。":"Latest official announcements from JPYC Inc. (PR TIMES, in Japanese). Tap to open the article.",
"公式の情報： ":"Official: ","JPYC株式会社":"JPYC Inc.","ニュースを読み込めませんでした。":"Couldn't load the news.","店名・住所・地名で探す":"Search shops or places","現在地へ移動":"Go to my location","今営業中":"Open now","キャンペーン":"Deals","新着":"New",
"今いる場所を住所と看板の位置にします":"Use my current location for the pin and address","📍 今いる場所":"📍 Use my location","確認中…":"Locating…",
"今いる場所に看板を置きました（住所も入れました。番地は必要なら足してください）":"Pin placed at your location (address filled in — add the street number if needed)","今いる場所に看板を置きました":"Pin placed at your location",
"ツカエタ！ありがとう":"Paid! Thank you"," の掲示板に、使えたときの一言を残せます（任意）。次に行く人の参考になります。":" — leave a short note on this shop's board (optional). It helps the next visitor.",
"Polygonで払えた":"Paid on Polygon","Kaiaで払えた":"Paid on Kaia","スムーズだった":"Smooth","少額から使えた":"Small amounts OK","一言（200文字まで）":"Note (up to 200 characters)",
"例：レジでQRを出してもらって1分で完了":"e.g. They showed a QR at the register; done in a minute","今回はなし":"Skip","掲示板に残す":"Post to board",
"ありがとうございます！お店の掲示板に残しました":"Thanks! Posted to the shop's board","送れませんでした（連続投稿は3秒あけてください）":"Couldn't post (wait 3 seconds between posts)","送れませんでした":"Couldn't post",
"文字を大きくする":"Larger text","文字を標準に戻す":"Normal text","文字：標準":"Text: normal","文字：大":"Text: large","文字の大きさを切り替え":"Change text size","使い方":"How to use","はじめる":"Start","最新の情報を読み込み中…":"Loading the latest info…","カテゴリの色分け（押すと絞り込み）":"Category colors (tap to filter)","電波がつながってからもう一度お試しください":"Please try again when you have a connection",
"電波がありません。前回の情報を表示しています":"No connection. Showing saved info","電波が戻りました。最新の情報に更新しています…":"Back online. Updating…","店主":"owner","このウォレットで受け取る":"Receive with this wallet","例：カフェ○○の店長":"e.g. Manager of Café ○○",
"https://x.com/…/status/… または https://www.instagram.com/p/…":"https://x.com/…/status/… or https://www.instagram.com/p/…",
"例：12/8(日) 渋谷○○マルシェ 11〜16時\n毎週水曜 ○○駅前 11:30〜14:00":"e.g. Sun 12/8, ○○ Market in Shibuya, 11:00–16:00\nEvery Wed, ○○ Station, 11:30–14:00",
"閉店・使えない":"Closed / not accepted","情報がまちがい":"Wrong info","いたずら・不適切":"Spam / inappropriate","看板と通報を削除しました":"Spot and reports deleted","片付けました":"Dismissed","できませんでした":"Failed"
};
Object.assign(D,{"🔔 新着のお知らせ": "🔔 New shop alerts", "新着のお知らせ": "New shop alerts", "選んだ都道府県に新しいお店が登録されたら、サイトを開いたときにBOくんがお知らせします。チャットの🔔で通知をオンにしていると、開いている間はブラウザの通知も届きます。": "When a new shop is added in a prefecture you pick, BO-kun tells you the next time you open the site. If notifications are on (🔔 in chat), you also get a browser notification while the site is open.", "📍 今いる都道府県を選ぶ": "📍 Pick my current prefecture", "すべて外す": "Clear all", "北海道・東北": "Hokkaido & Tohoku", "関東": "Kanto", "中部": "Chubu", "近畿": "Kinki", "中国": "Chugoku", "四国": "Shikoku", "九州・沖縄": "Kyushu & Okinawa", "まだ選ばれていません。": "Nothing selected yet.", "この辺りには、まだお店がないみたい…": "No shops around here yet…", "3km以内には、まだお店がないみたい…": "No shops within 3 km yet…", "よく行くお店に、JPYCを教えてあげよう！": "Tell your favorite shops about JPYC!", "JPYCをおすすめ": "Recommend JPYC", "お店を登録": "Add a shop", "できたら知らせて": "Tell me when one opens", "見守り中の都道府県に登録されました。": "Added in a prefecture you're watching.", "この都道府県には、まだお店がありません": "No shops in this prefecture yet", "よく行くお店にJPYCを教えてあげませんか？": "Why not tell your favorite shops about JPYC?", "都道府県がわかりませんでした": "Couldn't tell which prefecture this is", "新しいお店が登録されました": "A new shop was added"});
Object.assign(D,{"絞る": "Filter", "移動販売：出店予定あり": "Mobile: has upcoming dates", "📅 出店予定": "📅 Upcoming dates", "今日": "Today", "くわしく": "More", "いつもの出店": "Usual spots", "お店の看板を見る": "View the shop", "出店予定（日付と場所）": "Upcoming dates (date & place)", "＋ 出店予定を追加": "＋ Add a date", "場所に住所・駅名・施設名を入れると、地図のその場所に「出店予定」の札が出ます（今日から7日分）。10件まで入れられます。": "Enter an address, station or venue as the place and an \"upcoming\" tag shows there on the map (for the next 7 days). Up to 10 dates.", "いつもの出店（任意）": "Usual spots (optional)", "例：毎週水曜 ○○駅前 11:30〜14:00": "e.g. Every Wed, in front of XX Station 11:30–14:00", "場所（例：代々木公園 / 渋谷区神南1-1）": "Place (e.g. Yoyogi Park / 1-1 Jinnan, Shibuya)", "日付": "Date", "始まり": "Start", "終わり": "End", "この予定を消す": "Remove this date", "場所": "Place", "出店予定は、日付と場所の両方を入れてください": "Enter both a date and a place for each upcoming date", "出店予定は10件までです": "Up to 20 upcoming dates", "🌙 画面：自動": "🌙 Screen: Auto", "🌙 画面：暗い": "🌙 Screen: Dark", "☀️ 画面：明るい": "☀️ Screen: Light", "画面の明るさを端末の設定に合わせます": "Following your device's light/dark setting", "暗い画面にしました": "Switched to dark screen", "明るい画面にしました": "Switched to light screen"});
Object.assign(D,{"出店予定を入れる（移動販売）": "Add upcoming dates (mobile shops)", "日付・時間・場所を入れると、地図のその場所に「出店予定」の札が出て、お客さんが会いに来やすくなります。": "Enter dates, times and places and an \"upcoming\" tag appears there on the map, so customers can find you.", "出店予定を入れる": "Add upcoming dates"});
Object.assign(D,{"画面：自動": "Screen: Auto", "画面：暗い": "Screen: Dark", "画面：明るい": "Screen: Light"});
Object.assign(D,{"タップしてログイン":"Tap to log in"});
Object.assign(D,{"JPYCで、仲間の新しい挑戦を応援できるサイト": "A site where you can back friends' new ventures with JPYC"});
Object.assign(D,{"場所に住所・駅名・施設名を入れると、地図のその場所に「出店予定」の札が出ます。3か月先まで、20件まで入れられます。": "Enter an address, station or venue as the place and an \"upcoming\" tag shows there on the map. Up to 20 dates, up to 3 months ahead.", "出店予定は20件までです": "Up to 20 upcoming dates", "出店予定は3か月先までです": "Upcoming dates can be up to 3 months ahead"});
Object.assign(D,{"場所に住所・駅名・施設名を入れると、地図のその場所に「出店予定」の札が出ます。1か月先まで、30件まで入れられます。": "Enter an address, station or venue as the place and an \"upcoming\" tag shows there on the map. Up to 30 dates, up to 1 month ahead.", "出店予定は30件までです": "Up to 30 upcoming dates", "出店予定は3か月先までです": "Upcoming dates can be up to 3 months ahead"});
Object.assign(D,{"BOくんの今日の案内": "Today with BO-kun", "今ここで営業中": "Open here now", "今日の出店": "Here today", "キャンペーン中": "Campaign", "☆ 営業中": "☆ Open now", "近くのお店": "Nearby", "見守り中の県の新着": "New in your prefectures", "おみくじがまだです": "No fortune yet today", "BOくんのひとことを引いてみよう": "Draw BO-kun's word of the day", "📍 近くのお店を見る": "📍 Shops near me", "今日は、☆のお店や見守り中の県からのお知らせはありません。": "No news from your ☆ shops or watched prefectures today.", "お店に☆を付けたり、「新着のお知らせ」で都道府県を選んだりすると、ここに今日のあなた向けの情報が出ます。": "Add ☆ to shops or pick prefectures in “New shop alerts” and today's news for you appears here.", "BOくんの今日の案内 ": "Today with BO-kun"});
Object.assign(D,{"今日の案内を見る":"See today"});
Object.assign(D,{"※ 本サービス（コンテンツ・作品等）はJPYC株式会社による公式コンテンツではありません。": "※ This service (its content and works) is not official content of JPYC Inc.", "※ 「JPYC」はJPYC株式会社の提供するステーブルコインです。": "※ \"JPYC\" is a stablecoin provided by JPYC Inc.", "※ JPYC及びJPYCロゴは、JPYC株式会社の登録商標です。": "※ JPYC and the JPYC logo are registered trademarks of JPYC Inc."});
Object.assign(D,{"＋ お店を登録": "＋ Add a shop", "お店を地図に登録": "Add a shop to the map", "お店の名前と住所を入れる": "Enter the shop's name and address", "必須はこの2つだけ": "Only these two are required", "地図の白い看板の位置を確かめる": "Check where the white pin is on the map", "ずれていたらドラッグで直せます": "Drag it if it's in the wrong place", "いちばん下の「地図に登録する」を押す": "Tap “Add to map” at the bottom", "ほかの項目は空のままでも大丈夫です。あとから「編集」で足せます。": "You can leave everything else blank and add it later with “Edit”.", "地図に登録する": "Add to map", "＋ お店を地図に登録する（無料）": "＋ Add a shop to the map (free)", "ログインが必要です（無料・すぐできます）": "Please log in (free, takes a moment)"});
Object.assign(D,{"＋ ネットショップを登録する（無料）": "＋ Add an online shop (free)", "ショップ名とURLを入れる": "Enter the shop name and URL", "ジャンルと使えるチェーンを選ぶ": "Choose the genre and chains", "分からなければそのままで大丈夫です": "Leave them as they are if you're not sure", "いちばん下の「登録する」を押す": "Tap “Add” at the bottom"});
Object.assign(D,{"BushiDAO 助太刀":"BushiDAO Sukedachi"});
Object.assign(D,{"店名・駅名・料理名・地名で探す": "Search shops, stations, food or places", "名前・駅名・料理名": "Name, station, food", "お店の名前・住所・駅名・料理名で絞り込む": "Filter by name, address, station or food", "キーワード（駅名・料理名・ウォレット名など）": "Keywords (station, food, wallet, etc.)", "例：水天宮前駅 ラーメン 餃子 HashPort Wallet": "e.g. Suitengumae Sta. ramen gyoza HashPort Wallet", "都道府県・カテゴリから探す": "Browse by prefecture or category"});
Object.assign(D,{"💡 お店の情報を送る": "💡 Tell us about a shop", "ログインなしで送れます。届いた情報は運営が確かめてから地図に載せます（数日かかることがあります）。": "No login needed. We check what you send before adding it to the map (this can take a few days).", "お店の名前 *": "Shop name *", "場所（住所・駅名など。ネットのお店なら「ネット」） *": "Location (address or station; for an online shop, write \"online\") *", "例：渋谷駅の近く／東京都渋谷区神南1-1-1": "e.g. near Shibuya Sta. / 1-1-1 Jinnan, Shibuya", "ひとこと（どうやって払えたか、など）": "Note (how you paid, etc.)", "例：レジでQRを見せてHashPort Walletで払えました": "e.g. Paid with HashPort Wallet by showing a QR at the register", "お店のサイトやSNS（あれば）": "Shop website or social (optional)", "送った内容は運営だけが読みます。あなたの名前や連絡先は送られません。": "Only the operators read it. Your name and contact details are not sent.", "送る": "Send", "ログインしないで、お店の情報だけ送る": "Send shop info without logging in", "（運営が確かめてから載せます）": "(we check it before adding it)", "お店の名前と場所を入れてください": "Please enter the shop name and location", "URLは https:// から入れてください（なければ空のままで大丈夫です）": "Start the URL with https:// (or leave it blank)", "お試し表示なので送信はしていません。本番ではこのまま運営に届きます": "Demo mode: nothing was sent. On the real site this goes to the operators.", "続けて送られています。しばらくしてからもう一度お試しください": "Too many submissions. Please try again later.", "ありがとうございます！運営が確かめてから地図に載せます": "Thank you! We'll check it and add it to the map.", "送れませんでした。電波の良いところでもう一度お試しください": "Couldn't send. Please try again with a better connection."});
Object.assign(D,{"JPYCはじめてガイド": "JPYC beginner's guide (Japanese)", "JPYCを持っていない・使い方がわからない方は ": "New to JPYC? See the ", "へ（手に入れ方・ガス代・お店での払い方）。": "(how to get it, gas fees, paying at shops)."});
Object.assign(D,{"📘 JPYCはじめてガイド": "📘 JPYC beginner's guide (Japanese)", "手に入れ方・ガス代・お店での払い方": "How to get it, gas fees, paying at shops"});
Object.assign(D,{"🎉 地図に載りました！": "🎉 It's on the map!", "登録ありがとうございます。": "Thanks for adding it.", "Xで知らせると、JPYCを持っている人がお店を見つけやすくなります。": "Sharing on X helps JPYC users find the shop.", "Xで知らせる": "Share on X", "リンクをコピー": "Copy link"});
Object.assign(D,{"払えるウォレット（分かれば・いくつでも）": "Wallets you can pay with (if known, any number)", "その他のウォレット": "Other wallets"});
Object.assign(D,{"📣 みんなの使えた報告": "📣 Payment reports from everyone", "もっと見る ›": "More ›", "お店で「ツカエタ」を押した人のひとことです。お店の名前を押すと地図で見られます。": "Notes from people who tapped “It worked” at a shop. Tap a shop name to see it on the map.", "あなたも、使えたお店で「ツカエタ」を押すとひとことを残せます。不適切な書き込みは、お問い合わせから知らせてください。": "You can leave a note too by tapping “It worked” at a shop. Report inappropriate posts via Contact.", "まだ報告はありません。使えたお店で「ツカエタ」を押して、ひとことを残してみてください。": "No reports yet. Tap “It worked” at a shop and leave a note.", "まだありません。使えたら「ツカエタ」でひとこと残してね": "None yet. Leave a note with “It worked” when you pay.", "写真（XかInstagramの投稿URL・任意）": "Photo (X or Instagram post URL, optional)", "ひとことは「みんなの使えた報告」にも、表示名と日付つきで載ります。": "Your note also appears in “Payment reports from everyone” with your display name and the date.", "📷 写真を見る": "📷 See photo", "この報告を削除しますか？": "Delete this report?", "この看板はもうありません": "This spot no longer exists", "ありがとうございます！お店の掲示板と「みんなの使えた報告」に残しました": "Thank you! Your note was added to the shop board and to everyone's reports."});
Object.assign(D,{"はじめての登録": "First listing", "地図の仲間": "Map buddy", "地図職人": "Map maker", "地図の名人": "Map master", "はじめてのツカエタ": "First payment", "常連さん": "Regular", "JPYCマスター": "JPYC master", "旅するJPYC": "Traveling JPYC", "全国行脚": "Nationwide tour", "ネットの案内人": "Online guide", "報告デビュー": "Reporter debut", "JPYC記者": "JPYC reporter", "お店を1軒登録": "Add 1 shop", "お店を5軒登録": "Add 5 shops", "お店を10軒登録": "Add 10 shops", "お店を30軒登録": "Add 30 shops", "ツカエタを1回": "Tap “It worked” once", "ツカエタを10軒": "“It worked” at 10 shops", "ツカエタを30軒": "“It worked” at 30 shops", "3都道府県で使う": "Pay in 3 prefectures", "10都道府県で使う": "Pay in 10 prefectures", "ネットショップを1件登録": "Add 1 online shop", "使えた報告を1回": "Post 1 report", "使えた報告を10回": "Post 10 reports", "登録・ツカエタ・使った都道府県・使えた報告の数でもらえます。": "Earned by how many shops you add, payments, prefectures and reports."});
Object.assign(D,{"🏅 称号": "🏅 Titles", "さん": ""});
Object.assign(D,{"神社・お寺": "Shrines & temples", "ここ！JPYCで納められます": "Here! Offerings accepted in JPYC", "ご縁運◎ 手を合わせると、心が整いそう。": "Good fortune ◎ A moment of prayer may calm your mind.", "⛩️ 神社・お寺は、寺社の方ご自身の登録か、寺社に確かめた情報だけを載せてください。お賽銭・御朱印・授与品・拝観料など、何に使えるかを「メモ」に書いてもらえると親切です。": "⛩️ For shrines and temples, please list only entries added by the shrine/temple itself or confirmed with them. It helps to note in “Memo” what JPYC can be used for (offerings, goshuin, charms, admission, etc.)."});
Object.assign(D,{"JPYCが使えるお店は、ぼくが地図で案内するよ！": "I'll guide you to shops that take JPYC on the map!", "お店を地図に載せるのは3分でできるよ。いっしょにやってみよう！": "Adding your shop takes about 3 minutes. Let's do it together!", "スマホの地図を見せて案内するBOくん": "BO-kun showing the map on a phone"});
Object.assign(D,{"JPYCわりかん（集金）": "JPYC Warikan (split bills, Japanese)", "ログインしました。JPYCわりかんに戻ります": "Logged in. Returning to JPYC Warikan."});
Object.assign(D,{"💴 JPYCわりかん": "💴 JPYC Warikan", "💴 JPYCわりかん（集金）": "💴 JPYC Warikan (split bills, Japanese)", "飲み会や会費をJPYCで集める": "Collect party costs or fees in JPYC"});
Object.assign(D,{"使えた報告なし": "No reports yet", "しばらく報告なし": "No recent reports"});
Object.assign(D,{"口コミ": "Reviews", "JPYCで払ったときの様子を、次に行く人のために残す場所です。お店の採点ではありません。": "Share what paying with JPYC was like, for the next visitor. This is not a rating of the shop.", "⚡ スムーズに払えた": "⚡ Paid smoothly", "🙂 店員さんが慣れていた": "🙂 Staff knew the steps", "📱 QRがすぐ出てきた": "📱 QR was ready right away", "🔁 また使いたい": "🔁 Would use again", "🎁 特典・割引があった": "🎁 Got a perk or discount", "🔰 はじめてでも安心": "🔰 Easy for first-timers", "⏳ 少し時間がかかった": "⏳ Took a little time", "💬 払い方を店員さんに聞いた": "💬 Asked staff how to pay", "💬 口コミを見る": "💬 See reviews", "💬 口コミを書く": "💬 Write a review", "口コミを書く": "Write a review", "自分の口コミを直す": "Edit your review", "あてはまるものを選んでください（4つまで）": "Pick what applies (up to 4)", "ひとこと（200文字まで・任意）": "Comment (up to 200 characters, optional)", "例：Polygonで払えました。店員さんが手順を教えてくれました": "e.g. Paid on Polygon. The staff walked me through it", "表示名と日付つきで公開されます。お店の人は返信できます。": "Shown publicly with your display name and date. The shop can reply.", "自分の口コミを消す": "Delete your review", "口コミを残す": "Post review", "直して保存": "Save changes", "読み込み中…": "Loading…", "まだ口コミはありません。": "No reviews yet.", "お店より": "From the shop", "返信する": "Reply", "返信を直す": "Edit reply", "直す": "Edit", "削除（運営）": "Delete (admin)", "やめる": "Cancel", "例：ありがとうございます！またお待ちしています": "e.g. Thank you! Hope to see you again", "口コミを書くには、ログインしてください。": "Log in to write a review.", "ご自分のお店には口コミを書けません。届いた口コミに返信できます。": "You can't review your own shop, but you can reply to reviews.", "このお店で「ツカエタ」か「ツカエナカッタ」を押すと、口コミを書けます（実際に行った人の声だけにするため）。": "Tap \"Paid OK\" or \"Didn't work\" for this shop first, then you can write a review (so reviews come from real visits).", "タグは4つまでです": "Up to 4 tags", "タグを選ぶか、ひとことを書いてください": "Pick a tag or write a comment", "口コミを直しました": "Review updated", "口コミを残しました。ありがとうございます！": "Review posted. Thank you!", "送れませんでした（連続で送るときは3秒あけてください）": "Couldn't send (wait 3 seconds between posts)", "消しました": "Deleted", "消せませんでした": "Couldn't delete", "返信しました": "Reply posted", "返信を消しました": "Reply removed", "返信できませんでした": "Couldn't post the reply", "口コミはまだ準備中です": "Reviews are coming soon", "口コミを残しました（見本なので保存はされません）": "Review posted (demo, not saved)"});
Object.assign(D,{"🛍️ ネットの新着": "🛍️ New online shops", "見る ›": "See ›"});
Object.assign(D,{"この2週間に登録されたお店はありません":"No shops were added in the last 2 weeks","🆕 新着": "🆕 New", "この2週間に登録されたお店です。📍は地図のお店、🛍️はネットで使えるお店です。押すとそのお店を開きます。": "Shops added in the last 2 weeks. 📍 is a shop on the map, 🛍️ is an online shop. Tap one to open it.", "🛍️ ネット": "🛍️ Online", "📍 地図": "📍 Map", "この2週間に登録されたお店はありません。": "No shops were added in the last 2 weeks.", "登録日": "Added"});
Object.assign(D,{"日付・営業時間・場所（住所・駅名・施設名）は必須です。3か月先まで、30件まで入れられます。当日の朝6時から、営業終了の30分後まで、地図のその場所に営業時間つきで「移動販売」と出ます。": "Date, hours and place (address, station or venue) are required. Up to 30 dates, up to 3 months ahead. On the day, a “Mobile shop” tag with the hours shows at that place from 6 a.m. until 30 minutes after closing.", "出店予定は、日付・営業時間（始まりと終わり）・場所をすべて入れてください": "For each date, enter the date, hours (start and end) and place", "出店予定の終わりの時間は、始まりより後にしてください": "The end time must be after the start time", "🚚 移動販売": "🚚 Mobile shop", "本日終了": "Closed today", "🚚 移動販売・営業中": "🚚 Mobile shop · Open now", "🚚 移動販売・まもなく営業": "🚚 Mobile shop · Opening soon", "🚚 移動販売・本日出店": "🚚 Mobile shop · Here today", "🚚 移動販売・本日の営業は終了": "🚚 Mobile shop · Closed for today"});
Object.assign(D,{"📢 アップデート情報": "📢 What's new", "ツカエルMAPに増えた機能や、変わったところのお知らせです。": "New features and changes in JPYC Map.", "最新": "Latest", "2026年12月13日": "Dec 13, 2026", "2026年12月前半": "Early Dec 2026", "地図のお店とネットで使えるお店の新着（2週間以内）を、一覧の上にまとめて表示します。📍は地図、🛍️はネットのお店です。": "Shops added in the last 2 weeks, both on the map and online, are shown together above the list. 📍 is on the map, 🛍️ is online.", "🚚 移動販売の出店予定": "🚚 Mobile shop schedules", "キッチンカー・移動販売は、出店予定を3か月先まで入れられます。当日は朝6時から、終了の30分後まで、その場所に営業時間つきで「移動販売」と出ます。": "Food trucks and mobile shops can add dates up to 3 months ahead. On the day, a “Mobile shop” tag with the hours shows at that place from 6 a.m. until 30 minutes after closing.", "📍 お店の登録がかんたんに": "📍 Easier shop listing", "住所を入れれば、看板を住所の場所に自動で置きます。住所と看板の位置がずれているときは、保存の前に知らせます。": "Enter the address and the pin is placed there automatically. If the address and pin don't match, you're told before saving.", "🎉 登録したらXで知らせる": "🎉 Share on X after listing", "登録が終わった画面から、そのままXに投稿できます。": "Post to X right from the screen shown after listing.", "📣 みんなの使えた報告": "📣 Everyone's reports", "「ツカエタ」のひとことが一覧の上に流れます。": "Comments left with “Paid OK” appear above the list.", "🏅 称号": "🏅 Titles", "登録や「ツカエタ」の数に応じて、スタンプ帳に称号が増えます。": "Earn titles in your stamp book as you list shops and tap “Paid OK”.", "⛩️ 神社・お寺": "⛩️ Shrines & temples", "お賽銭や御朱印にJPYCが使える場所を、カテゴリで探せます。": "Find places that accept JPYC for offerings or goshuin by category.", "✅ いつ使えたかがわかる": "✅ See when it last worked", "最後に「ツカエタ」があった日を、お店ごとに表示します。": "Each shop shows the last day someone tapped “Paid OK”.", "💡 ログインなしで情報を送る": "💡 Send info without logging in", "知っているお店を、ログインせずに運営へ知らせられます。": "Tell us about a shop you know without logging in.", "📘 JPYCはじめてガイド": "📘 JPYC beginner's guide", "JPYCの手に入れ方から、お店での払い方までをまとめました。": "From getting JPYC to paying at a shop, all in one place.", "📢 アップデートしました！": "📢 We've updated!", "くわしく見る": "See details", "新しい機能が増えました。": "New features are here."});
Object.assign(D,{"絞り込み中：": "Filtering by:", "解除して全部見る": "Clear and show all"});
Object.assign(D,{"✕ 絞り込みを解除": "✕ Clear filter"});
Object.assign(D,{"地図に出すお店を選ぶ": "Choose what to show on the map", "営業時間中のお店・営業中の移動販売": "Shops open now and mobile shops on duty", "JPYC払いの特典があるお店": "Shops with a perk for paying in JPYC", "移動販売の出店予定があるお店": "Mobile shops with upcoming dates", "☆を付けたお店": "Shops you starred", "この2週間に登録（ネットも）": "Added in the last 2 weeks (incl. online)", "絞り込みを解除": "Clear filter", "絞り込み": "Filter"});
Object.assign(D,{"2026年12月14日": "Dec 14, 2026", "💬 口コミ": "💬 Reviews", "JPYCで払ったときの様子を、タグとひとことで残せます。「ツカエタ」か「ツカエナカッタ」を押した人だけが書け、お店の人は返信できます。点数は付けません。": "Share what paying with JPYC was like, with tags and a short comment. Only people who tapped “Paid OK” or “Didn't work” can write, and shops can reply. No scores.", "🔍 「絞る」が分かりやすく": "🔍 Clearer filters", "地図の「絞る」に説明と件数が付きました。選んでいるときは横の✕で解除できます。": "The map filter now shows a description and count for each option. Tap ✕ next to it to clear."});
Object.assign(D,{"🖨️ 店頭POPを作る": "🖨️ Make a store sign", "🖨️ お店に貼るPOPを作る": "🖨️ Make a sign for your shop"});
Object.assign(D,{"🖨️ 店頭POP": "🖨️ Store signs", "お店の人は、自分のお店のピンから「JPYC使えます」のPOPを作って印刷できます。QRを読むと地図でそのお店が開きます。": "Shop owners can make and print a “JPYC accepted” sign from their shop's pin. Scanning its QR opens the shop on the map.", "🗾 はじめに開く地図": "🗾 Starting map view", "はじめて開いたときに、お店がある場所が見えるように地図を合わせます。": "When you first open the app, the map zooms to where the shops are."});
Object.assign(D,{"🏪 お店へのお知らせ": "🏪 Shop updates", "あなたが登録したお店に届いたことです。口コミには、お店として返信できます。": "What's new for the shops you listed. You can reply to reviews as the shop.", "件 ›": "›", "口コミを見て返信する": "See reviews and reply", "お店を開く": "Open shop", "情報を直す": "Edit info", "新しいお知らせはありません。": "No new updates.", "払い方・使えるチェーン・営業時間が今と合っているか、見直してみてください。": "Check that your payment method, chains and hours are up to date.", "まだ返信していない口コミ：": "Reviews without a reply:"});
Object.assign(D,{"🏪 店主へのお知らせ": "🏪 Updates for shop owners", "自分のお店に口コミや「ツカエタ」「ツカエナカッタ」が届くと、アプリを開いたときにお知らせします。そこから口コミに返信できます。": "When your shop gets a review, “Paid OK” or “Didn't work”, you'll see it when you open the app, and can reply to reviews from there."});
Object.assign(D,{"🔗 URLを貼るだけでもOK": "🔗 Just paste a URL", "https://x.com/…（Xの投稿・記事・お店のページ）": "https://x.com/… (an X post, article or shop page)", "「JPYC使えます」と書かれたXの投稿や記事のURLだけで送れます。": "A link to an X post or article saying the shop accepts JPYC is enough.", "URLがないときは、名前と場所を入れてください": "No URL? Enter the name and location instead", "お店の名前": "Shop name", "場所（住所・駅名など。ネットのお店なら「ネット」）": "Location (address or station; for an online shop, write \"online\")", "URLは https:// から入れてください": "Enter a URL starting with https://", "URLを貼るか、お店の名前と場所を入れてください": "Paste a URL, or enter the shop name and location"});
Object.assign(D,{"🔗 URLだけで情報提供": "🔗 Send info with just a URL", "「JPYC使えます」と書かれたXの投稿や記事のURLを貼るだけで、お店の情報を運営に送れます。": "Paste the URL of an X post or article saying a shop accepts JPYC, and it's sent to us."});
Object.assign(D,{"🔗 知っているお店を教える": "🔗 Tell us about a shop", "ログイン不要・URLを貼るだけでもOK": "No login · a URL is enough"});
Object.assign(D,{"📣 使えた報告": "📣 Reports", "🔗 お店を教える": "🔗 Tell us a shop", "📘 はじめてガイド": "📘 Beginner's guide", "JPYCの手に入れ方・お店での払い方": "Getting JPYC and paying at shops"});
Object.assign(D,{"📍 地図のお店": "📍 On the map", "🛍️ ネットのお店": "🛍️ Online shops"});
Object.assign(D,{"🛍️ JPYCで払えるネットのお店": "🛍️ Online shops that accept JPYC", "📍 地図にもどる": "📍 Back to map", "ショップを開く ↗": "Open shop ↗"});
Object.assign(D,{"総合通販サイト": "General online store"});
Object.assign(D,{"Web3・NFT": "Web3 & NFT", "ギフト券・プリペイド": "Gift cards & prepaid", "寄付・応援": "Donations & support"});
Object.assign(D,{"ネットのお店": "Online shops"});
Object.assign(D,{"🛍️ オンライン": "🛍️ Online", "一覧の上の「オンライン」タブから、ネットで使えるお店を開けます。": "Open shops you can pay online from the “Online” tab above the list."});
Object.assign(D,{"使えるチェーン（分かれば）": "Supported chains (if you know)", "お客さんが違うチェーンで送ってしまわないように、お店で受け取れるチェーンを選んでください。分からなければ空のままで大丈夫です。": "Pick the chains the shop can receive on, so customers don't send on the wrong one. Leave it empty if you're not sure.", "看板に支払い用のQRコードが出ます。上の「使えるチェーン」を1つ以上選んでください。": "A payment QR code appears on the pin. Select at least one chain above.", "支払いQRを出すときは、使えるチェーンを1つ以上選んでください": "To show a payment QR, select at least one chain"});
Object.assign(D,{"🗺️ 住所の場所へ": "🗺️ Go to address"});
Object.assign(D,{"🏪 このお店のオーナーですか？": "🏪 Are you the owner of this shop?", "🏪 オーナーとして引き継ぐ": "🏪 Claim this shop", "の本当のオーナー（店主）なら、この看板を自分のものにできます。引き継ぐと、情報の編集・口コミへの返信・店頭POP・お店へのお知らせが使えるようになります。": "— if you're the real owner, you can make this listing yours. You'll be able to edit it, reply to reviews, make store signs and get shop updates.", "この確認の言葉をコピーする": "Copy this verification code", "コピー": "Copy", "お店の公式のX・Instagram・ホームページのどれかに書く": "Post it on the shop's official X, Instagram or website", "例：「JPYCツカエルMAPの確認です JPYC-MAP-XXXXXX」。確認が終わったら消して大丈夫です。": "e.g. “Verifying for JPYC Map: JPYC-MAP-XXXXXX”. You can delete it after we confirm.", "書いたページのURLを貼って送る": "Paste the URL of that post or page", "確認の言葉を書いたページのURL": "URL of the page with the code", "運営が確かめて承認すると、看板があなたのものになります（数日かかることがあります）。前に登録した人の受け取りアドレスは外れます。": "Once we check and approve it, the listing becomes yours (this may take a few days). The previous registrant's receiving address will be removed.", "申請する": "Submit", "確認の言葉をコピーしました": "Code copied", "確認の言葉を書いたページのURL（https://〜）を貼ってください": "Paste the URL (https://…) of the page with the code", "申請は届いています。運営が確かめて承認すると、看板があなたのものになります。": "We've received your request. Once approved, the listing becomes yours.", "申請しました。運営が確かめて承認すると、看板があなたのものになります。": "Request sent. Once approved, the listing becomes yours.", "送れませんでした（すでに申請済みか、続けて送っています。少し待ってお試しください）": "Couldn't send (already requested, or sent too quickly — please try again shortly)", "見本なので送信はしていません。本番ではこのまま運営に届きます。": "This is a demo, so nothing was sent."});
Object.assign(D,{"🏪 オーナーの引き継ぎ": "🏪 Claim your shop", "ほかの人が登録したお店でも、本当の店主なら「このお店のオーナーですか？」から申請して、自分の看板にできます。": "If someone else listed your shop, tap “Are you the owner of this shop?” to claim it as yours."});
Object.assign(D,{"🏪 お店がもう地図に載っていたら": "🏪 If your shop is already on the map", "自分のお店を地図で探す": "Find my shop on the map", "お店の名前を入れて「探す」を押し、ピンを開いてください": "Enter your shop name, tap Search, and open its pin"});
Object.assign(D,{"お客さんや運営が先に登録したお店も、本当の店主なら引き継いで自分の看板にできます（無料）。引き継ぐと、情報の編集・口コミへの返信・店頭POP・お店へのお知らせが使えます。": "Even if a customer or the operator listed your shop first, as the real owner you can take it over for free. You'll be able to edit it, reply to reviews, make store signs and get shop updates.", "ログインして、地図で自分のお店のピンを開く": "Log in and open your shop's pin on the map", "いちばん下の「🏪 このお店のオーナーですか？」を押す": "Tap “🏪 Are you the owner of this shop?” at the bottom", "表示される確認の言葉（JPYC-MAP-…）を、お店の公式X・Instagram・ホームページのどれかに書く": "Post the verification code shown (JPYC-MAP-…) on the shop's official X, Instagram or website", "そのページのURLを貼って申請する。運営が確かめて承認すると、看板があなたのものになります": "Paste that page's URL and submit. Once we check and approve it, the listing becomes yours"});
Object.assign(D,{"🚩 通報": "🚩 Report", "どんな問題ですか": "What's the problem?", "失礼・攻撃的な内容": "Rude or offensive", "事実と違う・JPYCと関係ない": "Untrue or not about JPYC", "個人情報が書かれている": "Contains personal information", "宣伝・いたずら": "Spam or prank", "運営だけが読みます。書いた人やお店には知らされません。": "Only the operator reads this. The writer and the shop aren't told.", "通報しました。運営が確かめます": "Reported. We'll take a look.", "この口コミはすでに通報しています": "You've already reported this review", "見本なので送信はしていません。本番では運営に届きます": "This is a demo, so nothing was sent"});
Object.assign(D,{"ログインして、自分のお店を開く（地図のお店はピン、ネットのお店は一覧の「▾」で開いた中）": "Log in and open your shop (a pin on the map, or for online shops, the ▾ details in the list)", "「🏪 このお店のオーナーですか？」を押す": "Tap “🏪 Are you the owner of this shop?”"});
Object.assign(D,{"かんたん：お店のXでログインしているなら": "Easy: if you're logged in with the shop's X account", "𝕏 確認のポストをする": "𝕏 Post the confirmation", "ポスト画面が開くので、そのまま投稿 → ここに戻って「申請する」を押すだけ。URLは自動で入ります。": "A post screen opens. Just post it, come back and tap “Submit”. The URL is filled in for you.", "Instagram・ホームページで確認する": "Confirm via Instagram or website instead", "投稿したら「申請する」を押してください": "After posting, tap “Submit”", "先に「𝕏 確認のポストをする」を押すか、確認の言葉を書いたページのURLを貼ってください": "Tap “𝕏 Post the confirmation” first, or paste the URL of the page with the code"});
Object.assign(D,{"Xでかんたん確認（2ステップ）": "Quick check with X (2 steps)", "お店のXアカウントで確認のポストをする": "Post the confirmation from the shop's X account", "ポスト画面が開くので、そのまま投稿してください。": "A post screen opens. Just post it as is.", "※お店のアカウントで投稿してください（個人アカウントだと承認できないことがあります）": "*Please post from the shop's account (a personal account may not be approved)", "このページに戻って「申請する」を押す": "Come back to this page and tap “Submit”", "URLは自動で入ります。": "The URL is filled in for you.", "投稿できたら申請する": "Posted? Submit", "投稿できたら「申請する」を押してください": "Once posted, tap “Submit”"});
Object.assign(D,{"🏪 このお店のオーナーになる": "🏪 Become this shop's owner", "店主さんなら ": "If you're the shop owner, you can manage ", "を自分で管理できます（情報の編集・口コミへの返信など）。": " yourself (edit info, reply to reviews and more).", "お店のXで確認ポスト": "Post a check from the shop's X", "𝕏 ポストする": "𝕏 Post", "個人のアカウントではなく、お店のアカウントで": "Use the shop's account, not a personal one", "戻って「申請する」を押す": "Come back and tap “Submit”", "Xを使っていないお店はこちら": "Shop not on X? Tap here", "確認の言葉をコピー": "Copy the check code", "お店のInstagramかホームページに書く": "Put it on the shop's Instagram or website", "確認が終わったら消してOKです": "You can delete it after we check", "そのページのURLを貼る": "Paste that page's URL", "運営が確認したら完了です（数日かかることがあります）。": "Done once we've checked it (may take a few days).", "先に「𝕏 ポストする」を押してください": "Tap “𝕏 Post” first"});
Object.assign(D,{"ほかの人が登録したお店も、店主さんなら無料で引き継げます。": "If someone else listed your shop, you can take it over for free.", "Xでログインして、自分のお店を開く": "Log in with X and open your shop", "「𝕏 ポストする」→ 戻って「申請する」": "Tap “𝕏 Post”, then come back and tap “Submit”", "運営が確認したら完了。Xを使っていないお店はInstagramやホームページでも確認できます。": "Done once we've checked it. Not on X? You can use Instagram or your website instead."});
Object.assign(D,{"🏪 オーナー申請": "🏪 Owner claim", " の店主さんであることを確認します。確認できると、情報の編集・口コミへの返信などができるようになります。": " — we'll confirm you're the owner. Once confirmed, you can edit the info, reply to reviews and more."});
Object.assign(D,{"⚠ リンク先は運営未確認です。URLを確かめてからどうぞ。": "⚠ Links aren't checked by us. Check the URL before using.", "JPYCで払えるオンラインのお店・サービスを登録します（地図には出ません）。": "Add an online shop or service that takes JPYC (not shown on the map).", "この2週間に増えたお店です（📍地図／🛍️ネット）。": "Shops added in the last 2 weeks (📍 map / 🛍️ online).", "使えたお店で「ツカエタ」を押すと、ひとこと残せます。": "Tap “Used it” at a shop to leave a short note.", "ログインなしで送れます。運営が確かめてから載せます。": "No login needed. We check it before adding.", "上から順に進めると、3分で支払いQRつきの看板ができます。": "Follow these steps from the top — your sign with a payment QR is ready in about 3 minutes.", "使ったお店で「ツカエタ」を押すとスタンプ1つ（1店1つまで）。": "Tap “Used it” at a shop to get a stamp (one per shop).", "選んだ都道府県にお店が増えたら、BOくんがお知らせします。": "BO will tell you when new shops appear in the prefectures you pick.", "行きつけのお店に「JPYCで払いたい」と伝える文面とカードです。": "A message and card to tell your favorite shop you'd like to pay with JPYC.", "ホーム画面に置くと、アプリのように1タップで開けます。": "Add it to your home screen to open it in one tap, like an app.", "移転したら、新しい場所に看板を立ててから、こちらを「移転しました」にしてください。": "If you moved, put up a new sign first, then mark this one “Moved”.", "日付・時間・場所を入れてください（3か月先まで）。当日の朝6時から、営業時間つきで地図に出ます（閉店30分後に消えます）。": "Enter date, time and place (up to 3 months ahead). On the day it shows on the map with its hours from 6 a.m. (and disappears 30 minutes after closing).", "受け取れるチェーンを選んでください（分からなければ空でOK）。": "Pick the chains you can receive on (leave blank if unsure)."});
Object.assign(D,{"地図の黄色い看板「": "Tap a yellow “", "」を押す": "” sign on the map", "お店でJPYCを払う": "Pay with JPYC at the shop", "くわしくは下の項目を開いてください。": "Open the sections below for details."});
Object.assign(D,{"地図の黄色い看板「ここ！」を押す": "Tap a yellow “HERE!” sign on the map", "「ツカエタ」を押す": "Tap “Paid OK”"});
Object.assign(D,{"実店舗（地図）":"Shops (map)","オンライン":"Online","オンラインのお店":"Online shops","オンラインでは見つかりませんでした":"No online shops matched","オンラインのお店を表示しています":"Showing online shops","ネットショップ・ECサイトなど。地図のピンには出しません。リンク先のURLを確かめてからご利用ください。":"Online shops and services. They are not pins on the map. Check the URL before you open it.","🆕 新着・使われた・チェーン":"🆕 New, used, and chain","「新着」と「最近使われた」、Polygon・Ethereum・Avalanche・Kaia で絞り込めます。":"Filter by New, Recently used, or Polygon, Ethereum, Avalanche and Kaia.","「近くのお店」を押すと、今いる場所から近い順に並びます。距離もいっしょに出ます。":"“Nearby” lists shops closest to you, with the distance.","✅ 使えたら、Xでシェア":"✅ Share on X after you pay","「ツカエタ」のあと、ワンタップでXにシェアできます。お店には「最近ここで使われました」と出ます。":"After “It worked”, share on X in one tap. The shop shows “Used here recently”.","🗾 エリアのページ":"🗾 Area pages","東京・大阪・京都・福岡・オンラインなど、エリアごとのページを作りました。リンクを開くと、そのエリアの地図が出ます。":"Pages for Tokyo, Osaka, Kyoto, Fukuoka, online shops and more. Open the link to see that area on the map.","💡 お店を教える":"💡 Tell us a shop","ログインなしで、店名と場所（またはURL）だけ送れます。":"No login. Send just the name and a place or URL.","お店の人向けのページを用意しました。無料で載せる手順と、店頭に貼れるステッカーがあります。":"A page for shop owners, with free listing steps and stickers for the counter.","🐸 アイコンとシェア画像":"🐸 New icon and share image","ホーム画面に追加したときのアイコンと、シェアしたときに出る画像を新しくしました。":"The home-screen icon and the image shown when you share the site are new.","📱 スマホでも使いやすく":"📱 Easier on a phone","「くわしく」が途中で閉じにくくなり、検索すると一覧も絞られます。ページの読み込みも軽くしています。":"“Details” stays open, search filters the list, and the page loads lighter.","対応チェーン": "Accepted chain", "お店見つけた！": "I found a shop!", "💡 お店見つけた！": "💡 I found a shop!", "ログイン不要": "No login", "店名（必須）": "Shop name (required)", "エリア・住所": "Area or address", "お店のURL / Xの投稿URL": "Shop URL or X post URL", "エリア・住所か、URLのどちらかは必要です。": "An area, address, or URL is required.", "ひとことメモ（任意）": "Note (optional)", "対応チェーンや、使った感想": "Chain, or how paying went", "このお店を教える": "Send this shop", "教えてくれてありがとう": "Thanks for telling us", "運営が内容を確かめてから、地図に載せます。": "We'll check it, then add it to the map.", "地図に戻る": "Back to the map", "もう1件教える": "Tell us another", "エリアから探す": "Browse by area", "店名を入れてください": "Please enter the shop name", "エリア・住所か、お店のURLのどちらかを入れてください": "Enter an area, address, or shop URL", "ネットのお店を表示しています": "Showing online shops", "お店の方へ": "For shops", "🏪 お店の方へ": "🏪 For the shop", "この看板を無料で管理できます": "Manage this listing for free", "この掲載を無料で管理できます": "Manage this listing for free", "オーナー申請 ›": "Owner claim ›", "🏪 お店の方へ → オーナー申請": "🏪 For the shop → Owner claim", "「🏪 お店の方へ」の「オーナー申請」を押す": "Tap “Owner claim” under “🏪 For the shop”"});
Object.assign(D,{"一覧の上の「オンライン」タブから開けます。": "Open it from the “Online” tab above the list.", "JPYCで払えるネットショップ・サービスを探したり、登録したりできます（地図には出ません）。": "Find or add online shops and services that take JPYC (not shown on the map).", "リンク先は運営未確認です。URLを確かめてからどうぞ。": "Links aren't checked by us. Check the URL before using.", "をネットのお店に登録しました。": " was added to the online shops."});
Object.assign(D,{"お店の方はここから申請できます": "The shop can claim it here", "案内をコピー": "Copy invite", "お店の方への案内をコピーしました。DMなどで送ってください": "Invite copied. Send it to the shop by DM.", "お店の方への案内（コピーしてください）": "Invite for the shop (please copy)"});
Object.assign(D,{"📨 お店に知らせる": "📨 Tell the shop", "オーナー申請の案内文をコピーします": "Copies an owner-claim invite"});
Object.assign(D,{"✓ 店主確認済み": "✓ Owner verified", "☑ お店に掲載確認済み": "☑ Listing OK'd by shop", "お店の方に掲載の確認をとりました": "I've confirmed this listing with the shop", "チェックすると看板に「☑ お店に掲載確認済み」と出ます": "When checked, the sign shows “☑ Listing OK'd by shop”", "チェックすると「☑ お店に掲載確認済み」と出ます": "When checked, it shows “☑ Listing OK'd by shop”", "✓ 店主確認済みにする（運営だけ）": "Mark as ✓ Owner verified (admins only)"});
Object.assign(D,{"JPYCツカエルMAP｜JPYCが使えるお店の地図・ネットショップ": "JPYC Map | Shops and online stores that accept JPYC"});
Object.assign(D,{"オーナー申請": "Owner claim", "ほかの人が登録したお店でも、店主さんなら看板の「🏪 お店の方へ → オーナー申請」から、お店のXで確認ポストするだけで引き継げます。ネットのお店も同じです。": "Even if someone else listed your shop, owners can take it over from “🏪 For the shop → Owner claim” just by posting a check from the shop's X. Online shops too.", "店主確認済みバッジ": "Owner-verified badges", "店主さんが管理しているお店には「✓ 店主確認済み」、登録した人がお店に確認したお店には「☑ お店に掲載確認済み」が付きます。": "Shops managed by their owner show “✓ Owner verified”; shops whose listing was OK'd by the shop show “☑ Listing OK'd by shop”.", "お店ごとの紹介ページ": "Shop pages", "シェアしたお店のリンクを開くと、住所・払い方・口コミがまとまった紹介ページが出ます。": "Shared shop links now open a page with the address, how to pay and reviews.", "使い方をシンプルに": "Simpler help", "使い方は3ステップの要点と、開いて読む項目に分けました。説明文も短くしています。": "Help now starts with 3 simple steps, with details in sections you can open. Texts are shorter too."});
Object.assign(D,{"📄 紹介ページ": "📄 Shop page"});
Object.assign(D,{"JPYC株式会社の発表（PR TIMES）と、運営が選んだJPYC関連ニュースです。押すと元の記事が開きます。": "Announcements from JPYC Inc. (PR TIMES) and JPYC news picked by us. Tap to open the original article."});
Object.assign(D,{"運営とDM（X・Instagramなど）でやり取りしたお店（ポスト不要）": "I've talked with the team by DM (X, Instagram, etc.) — no post needed", "このまま「申請する」を押してください。運営がDMの相手と同じアカウントか確かめて承認します。": "Just tap “Submit”. We'll check it's the same account we talked with by DM, then approve."});
Object.assign(D,{"お店の公式Instagram（分かれば）": "Shop's official Instagram (if known)", "@ユーザー名 か InstagramのURL": "@username or Instagram URL", "Instagramは @ユーザー名 か、プロフィールのURLを入れてください": "Enter the Instagram @username or profile URL"});
Object.assign(D,{"お店の公式X（分かれば）": "Shop's official X (if known)", "@ユーザー名 か XのURL": "@username or X URL", "Xは @ユーザー名 か、プロフィールのURLを入れてください": "Enter the X @username or profile URL"});
Object.assign(D,{"送った内容は運営だけが読みます。ログインしているときは、表示名とXのアカウントも運営にだけ伝わります（公開はされません）。": "Only the team reads what you send. If you're logged in, your display name and X account are shared with the team only (never made public)."});
Object.assign(D,{"美容・サロン": "Beauty & salons", "きれい運◎ 髪や爪を整えると、気分も上向きそう。": "Beauty luck ◎ A little grooming will lift your mood.", "医療・ヘルスケア": "Medical & healthcare", "治療院・ボディケア": "Therapy & body care", "いやし運◎ 体をほぐすと、運もほぐれそう。": "Healing luck ◎ Loosen up your body and your luck will follow."});
Object.assign(D,{"＋登録": "+ Add"});
Object.assign(D,{
"あそぶ・その他":"Play & more",
"検索を解除":"Clear search",
"はじめての方へ。黄色い看板「ここ！」が、JPYCを使える場所です。":"New here? Yellow “HERE!” signs are places that take JPYC.",
"検索しています…":"Searching…",
"場所を探しています。":"Looking up that place.",
"検索を解除すると、すべてのお店に戻ります。":"Clear the search to see every shop again.",
"探しています…":"Searching…",
"ログインなしでは260文字までです。長いときは短くするか、ログインして送ってください":"Without login, messages can be up to 260 characters. Shorten it, or log in to send a longer one.",
"ログインなしのときは260文字までです。":"Without login, up to 260 characters.",
"チャットは画面上の「チャット」から開けます。スタンプ帳は「🐸 スタンプ帳」からすぐ開けます（広い画面では一番上、それ以外は地図の左上）。おみくじ・わりかんは、一覧の下の「あそぶ・その他」にあります。スタンプ帳はそこからも開けます。":"Open chat from the Chat button at the top. Open the stamp book from “🐸 Stamp book” (in the top bar on a wide screen, otherwise at the top left of the map). Fortune and bill-splitting are under “Play & more”, below the list. The stamp book is there too.",
"まだ報告なし。使ったら教えてね":"No reports yet. Tell us if you pay here",
"📍 現在地から近い順":"📍 Nearest to me",
"📍 近い順で表示中":"📍 Sorted by distance",
"現在地に戻す":"Back to my location",
"近い順を解除しました":"Distance order cleared",
"Xでシェアする":"Share on X",
"🆕 新着":"🆕 New",
"✅ 最近使われた":"✅ Recently used",
"この2週間に増えたお店はありません":"No shops were added in the last 2 weeks",
"まだ使えた報告があるお店はありません":"No shops have a payment report yet",
"お試し表示なので、ひとことは保存していません":"Demo only, so the note was not saved",
"現在地の利用が許可されていません。ブラウザの設定で許可してください":"Location is blocked. Allow it in the browser settings",
"現在地の取得が時間切れになりました。もう一度お試しください":"Finding your location timed out. Please try again",
});
Object.assign(D,{"しばらく確認なし":"Not checked lately","🗓 まだ確認の記録はありません":"🗓 Not checked yet"});
PREF_JA.forEach((p,i)=>{D[p]=PREF_EN[i];D[p.replace(/[都府県]$/,"")]=PREF_EN[i]});
// 前後の空白は無視して引けるように（画面の文字は前後を詰めて照合するため）
for(const k of Object.keys(D)){const s=k.trim();if(s!==k&&!(s in D))D[s]=D[k]}
Object.assign(D,WD);

const ago=a=>a==="今日"?"today":a==="昨日"?"yesterday":a.replace(/^(\d+)日前$/,(m,n)=>n+(n==="1"?" day ago":" days ago"));

Object.assign(D,{
"メニュー":"Menu",
"メニュー（お知らせあり）":"Menu (something new)",
"楽しむ・コミュニティ":"Fun & community",
"表示・設定":"View & settings",
"このサイトについて":"About this site",
"スタンプ帳（記念SBT）":"Stamp book (commemorative SBT)",
"コミュニティ":"Community",
"サイト情報":"Site info",
"店名・エリアで探す":"Search by shop or area",
"絞り込み":"Filter",
"🏪 お店の方へ":"🏪 For shops"
});
const R=[
 [/^絞る（(\d+)）$/,"Filter ($1)"],
 [/^(\d+)件　ネットショップ・ECサイト・デジタルコンテンツなど。リンク先のURL（ドメイン）を確かめてからご利用ください。$/,"$1 shops — online stores, e-commerce sites, digital content and more. Check the link's domain before using it."],
 [/^🏪 お店へのお知らせ (\d+)件 ›$/,"🏪 Shop updates: $1 ›"],[/^まだ返信していない口コミ：(\d+)件$/,"Reviews without a reply: $1"],
 [/^💬 新しい口コミが (\d+) 件届きました$/,"💬 $1 new review(s)"],[/^🎉「ツカエタ」が (\d+) 件増えました$/,"🎉 $1 more “Paid OK”"],[/^🙁「ツカエナカッタ」が (\d+) 件増えました$/,"🙁 $1 more “Didn't work”"],
 [/^新着：地図のお店 (\d+)か所・ネットのお店 (\d+)件$/,"New: $1 on the map · $2 online"],
 [/^(\d\d:\d\d)から$/,"from $1"],[/^(\d\d:\d\d)まで$/,"until $1"],[/^出店予定の場所「(.+)」を地図で見つけられませんでした。住所や施設名で入れてください$/,"Couldn't find “$1” on the map. Enter an address or venue name"],
[/^✅ (今日|昨日|(\d+)日前)に使えた$/,(m,w,n)=>"✅ Worked "+(w==="今日"?"today":w==="昨日"?"yesterday":n+" days ago")],
[/^🏅 称号（(\d+)\/(\d+)）$/,"🏅 Titles ($1/$2)"],[/^（あと(\d+)）$/,"($1 to go)"],
[/^「(.+)」(（[^）]+）)?を地図に登録しました。$/,(m,n,p)=>`Added “${n}” to the map.`],[/^「(.+)」をネットのお店に登録しました。$/,(m,n)=>`Added “${n}” to online shops.`],
 [/^(\d\d:\d\d)まで$/,"till $1"],
 [/^新着のお知らせ（(\d+)）$/,"New shop alerts ($1)"],
 [/^次の出店予定が(\d+)件入っています。$/,(m,n)=>`${n} upcoming date${n==="1"?"":"s"} added.`],
 [/^(.+)：(\d+)か所を表示しています$/,"$1: showing $2"],
 [/^「(.+)」で (\d+) 件を表示中$/,"Showing $2 for “$1”"],
 [/^「(.+)」を検索中…$/,"Searching for “$1”…"],
 [/^「(.+)」の近くには、まだお店がありません$/,"No shops near “$1” yet"],
 [/^「(.+)」で 1 件を表示中$/,"Showing 1 for “$1”"],
 [/^使えた報告 (\d+)件$/,"$1 payment report(s)"],
 [/^使えた (\d+)$/,"Used $1"],
 [/^🆕 新着 (\d+)$/,"🆕 New $1"],
 [/^✅ 最近使われた (\d+)$/,"✅ Recently used $1"],
 [/^追加 (\d+)\/(\d+)$/,"Added $1/$2"],
 [/^最近使われた日: (\d+)\/(\d+)$/,"Last used: $1/$2"],
 [/^(.+)のお店は、いまはありません$/,"No shops for $1 right now"],
 [/^ほか(\d+)件$/,"$1 more"],
 [/^🔔 新着のお知らせ（(\d+)）$/,"🔔 New shop alerts ($1)"],
 [/^(\d+)つの都道府県を見守り中です。$/,(m,n)=>`Watching ${n} prefecture${n==="1"?"":"s"}.`],
 [/^いちばん近いお店へ（(.+)）$/,"Go to the nearest shop ($1)"],
 [/^🆕 新しいお店が (\d+) 件！$/,(m,n)=>`🆕 ${n} new shop${n==="1"?"":"s"}!`],
 [/^(.+)に新しいお店ができたら、お知らせします$/,(m,p)=>`We'll let you know when a new shop opens in ${D[p]||p}`],
 [/^「ツカエタ」(\d+)件（登録 (.+)）$/,"$1 paid with JPYC (listed $2)"],
 [/^(\w+)で払えるお店：(\d+)か所（受け取りチェーンが登録されているお店だけ）$/,"Shops accepting $1: $2 (only shops that listed their chain)"],
 [/^(\w+)で払えると登録されたお店は、まだありません$/,"No shops have listed $1 yet"],
 [/^(.+)：(\d+)か所を表示しています（もう一度押すと元に戻ります）$/,"$1: showing $2 (tap again to reset)"],
 [/^(.+)のお店は、いまはありません（もう一度押すと元に戻ります）$/,"No shops for $1 right now (tap again to reset)"],
 [/^(.+)のお店を見る（(\d+)か所）$/,(m,c,n)=>`See ${D[c]||c} shops (${n})`],
 [/^(\d+)月のミッション$/,(m,n)=>`Mission for ${["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+n]}`],
 [/^これまでの達成：(\d+)回$/,"Completed so far: $1"],
 [/^（全部で(\d+)個）$/,"($1 in total)"],
 [/^臨時休業中（(\d+\/\d+)まで）$/,"Temporarily closed (until $1)"],
 [/^〜(\d+\/\d+) お休み$/,"Closed until $1"],
 [/^営業中・(翌)?(\d{1,2}:\d\d)まで$/,(m,n,t)=>`Open · until ${t}${n?" (next day)":""}`],
 [/^準備中・(\d{1,2}:\d\d)から$/,"Closed · opens $1"],
 [/^(\d\d:\d\d〜\d\d:\d\d)?\s*(?:／\s*定休日：([日月火水木金土・]+))?$/,(m,h,c)=>m?[h||"",c?(h?"/ ":"")+"Closed "+c.split("・").map(x=>WD[x]).join(", "):""].join(" ").trim():null],
 [/^最後に「ツカエタ」：(\d+\/\d+)（(.+)）$/,(m,d,a)=>`Last paid with JPYC: ${d} (${ago(a)})`],
 [/^まだ「ツカエタ」はありません（登録 ?(.*)）$/,"No payment reports yet (added $1)"],
 [/^写真を見る（(X|Instagram)）$/,"View photo ($1)"],
 [/^（(\d+\/\d+)まで）$/,"(until $1)"],
 [/^移動販売・(\d\d:\d\d)まで ここで営業中$/,"Food truck · open here until $1"],
 [/^移動販売・(\d\d:\d\d)まで営業中$/,"Food truck · open until $1"],
 [/^〜(\d\d:\d\d) JPYC OK$/,"till $1 JPYC OK"],
 [/^(\d+)時間$/,"$1 h"],
 [/^ツカエタ (\d+)$/,"Paid OK $1"],
 [/^ツカエナカッタ (\d+)$/,"Didn't work $1"],
 [/^登録 ([\d/]+)(\s*・)?$/,"Added $1$2"],
 [/^ここから (.+)$/,"$1 away"],
 [/^(\d+)都道府県＋ネット(\d+)店でJPYCがツカエル！$/,(m,n,k)=>`JPYC accepted in ${n} prefecture${n==="1"?"":"s"} + ${k} online shop${k==="1"?"":"s"}!`],
 [/^ネット(\d+)店でJPYCがツカエル！$/,(m,k)=>`JPYC accepted at ${k} online shop${k==="1"?"":"s"}!`],
 [/^(\d+)都道府県でJPYCがツカエル！$/,(m,n)=>`JPYC accepted in ${n} prefecture${n==="1"?"":"s"}!`],
 [/^「(.+)」へのお支払い先$/,"Pay to “$1”"],
 [/^受け取れるチェーン：(.*)$/,(m,r)=>"Accepted chains: "+(r==="お店の人に確認してください"?"please ask the shop":r.split("・").join(", "))],
 [/^「(.+)」について管理者に知らせます。$/,"Tell the admin about “$1”."],
 [/^このウォレット（(.+)）で受け取る$/,"Receive with this wallet ($1)"],
 [/^3km以内に (\d+) か所あります$/,"$1 spot(s) within 3 km"],
 [/^(\d\d:\d\d)まで「営業中」にしました$/,"Marked as open until $1"],
 [/^Googleでログインできませんでした（(.+)）$/,"Couldn't log in with Google ($1)"],
 [/^メッセージ：(.+)$/,"Message: $1"],
 [/^（(.+) 店主）$/,"(owner of $1)"],
 [/^電波が弱いため、(\d+\/\d+) (\d\d:\d\d) 時点の情報を表示しています。$/,"Weak signal: showing saved info from $1 $2."],
 [/^「(.+)」の看板が (\d+) か所あります$/,"$2 spots match “$1”"],
 [/^ネットのお店に (\d+) 件あります$/,"$1 online shop(s) match"],[/^オンラインに (\d+) 件あります$/,"$1 online shop(s)"],
 [/^今オンライン (\d+)人$/,"Online now: $1"],
 [/^「(.+)」グループへの招待です（JPYCツカエルMAP）$/,"Invitation to the “$1” group (JPYC Map)"],
 [/^もっと見る（残り (\d+) 件）$/,"Show more ($1 left)"],
 [/^✅ ツカエタ (\d+)$/,"✅ Paid OK $1"],
 [/^「(.+)」を登録済みです。$/,"“$1” is listed."],
 [/^(0x[0-9a-fA-F]{4}…[0-9a-fA-F]{4}) でログイン中です。$/,"Logged in as $1."],
 [/^(.+) の掲示板$/,"$1 · board"],
 [/^(.+) の店主$/,"Owner of $1"],
];
Object.assign(D,{"最終確認日":"Last checked date","お店ごとに「最終確認」の日付が出ます。「ツカエタ」の報告や、お店の情報を直して保存した日がつきます。情報の新しさが一目でわかります。":"Each shop now shows a “last checked” date: the latest payment report or the day its info was updated and saved. You can see at a glance how fresh the info is.","今月増えたお店":"Shops added this month","一覧の上に、今月新しく載ったお店の数を出しています。":"The top of the list shows how many shops were added this month."});
Object.assign(D,{"住所は1か所にしてください。キッチンカー・移動販売なら、下の「移動販売」にチェックすると、エリア（例：東京・埼玉）のままや空欄でも登録できます": "Please enter one address. For a food truck or mobile shop, check “Mobile shop” below and you can leave it blank or enter an area (e.g. Tokyo, Saitama).", "🚚 キッチンカー・移動販売は、下の「移動販売」にチェックすると住所なしで登録できます": "🚚 Food trucks and mobile shops can be added without an address: check “Mobile shop” below.", "住所（移動販売は空欄・エリアでもOK）": "Address (optional for mobile shops; an area is fine)", "移動販売（出店場所は日によって変わります）": "Mobile shop (location changes by day)", "移動販売は、下の「＋ 出店予定を追加」で出店場所を1つ入れるか、「📍 今いる場所」を押すか、地図で看板を置いてください": "For a mobile shop, add one location with “＋ Add a scheduled stop” below, tap “📍 Current location”, or place the pin on the map."});
R.unshift([/^「(.+)」の住所ですが、見つかった場所は(.+)でした。市区町村から書いてみてください$/,(m,a,b)=>`The address says ${D[a]||a}, but the place found was in ${D[b]||b}. Try writing it starting from the city.`]);
Object.assign(D,{"🧪 実証実験は終了しました":"🧪 This trial has ended","期間が終わると、このお店は地図に出なくなります":"When the trial ends, this shop disappears from the map","🧪 終了":"🧪 Ended","🧪 実証実験・期間限定（終わる日を決める）":"🧪 Trial / limited time (set an end date)","JPYCが使える最後の日":"Last day JPYC is accepted","実証実験の最後の日を入れてください":"Enter the last day of the trial","実証実験の最後の日は、今日以降の日付にしてください":"The last day of the trial must be today or later","実証実験の最後の日は、2年以内にしてください":"The last day of the trial must be within 2 years"});
R.unshift([/^🧪 実証実験・(\d+\/\d+)まで$/,"🧪 Trial until $1"],[/^🧪 〜(\d+\/\d+)$/,"🧪 until $1"]);
Object.assign(D,{"実証実験のお店": "Trial shops", "期間限定で使えるお店は「🧪 実証実験・○/○まで」と出ます。期間が終わると、地図から自動で消えます。": "Shops accepting JPYC for a limited time show “🧪 Trial until M/D”. They disappear from the map automatically when the trial ends.", "「ツカエタ」のお店が上に": "Shops with “Paid!” first", "一覧は、最近「ツカエタ」があったお店から順に並ぶようになりました。": "The list now shows shops with recent “Paid with JPYC” reports first.", "カテゴリ「美容・サロン」": "New category: Beauty & salons", "美容室・理容室・ネイル・エステなどのカテゴリを追加しました。": "Added a category for hair salons, barbers, nail and beauty salons.", "キッチンカーは住所なしでOK": "Food trucks: no address needed", "「移動販売」にチェックすると、住所は空欄やエリア（東京・埼玉など）のままで登録できます。看板は出店予定の場所に立ちます。": "Check “Mobile shop” and you can leave the address blank or enter an area. The pin goes to the scheduled stop.", "住所の確認": "Address check", "住所と、地図で見つかった場所の都道府県が違うときは、お知らせが出るようにしました。": "You now get a notice when the address and the place found on the map are in different prefectures.", "2026年12月15日": "Dec 15, 2026"});
Object.assign(D,{"🧪 実証実験のお店": "🧪 Trial shops", "✅ 「ツカエタ」のお店が上に": "✅ Shops with “Paid!” first", "💇 カテゴリ「美容・サロン」": "💇 New category: Beauty & salons", "🚚 キッチンカーは住所なしでOK": "🚚 Food trucks: no address needed", "📍 住所の確認": "📍 Address check", "🗓 最終確認日": "🗓 Last checked date", "📈 今月増えたお店": "📈 Shops added this month"});
R.unshift([/^(\d+)件$/,(m,n)=>n==="1"?"1 item":n+" items"]);
Object.assign(D,{"出店場所の名前（例：イオンモール川口 駐車場）": "Place name (e.g. AEON Mall Kawaguchi parking lot)", "住所（例：埼玉県川口市安行領根岸3180）": "Address (e.g. 3180 Angyo-ryonegishi, Kawaguchi, Saitama)", "出店場所の名前": "Place name", "出店場所の住所": "Place address", "出店予定は、日付・営業時間（始まりと終わり）・場所（名前か住所）を入れてください": "For each scheduled stop, enter the date, hours (start and end) and the place (name or address)."});
R.unshift([/^出店予定の場所「(.+)」を地図で見つけられませんでした。住所を入れてみてください$/,"Couldn’t find “$1” on the map. Try entering the address."]);
Object.assign(D,{"📝 前回の入力の続きです":"📝 Restored your last input","消して最初から":"Clear and start over"});
Object.assign(D,{"🌅 移動販売は朝から表示": "🌅 Mobile shops show from the morning", "移動販売は朝から表示": "Mobile shops show from the morning", "出店の日は朝6時から、営業時間つきで地図に「🚚 移動販売」と出ます。": "On the day, “🚚 Mobile shop” shows on the map with its hours from 6 a.m."});
Object.assign(D,{"🌅 出店の日は、朝6時から営業時間つきで地図に「🚚 移動販売」と出ます。": "🌅 On days it's out, it shows on the map as “🚚 Mobile shop” with its hours from 6 a.m."});
R.unshift([/^ほか(\d+)件を見る$/,"Show $1 more"]);
Object.assign(D,{"📅 出店予定を編集": "📅 Edit schedule", "⧉ 1週間後にコピー": "⧉ Copy to next week", "同じ時間・場所で1週間後の予定を作る": "Make the same stop one week later", "日付・時間・場所を入れて「保存する」を押してください（3か月先まで・30件まで）。「⧉ 1週間後にコピー」で、同じ時間・場所の次の週の予定をすぐ作れます。当日の朝6時から、営業時間つきで地図に出ます。": "Enter date, time and place, then tap “Save” (up to 3 months ahead, 30 stops). “⧉ Copy to next week” makes the same stop a week later. On the day it shows on the map with its hours from 6 a.m.", "出店予定を空にしました": "Schedule cleared", "保存しています…": "Saving…"});
R.unshift([/^出店予定を保存しました（(\d+)件）$/,"Schedule saved ($1)"]);
Object.assign(D,{"📅 出店予定だけをかんたん編集": "📅 Quick schedule editing", "出店予定だけをかんたん編集": "Quick schedule editing", "移動販売のお店は、看板の「📅 出店予定を編集」から予定だけを直せます。「⧉ 1週間後にコピー」で毎週の予定もすぐ作れます。": "Mobile shops can edit just their schedule with “📅 Edit schedule” on the shop card. “⧉ Copy to next week” makes weekly stops quickly."});
R.unshift([/^🗓 (今日|昨日|\d+日前)に?更新$/,(m,a)=>"🗓 Info updated "+ago(a)]);
Object.assign(D,{"📲 出店予定は、お店のアプリから自動で反映しています。": "📲 The schedule is updated automatically from the shop's own app.", "📲 このお店の出店予定は、お店のアプリから自動で反映しています（ここでの入力は不要です）。": "📲 This shop's schedule comes automatically from its own app (no need to enter it here).", "時間はお店のアプリで": "See the shop's app for hours", "本日出店": "Here today"});
Object.assign(D,{"くわしく（口コミ・お店の情報）":"Details (reviews & shop info)"});
Object.assign(D,{"🤝 店主のおすすめ": "🤝 Owner's picks", "店主のおすすめ": "Owner's picks", "🤝 おすすめのお店を選ぶ": "🤝 Choose shops to recommend", "🤝 おすすめのお店": "🤝 Recommended shops", "お付き合いのあるお店や、好きなお店を3つまで紹介できます。このお店の看板に「店主のおすすめ」として出ます。地図のお店もネットのお店も選べます。": "Recommend up to 3 shops you know or love. They appear on this shop's card as “Owner's picks”. Map shops and online shops are both OK.", "選んだお店": "Selected", "お店を探す": "Find a shop", "店名や地名": "Shop or place name", "まだ選ばれていません。": "Nothing selected yet.", "店名や地名を入れると、候補が出ます。": "Type a shop or place name to see matches.", "見つかりませんでした。": "No matches.", "（見つかりません）": "(not found)", "ネット": "Online", "おすすめのお店を外しました": "Recommendations removed", "オーナー確認済みのお店は、ほかのJPYCのお店を3つまで看板で紹介できるようになりました。お店とお店の縁を、お客さんにもつなげます。看板の「🤝 おすすめのお店を選ぶ」から選べます。": "Verified shop owners can now recommend up to 3 other JPYC shops on their card, sharing the ties between shops with customers. Use “🤝 Choose shops to recommend” on the card."});R.unshift([/^おすすめのお店を保存しました（(\d+)件）$/,"Saved $1 recommended shop(s)"]);
Object.assign(D,{"🤝 ツカエルMAPの想い": "🤝 What we believe", "ツカエルMAPの想い": "What we believe", "お客さんとお店、お客さんとお客さん、お店とお店。JPYCをきっかけに生まれる縁を、ぜんぶつなげる地図をめざしています。「≡ メニュー」の「🤝 ツカエルMAPの想い」から読めます。": "Customers and shops, customers and customers, shops and shops: we want this map to connect every tie that JPYC brings about. Read more from “🤝 What we believe” in the menu."});
Object.assign(D,{"JPYCで、縁がつながる地図": "A map where JPYC connects people", "「ツカエタ」のひと押しが、次の縁になるよ。": "Every “It worked!” tap makes the next connection.", "ツカエルMAPは、JPYCが使えるお店を探すだけの地図ではありません。": "Tsukaeru MAP is more than a map for finding shops that take JPYC.", "🙋🤝🏪 お客さんとお店": "🙋🤝🏪 Customers and shops", "🙋🤝🙋 お客さんとお客さん": "🙋🤝🙋 Customers and customers", "🏪🤝🏪 お店とお店": "🏪🤝🏪 Shops and shops", "JPYCをきっかけに生まれる縁を、ぜんぶつなげる場所をめざしています。": "We want to connect every tie that JPYC brings about.", "🤝 想いを読む ›": "🤝 Read our story ›", "たたむ": "Fold", "ひらく": "Open", "やあ、BOくんだよ。ここは「JPYCで、縁がつながる地図」。押すたびに、豆知識や使い方のコツを話すよ。": "Hi, I'm BO! This is “a map where JPYC connects people”. Tap me for JPYC tips.", "ツカエルMAPは、お客さんとお店、お客さんどうし、お店どうしが、JPYCの縁でつながる地図だよ。": "Tsukaeru MAP connects customers and shops, customers with each other, and shops with each other through JPYC.", "トップに「縁がつながる地図」": "“A map that connects” on the top page", "一覧のいちばん上に、ツカエルMAPの想いを出しました。「たたむ」で小さくできます。": "Our story now sits at the top of the list. Tap “Fold” to make it small."});
Object.assign(D,{"いまアクセスが集中していて、記録できませんでした。夕方5時ごろ以降に、もう一度押してください": "Too busy right now, so this wasn't saved. Please try again after about 5 p.m. Japan time."});
Object.assign(D,{"🛍️ ネット": "🛍️ Online", "ありがとうございます！スタンプ帳にスタンプが1つたまりました": "Thank you! You got a stamp in your stamp book.", "ネットのお店もスタンプに": "Online shops count as stamps", "ネットのお店で押した「ツカエタ」も、スタンプ帳・称号・記念SBTの数に入るようになりました。": "“It worked!” on online shops now counts toward your stamp book, titles and commemorative SBTs."});
Object.assign(D,{"いまアクセスが集中していて、申請を受け付けられませんでした。夕方5時ごろ以降に、もう一度お試しください": "Too busy right now, so we couldn't take your application. Please try again after about 5 p.m. Japan time."});
Object.assign(D,{"地図を軽く": "A lighter map", "地図やお店の一覧を、前より少ない通信で読むようにしました。開くのが速くなり、たくさんの人が見ても止まりにくくなります。": "The map and shop list now load with less data, so they open faster and hold up better when many people visit."});
Object.assign(D,{"💡 お店見つけた！（ログイン不要）": "💡 Found a shop! (no login needed)", "あそぶ・その他": "Play & more", "🎴 おみくじ": "🎴 Fortune", "💴 JPYCわりかん（集金）": "💴 JPYC Warikan (collect money)", "📣 このサイトをみんなに知らせる": "📣 Tell others about this site", "📲 ホーム画面に追加": "📲 Add to Home Screen", "メニューにまとめました": "Moved into the menu", "一覧にあった「コミュニティ」「あそぶ・その他」を、右上の「≡ メニュー」に移しました。一覧はお店だけになり、すっきり見られます。": "“Community” and “Play & more” moved from the list to the ≡ Menu, so the list now shows just shops.", "「ツカエタ」のひとことが「≡ メニュー」から見られます。": "See “It worked!” notes from the ≡ Menu."});
Object.assign(D,{"申請ありがとうございました。Polygonのウォレットで、Frog BOのバッジが届いているか見てみてね。": "Thanks for applying! Check your Polygon wallet for your Frog BO badge."});R.unshift([/^🎉 記念SBT（(.+)）を配布しました！$/,"🎉 Your commemorative SBT ($1) has been sent!"],[/^🎉 記念SBT（(.+)）を配布しました！スタンプ帳で見られます$/,"🎉 Your commemorative SBT ($1) has been sent! See your stamp book."]);
Object.assign(D,{"記念SBTのお知らせ": "SBT delivery notice", "記念SBTを申請した人に、配布したことをスタンプ帳とひとことでお知らせするようにしました。": "People who applied for a commemorative SBT now get a notice in their stamp book when it's sent."});
Object.assign(D,{"時計と訪問カウンター": "Clock and visitor counter", "地図の右上に、今の日時と、今日・昨日・これまでに訪れた人の数を出しました（同じ端末は1日1回だけ数えます。目安です）。": "The map now shows the current time and visitors today, yesterday and in total at the top right (each device counts once a day; it's a rough guide)."});R.unshift([/^👀 今日 (\d+)・昨日 (\d+)・合計 (\d+)$/,"👀 Today $1 · Yesterday $2 · Total $3"]);
Object.assign(D,{"🎁 記念SBTを申請する": "🎁 Apply for the commemorative SBT", "記念SBTの申請に気づきやすく": "Easier to notice SBT applications", "ツカエタを押して記念SBTの条件に届いたとき、その場で「記念SBTを申請する」ボタンが出るようにしました。": "When an “It worked!” tap makes you eligible for a commemorative SBT, an “Apply” button now appears right away."});R.unshift([/^🎁 (.+)の記念SBTを申請できます！$/,"🎁 You can apply for the $1 commemorative SBT!"]);
Object.assign(D,{"お店が増えたらお知らせ": "Alert me about new shops", "🔔 お店が増えたらお知らせ": "🔔 Alert me about new shops", "🔔 選んだ県にお店が増えたらお知らせ": "🔔 Alert me when shops open in my prefectures", "「新着」をひとつに": "One place for “New”", "使われた・チェーン": "Used & chains", "「最近使われた」、Polygon・Ethereum・Avalanche・Kaia で絞り込めます。": "Filter by “Recently used” and by Polygon, Ethereum, Avalanche or Kaia.", "新しいお店は、一覧の上の「🆕 新着」と、地図の「絞る」の「新着」で見られます。都道府県を選んでおく通知は「🔔 お店が増えたらお知らせ」という名前にしました。": "See new shops from “🆕 New” above the list or “New” in the map filter. The prefecture alert is now called “🔔 Alert me about new shops”."});R.unshift([/^お店が増えたらお知らせ（(\d+)）$/,"Alert me about new shops ($1)"]);
Object.assign(D,{"看板をすっきり": "A simpler shop card", "看板には、場所・払い方・ツカエタ・経路だけを出すようにしました。口コミやお店の情報は「くわしく」の中にあります。": "The shop card now shows just the place, how to pay, “Paid!” and directions. Reviews and shop info are under “Details”.", "✨ 看板をすっきり": "✨ A simpler shop card", "お店のアプリと連携": "Linked with shop apps", "キッチンカーのアプリで公開されている出店予定を、自動で地図に出せるようになりました（まずは、おにぎり屋かなたけさん）。": "Schedules published in a food truck's own app now appear on the map automatically (first: Onigiri-ya Kanatake).", "📲 お店のアプリと連携": "📲 Linked with shop apps", "移動販売の看板": "Food truck pins", "決まった場所がないキッチンカーは、出店の日だけ出店場所に出ます。一覧から開くと、次の出店場所で看板が開きます。": "Food trucks without a fixed place show only on their days, at that day's stop. From the list, the card opens at the next stop.", "🗺️ 移動販売の看板": "🗺️ Food truck pins", "入力が消えない": "Your input is kept", "登録フォームの入力は、自動で下書きとして残ります。閉じてしまっても、開き直せば続きから入力できます。": "What you type in the form is saved as a draft. If you close it, open it again to continue.", "📝 入力が消えない": "📝 Your input is kept", "時刻は「時」「分」で選択": "Pick hours and minutes", "営業時間や出店時間は、00〜23時・00〜59分から選べます。": "Opening and stop times are picked from 00–23 hours and 00–59 minutes.", "⏰ 時刻は「時」「分」で選択": "⏰ Pick hours and minutes"});
R.unshift([/^(\d+)件登録しました（(\d+)件は近くに同じお店があるので外しました）$/,"Added $1 ($2 skipped: same shop already nearby)"]);
Object.assign(D,{"📲 お店のアプリで時間・最新を見る": "📲 See hours & latest in the shop's app", "🚚 今日は出店日です（場所は下の予定）": "🚚 Out today (see the place below)"});
Object.assign(D,{"📲 お店のアプリ（App Store）":"📲 Shop app (App Store)"});
Object.assign(D,{"🚚 今日は出店日（時間はお店のアプリで）": "🚚 Out today (see the shop's app for hours)", "今日は出店日": "Out today", "お休み": "Off today"});
Object.assign(D,{});
R.unshift([/^🗓 最終確認：(\d+\/\d+)（(.+)・(ツカエタ|情報の更新|登録)）$/,(m,d,a,k)=>`🗓 Last checked: ${d} (${ago(a)}, ${k==="ツカエタ"?"paid with JPYC":k==="情報の更新"?"info updated":"listed"})`],[/^🗓 (今日|昨日|\d+日前)に確認$/,(m,a)=>"🗓 Checked "+ago(a)],[/^今月 \+(\d+)店$/,"+$1 this month"]);
Object.assign(D,{"2026年12月17日":"Dec 17, 2026","カエルBOの記念SBT":"Frog BO's commemorative SBT","🏅 カエルBOの記念SBT":"🏅 Frog BO's commemorative SBT","「スタンプ帳」から、カエルBOの記念SBT（ブロンズ：1店舗／シルバー：3店舗／ゴールド：5店舗）を申請できるようになりました。Polygon上の譲渡できない記念トークンで、申請すると運営から順にお届けします。":"You can now apply from the stamp book for Frog BO's commemorative SBT — Bronze for 1 shop, Silver for 3, and Gold for 5. It's a non-transferable keepsake token on Polygon. After you apply, the team sends them out in turn."});
Object.assign(D,{
"🐸 Frog BO 記念SBT":"🐸 Frog BO commemorative SBT",
"お店でツカエタした数に応じて、Polygonの記念SBT（譲渡できないバッジ）を申請できます。届くのは無料で、月1〜2回のまとめて配布です。":"Claim a non-transferable commemorative badge (SBT) on Polygon based on how many shops you've paid at. Airdrops are free and sent in batches once or twice a month.",
"ブロンズ":"Bronze","シルバー":"Silver","ゴールド":"Gold",
"初ツカエタ・1店舗":"First payment · 1 shop","旅人・3店舗":"Traveler · 3 shops","開拓マスター・5店舗":"Trailblazer · 5 shops",
"未達成":"Locked","申請できる":"Ready to claim","申請済み":"Claimed","配布済み":"Sent",
"あと1店舗でブロンズ（初ツカエタ）":"1 more shop for Bronze (first payment)",
"ブロンズ達成。あと2店舗でシルバー（旅人）":"Bronze unlocked. 2 more shops for Silver (traveler)",
"ブロンズ達成。あと1店舗でシルバー（旅人）":"Bronze unlocked. 1 more shop for Silver (traveler)",
"シルバー達成。あと2店舗でゴールド（開拓マスター）":"Silver unlocked. 2 more shops for Gold (trailblazer)",
"シルバー達成。あと1店舗でゴールド（開拓マスター）":"Silver unlocked. 1 more shop for Gold (trailblazer)",
"ゴールド（開拓マスター）まで到達しました":"You've reached Gold (trailblazer)",
"🎁 記念SBTを申請する":"🎁 Claim commemorative SBT",
"記念SBTを申請":"Claim commemorative SBT",
"届いた階級を選んで、受け取るPolygonのウォレットを入れてください。新しく届いた階級は、まとめて申請できます。":"Pick the tiers you've unlocked and enter the Polygon wallet that should receive them. Newly unlocked tiers can be claimed together.",
"申請する階級":"Tiers to claim",
"ブロンズ（初ツカエタ・1店舗）":"Bronze (first payment · 1 shop)",
"シルバー（旅人・3店舗）":"Silver (traveler · 3 shops)",
"ゴールド（開拓マスター・5店舗）":"Gold (trailblazer · 5 shops)",
"Polygonのウォレットアドレス *":"Polygon wallet address *",
"0x ではじまる42文字":"42 characters starting with 0x",
"ニックネーム / X（任意）":"Nickname / X (optional)",
"例：@handle":"e.g. @handle",
"このSBTは譲渡できません（ソウルバウンド）。ふだん使っている、Polygonに対応したウォレットアドレスを入れてください。別の人に送ることはできません。配布は無料で、月1〜2回まとめて行います。":"This SBT cannot be transferred (it is soulbound). Enter the Polygon-compatible wallet you usually use. It cannot be sent to someone else. Airdrops are free and sent together once or twice a month.",
"ウォレットアドレスは 0x ではじまる42文字（0xと16進数40桁）で入れてください":"Enter a wallet address of 42 characters: 0x followed by 40 hex digits",
"申請する階級を選んでください":"Choose a tier to claim",
"ログインしてから申請してください":"Log in before claiming",
"ツカエタの数がまだ足りないようです。少し待ってからもう一度お試しください":"It looks like you don't have enough stamps yet. Wait a moment and try again",
"しばらくしてからもう一度お試しください":"Please try again in a little while",
"申請を送れませんでした。時間をおいてもう一度お試しください":"Couldn't send the claim. Please try again later",
"今は申請を受け付けていません":"Claims aren't open right now",
"申請を受け付けました。月1〜2回のまとめて配布で、このウォレットに届きます。":"Claim received. It will arrive at this wallet in a free batch, once or twice a month.",
"この階級は、このアカウントかこのアドレスですでに申請済みです。":"This tier was already claimed for this account or address.",
"見本なので送信はしていません。本番ではこのまま申請が届きます。":"This is a sample, so nothing was sent. On the live site the claim would be received.",
"申請できる階級はありません":"No tier is ready to claim",
"ログインして、お店で「ツカエタ」を押すと、ここにスタンプがたまるよ。いっしょに回ろう！":"Log in and tap “Paid OK” at a shop to collect stamps here. Let's go together!",
"ログインしてはじめる":"Log in to start",
"申請できる記念SBTがあります":"A commemorative SBT is ready to claim",
"あと1軒でブロンズSBT🐸":"1 shop to Bronze SBT🐸",
"ブロンズSBT達成🐸 あと2軒でシルバーSBT":"Bronze SBT unlocked🐸 — 2 shops to Silver",
"あと1軒でシルバーSBT🐸":"1 shop to Silver SBT🐸",
"シルバーSBT達成🐸！あと2軒でゴールド":"Silver SBT unlocked🐸! 2 shops to Gold",
"あと1軒でゴールドSBT🐸":"1 shop to Gold SBT🐸",
"ゴールドSBT達成🐸（全3種コンプリート！）":"Gold SBT unlocked🐸 (all 3 complete!)"
});
Object.assign(D,{
"まだ使えますか？":"Still work here?",
"🏪 このお店の方へ（管理する）":"🏪 For the shop (manage)",
"✏️ 情報が古い？修正を教える":"✏️ Out of date? Suggest a fix",
"情報の修正":"Suggest a fix",
"送信する":"Send",
"「🏪 このお店の方へ（管理する）」を押す":"Tap “🏪 For the shop (manage)”"
});
Object.assign(D,{
"店頭POPを作る":"Make a counter sign",
"レジや入口に置くA5です。家のプリンタや、コンビニのネットプリントで刷れます。":"An A5 sign for the counter. Print it at home or at a convenience-store print service.",
"🖼️ 画像で保存（PNG）":"🖼️ Save as PNG",
"🖨️ そのまま印刷":"🖨️ Print",
"店頭POPの見本":"Counter sign preview",
"画像を保存しました":"Image saved",
"画像を保存できませんでした":"Couldn't save the image",
"印刷画面を開けませんでした":"Couldn't open the print view",
"このお店のPOPは作れません":"Can't make a sign for this shop",
"POPを描けませんでした":"Couldn't draw the sign",
"🔍 鮮度・リンク切れチェック（要確認リスト）":"🔍 Freshness and broken links",
"お店のサイトとSNSを、掲載中のURLだけまとめて確かめます。403やタイムアウトは、切れたとはみなしません。":"Checks only the websites and social links already on the map. A 403 or a timeout is not treated as a dead link.",
"URLリンク切れを一括チェック":"Check all shop links",
"チェック中…":"Checking…",
"要確認の店はありません。":"Nothing needs a look.",
"リンクを確認できませんでした。時間をおいてもう一度お試しください。":"Couldn't check the links. Please try again in a moment.","運営のアカウントでログインしてから、もう一度お試しください。":"Log in with an admin account, then try again.",
"見本の結果です（保存はされません）。":"Sample results (nothing is saved).",
"この店を開く":"Open this shop",
"60日以上、確認も更新もありません":"No confirmation or update for over 60 days",
"要目視確認（アクセス制限・タイムアウト）":"Check by eye (blocked or timed out)",
"リンク切れ（届かない）":"Broken link (unreachable)",
"リンク切れ（404）":"Broken link (404)",
"リンク切れ（410）":"Broken link (410)",
"サイト":"Website"
});
R.unshift(
[/^チェック中… (\d+) \/ (\d+)$/,"Checking… $1 / $2"],
[/^正常 (\d+)件 \/ リンク切れ (\d+)件 \/ 要目視確認 (\d+)件$/,"OK $1 / broken $2 / check by eye $3"],
[/^リンク切れ（(\d+)）$/,"Broken link ($1)"]
);
R.unshift(
[/^✅ 最終利用 (今日|昨日|\d+日前)$/,(m,a)=>"✅ Last used "+ago(a)],
[/^🗓 確認 (\d+\/\d+)$/,"🗓 Checked $1"],
[/^🗓 登録 (\d+\/\d+)$/,"🗓 Listed $1"],
[/^✅ 使えた (\d+)$/,"✅ Used $1"],
[/^「(.+)」の情報を直す点を、管理者に知らせます。$/,"Tell the admin what to fix about “$1”."]
);
function tr(s){
  const k=String(s).trim();if(!k||!/[\u3000-\u9fff\uff00-\uffef]/.test(k))return null;
  const KO=lang==="ko"&&window.I18N_KO,DD=KO?KO.D:D,RR=KO?KO.R:R;
  let v=DD[k];
  if(v===undefined)for(const [re,f] of RR){const m=k.match(re);if(m){v=typeof f==="function"?f(...m):k.replace(re,f);break}}
  if(v===undefined||v===null)return null;
  return s.replace(k,v);
}
// 払い方での絞り込み・地図の「絞る」メニュー
Object.assign(D,{"すべての払い方":"All payment methods"});
Object.assign(D,{"運営：GIULIA（JPYCツカエルMAP運営）":"Operator: GIULIA (JPYC Tsukaeru MAP)","カテゴリ：":"Category: ","払い方：その他":"Payment: Other"});
// 本文 → 英訳 で置き換え、元の日本語は覚えておく
const H={
 payHint:'<span class="vtag">Verified</span> The person who added this spot proved they own this address by signing with their wallet.<br>Before sending, check with the shop that the <b>token is JPYC</b>, the <b>chain</b> is right, and the <b>amount</b>. Transfers cannot be undone.',
 payOff:'Only spots added after <b>logging in with a wallet</b> can show a payment QR (only a verified address can be listed, to prevent impersonation).',
 help:'<h2 class="dela" id="hpT">How to use</h2><div class="boGuide"><img src="bo-guide.webp" alt="BO-kun showing the map on a phone" width="110" height="112" loading="lazy"><p class="say">I\'ll guide you to shops that take JPYC on the map!</p></div>\n    <p class="hint">A community map of places in Japan where you can pay with JPYC (a Japanese yen stablecoin). No login needed to browse.<br><small class="disc">※ This service (its content and works) is not official content of JPYC Inc.<br>※ &quot;JPYC&quot; is a stablecoin provided by JPYC Inc.<br>※ JPYC and the JPYC logo are registered trademarks of JPYC Inc.</small></p>\n    <ol class="hpQ"><li>Tap a yellow “<b>HERE!</b>” sign on the map</li><li>Pay with JPYC at the shop</li><li>Tap “<b>Paid OK</b>”</li></ol><p class="hint small">Open the sections below for details.</p>\n<details class="hpD"><summary>🔍 Find places</summary>\n    <ul><li>Yellow “HERE!” signs on the map are places that accept JPYC. Tap one for details.</li>\n    <li>Type a shop name, address or place in the search box to jump there. The list filters to that search.</li>\n    <li>Open chat, the stamp book and new-shop alerts from <b>≡ Menu</b> → Fun & community, at the top right. After you tap “Paid with JPYC”, the stamp book is right there too. Fortune and bill-splitting stay under “Play & more”, below the list.</li>\n    <li>Use “<b>🔍 Filter</b>” at the top left of the map to pick “Open now”, “Campaign”, “Upcoming dates”, “Favorites” or “New” and show only matching signs. Tap it again to reset.</li>\n    <li>When you zoom out, signs turn into small yellow markers. Zoom in to see the full signs again.</li>\n    <li>“Show list” → “🔍 Filter” lets you filter by prefecture, category and accepted chain (e.g. Polygon).</li>\n    <li>“📍 Near me” sorts shops by distance from where you are.</li>\n    <li>Tapping a sign first shows the essentials (how to pay, Paid OK, directions). Tap “<b>＋More</b>” for the board, Google Maps, sharing and more.</li>\n    <li>Tap ☆ on a sign to add it to <b>Favorites</b> (saved on this device).</li>\n    <li>Pick prefectures in <b>≡ Menu</b> → “<b>🔔 New shop alerts</b>”, and BO-kun tells you about new shops there the next time you open the site.</li>\n    <li>Tap the logo at the top left any time to go back to the start.</li></ul></details>\n<details class="hpD"><summary>💴 Pay & go</summary>\n    <ul><li>Shops with “<b>Pay with JPYC (QR)</b>” show a QR you can scan with your wallet. Check the token, chain and amount with the staff before sending. Transfers can\'t be undone.</li>\n    <li>“<b>Directions</b>” opens your map app with a route.</li>\n    <li>Tap “<b>Paid with JPYC</b>” if it worked, or “<b>Couldn\'t pay</b>” if it didn\'t. It helps the next visitor.</li></ul></details>\n<details class="hpD"><summary>🧘 Fun with BO</summary>\n    <ul><li>Each “Paid with JPYC” adds a stamp to your <b>stamp book</b>. Your title goes up with the number of shops, and prefectures turn red on the <b>conquest map</b>. There\'s a monthly mission too.</li>\n    <li>Your first “Paid with JPYC” earns a <b>first-time certificate</b> you can save and share on X.</li>\n    <li>“<b>Fortune</b>” once a day: your fortune, a word of wisdom from BO and your lucky shop type.</li>\n    <li>Tap BO at the bottom left of the map for JPYC tips.</li>\n    <li>On days with news from your ☆ shops or watched prefectures, BO\'s “<b>Today</b>” card opens once. You can also open it with “See today” in BO\'s speech bubble.</li></ul></details>\n<details class="hpD"><summary>🛍️ Online</summary>\n    <ul><li>Open it from the “Online” tab above the list.</li><li>Find or add online shops and services that take JPYC (not shown on the map).</li><li>Links aren\'t checked by us. Check the URL before using.</li></ul></details>\n<details class="hpD"><summary>📍 Add a place</summary>\n    <p><button type="button" class="btn hot" data-guide>For shop owners: quick setup</button></p>\n    <ul><li>After logging in (X, wallet or Google, all free), tap “<b>+ Add a sign</b>”. You can also zoom in and tap the spot on the map.</li>\n    <li>Owners can add hours, closed days, campaigns and a photo (an X or Instagram post URL) under “More details”.</li><li>If someone else already listed your shop, tap “<b>🏪 For the shop (manage)</b>” on its card to claim it as the owner.</li>\n    <li>For a temporary closure or a move, use “<b>Edit</b>” → “Shop notice” on the sign.</li>\n    <li>Choose your sign as “<b>My shop</b>” in your chat profile to get an owner badge and receive “<b>Message the owner</b>”.</li>\n    <li>Only signs created after <b>logging in with a wallet</b> can show a payment QR.</li>\n    <li>No register yet? The free JPYC register “<a href="https://reji.angotaro.workers.dev/" target="_blank" rel="noopener">Reji</a>” is available (a personal open-source project, not an official JPYC service). Choose “Reji register” under payment method.</li>\n    <li>Food trucks: tick “Mobile”. On the day you open, tap “<b>Open here now</b>” to move the sign to where you are.</li>\n    <li>Mobile shops can add up to 30 dates (up to 3 months ahead) with “<b>＋ Add a date</b>” (date, hours and place are required). From 1 hour before opening on the day, a “Mobile shop” tag shows at that place on the map, and it disappears 30 minutes after closing.</li>\n    <li>If your favorite shop doesn\'t take JPYC yet, make a QR card with “<b>Suggest JPYC to a shop</b>”.</li></ul></details>\n<details class="hpD"><summary>💬 Chat</summary>\n    <ul><li>There\'s the “Lounge”, a board for each shop and one-to-one “Messages” with owners. Use 📷 to post images (resized automatically).</li>\n    <li>“<b>Groups</b>” are private chats for friends you invite by link. Create one with a meeting spot from “👥 Meet here” on a sign.</li>\n    <li>Tap 🔔 to get browser notifications for new posts.</li></ul></details>\n<details class="hpD"><summary>✨ More</summary>\n    <ul><li>“<b>📲 Add to Home Screen</b>” lets you open it in one tap like an app. With a weak signal, the last info you viewed is shown.</li>\n    <li>“<b>📣 Share this site</b>” lets you spread the word via X, LINE, Facebook, Instagram or a QR code.</li>\n    <li>Open <b>≡ Menu</b> → View & settings at the top right to switch among 日本語, English and 한국어, choose a dark screen, or change the text size.</li>\n    <li>“<b>🌙 Screen</b>” switches to a dark screen (Auto follows your device setting).</li>\n    <li>To back friends\' new ventures with JPYC, try BushiDAO\'s “<a href="https://gpro8.github.io/sukedachi-site/" target="_blank" rel="noopener">Sukedachi</a>” (a separate site).</li>\n    <li>For out-of-date info, tap “<b>✏️ Out of date? Suggest a fix</b>” on the shop card. For spam, use “<b>＋More</b>” → “<b>Report</b>”.</li>\n    <li>For anything else, use <button type="button" class="lnk" data-contact>Contact</button>. See also the <a href="/terms" target="_blank" rel="noopener">Terms & Privacy</a>.</li></ul></details>\n',
 rejiHint:'No register yet? The free JPYC register “<a href="https://reji.angotaro.workers.dev/" target="_blank" rel="noopener">Reji</a>” is an option (independent open source, not an official JPYC Inc. service).',
 mobHint:'On days you open, tap “Open here now” on your spot. It moves to your location and shows as open.'
};
let lang="ja";
try{const q=new URLSearchParams(location.search).get("lang");const s=localStorage.getItem("jpyc-lang");const nl=navigator.language||"ja";lang=["ja","en","ko"].includes(q)?q:(["ja","en","ko"].includes(s)?s:(/^ja/i.test(nl)?"ja":/^ko/i.test(nl)?"ko":"en"))}catch{}
if(lang==="ko"&&!window.I18N_KO)lang="en";
const ATTRS=["placeholder","aria-label","title"];
const done=new Map();// テキストノード → {ja,en}
const skip=n=>{const e=n.nodeType===1?n:n.parentElement;return !e||!!e.closest('[translate="no"],script,style,textarea')};
function doText(n){
  if(lang==="ja"||skip(n))return;
  const rec=done.get(n);if(rec&&n.data===rec.en)return;
  const t=tr(n.data);if(t===null){if(rec)done.delete(n);return}
  done.set(n,{ja:n.data,en:t});n.data=t;
}
function doAttr(el,a){
  if(lang==="ja"||!el||el.closest('[translate="no"],script,style'))return;// 入力欄（textarea）の中身は訳さないが、案内文（placeholder）は訳す
  const v=el.getAttribute(a);if(v===null)return;const t=tr(v);if(t===null)return;
  el.setAttribute("data-ja-"+a,v);el.setAttribute(a,t);
}
function doBlock(el){const HH=lang==="ko"&&window.I18N_KO?window.I18N_KO.H:H;if(lang==="ja"||!HH[el.dataset.i18n]||el._ja!==undefined)return;el._ja=el.innerHTML;el.innerHTML=HH[el.dataset.i18n]}
function walk(root){
  if(root.nodeType===3){doText(root);return}
  if(root.nodeType!==1)return;
  if(root.matches("[data-i18n]"))doBlock(root);
  root.querySelectorAll("[data-i18n]").forEach(doBlock);
  for(const a of ATTRS){if(root.hasAttribute(a))doAttr(root,a);root.querySelectorAll("["+a+"]").forEach(el=>doAttr(el,a))}
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))doText(n);
}
const mo=new MutationObserver(list=>{
  if(lang==="ja")return;
  for(const m of list){
    if(m.type==="characterData")doText(m.target);
    else if(m.type==="attributes")doAttr(m.target,m.attributeName);
    else m.addedNodes.forEach(walk);
  }
});
function revert(){
  for(const [n,r] of done)if(n.isConnected&&n.data===r.en)n.data=r.ja;
  done.clear();
  for(const a of ATTRS)document.querySelectorAll("[data-ja-"+a+"]").forEach(el=>{el.setAttribute(a,el.getAttribute("data-ja-"+a));el.removeAttribute("data-ja-"+a)});
  document.querySelectorAll("[data-i18n]").forEach(el=>{if(el._ja!==undefined){el.innerHTML=el._ja;delete el._ja}});
}
const NAMES={ja:"日本語",en:"English",ko:"한국어"},SHORT={ja:"JA",en:"EN",ko:"KO"};
function label(){const b=document.getElementById("langB");if(b){b.textContent="🌐 "+NAMES[lang];b.setAttribute("aria-label","言語 / Language / 언어："+NAMES[lang]);b.setAttribute("aria-haspopup","menu")}}
// 韓国語のときは、見出し用の太いハングルの文字（Black Han Sans）を読み込む
function koFont(){if(lang!=="ko"||document.getElementById("koFont"))return;const l=document.createElement("link");l.id="koFont";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap";document.head.appendChild(l)}
let koP=null;
function set(l){
  if(l==="ko"&&!window.I18N_KO){// 韓国語の辞書は選んだときに読み込む
    koP=koP||new Promise((ok,ng)=>{const sc=document.createElement("script");sc.src="i18n-ko.js?v=328";sc.onload=ok;sc.onerror=ng;document.head.appendChild(sc)});
    koP.then(()=>set("ko"),()=>{koP=null});return}
  lang=["en","ko"].includes(l)?l:"ja";if(lang==="ko"&&!window.I18N_KO)lang="en";try{localStorage.setItem("jpyc-lang",lang)}catch{}
  document.documentElement.lang=lang;mo.disconnect();
  revert();koFont();if(lang!=="ja")walk(document.body);
  label();
  mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  window.dispatchEvent(new Event("langchange"));
}
// 言語のメニュー（日本語・English・한국어）
function menu(){
  let m=document.getElementById("langM");
  if(m){m.remove();return}
  const b=document.getElementById("langB");if(!b)return;
  m=document.createElement("div");m.id="langM";m.setAttribute("role","menu");m.setAttribute("translate","no");
  m.innerHTML=["ja","en","ko"].map(l=>`<button type="button" role="menuitemradio" aria-checked="${l===lang}" data-l="${l}" lang="${l}">${l===lang?"✓ ":""}${NAMES[l]}</button>`).join("");
  document.body.appendChild(m);const r=b.getBoundingClientRect();
  m.style.top=(r.bottom+6)+"px";m.style.right=Math.max(8,innerWidth-r.right)+"px";
  m.addEventListener("click",e=>{const x=e.target.closest("[data-l]");if(x){set(x.dataset.l);m.remove()}});
  setTimeout(()=>document.addEventListener("click",function f(e){if(!e.target.closest("#langM,#langB")){m.remove();document.removeEventListener("click",f)}}),0);
}
window.I18N={get lang(){return lang},set,tr};
document.documentElement.lang=lang;
koFont();if(lang!=="ja")walk(document.body);
label();matchMedia("(max-width:600px)").addEventListener?.("change",label);
mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
document.getElementById("langB")?.addEventListener("click",menu);
// 記念SBTの上位階級（プラチナ・ダイヤモンド・レインボー）
Object.assign(D,{"プラチナ":"Platinum","ダイヤモンド":"Diamond","レインボー":"Rainbow","10店舗":"10 shops","20店舗":"20 shops","30店舗":"30 shops","プラチナ（10店舗）":"Platinum (10 shops)","ダイヤモンド（20店舗）":"Diamond (20 shops)","レインボー（30店舗）":"Rainbow (30 shops)","レインボーまで到達しました":"You've reached Rainbow"});
R.unshift(
 [/^あと(\d+)店舗で(プラチナ|ダイヤモンド|レインボー)$/,(m,n,t)=>`${n} more shop${n==="1"?"":"s"} for ${ {"プラチナ":"Platinum","ダイヤモンド":"Diamond","レインボー":"Rainbow"}[t]}`],
 [/^(ブロンズ|シルバー|ゴールド|プラチナ|ダイヤモンド)達成。あと(\d+)店舗で(プラチナ|ダイヤモンド|レインボー)$/,(m,p,n,t)=>{const E={"ブロンズ":"Bronze","シルバー":"Silver","ゴールド":"Gold","プラチナ":"Platinum","ダイヤモンド":"Diamond","レインボー":"Rainbow"};return `${E[p]} unlocked. ${n} more shop${n==="1"?"":"s"} for ${E[t]}`}],
 [/^(.+)のFrog BO記念バッジ$/,(m,t)=>`${ {"ブロンズ":"Bronze","シルバー":"Silver","ゴールド":"Gold","プラチナ":"Platinum","ダイヤモンド":"Diamond","レインボー":"Rainbow"}[t]||t} commemorative Frog BO badge`]
);
})();
