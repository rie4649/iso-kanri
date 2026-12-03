/* 版 12/3-1：資料セット(kit.html)と、それを印刷する環境への取り組み(show.html?kit=…)で同じものを使う一覧。
   KIT_ITEMS: [キー, 名前, 説明, グループ]
     キーが show.html のページ(policy など)ならそのページを、k で始まるものは資料セット用のページを、
     tk: で始まるものはトラック管理の社員研修(tk-lessons.js)を印刷する。
   KIT_SETS: はじめに選んでおく組み合わせ(kit.html で変えると isoSettings/kit に保存) */
window.KIT_ITEMS = [
  ["kAbout", "会社のあらまし", "会社名・住所・仕事の内容・強み・人数（会社情報と紹介のことばから）", "会社"],
  ["history", "沿革", "会社のあゆみ", "会社"],
  ["policy", "環境方針", "", "会社"],
  ["org", "組織図", "だれがどの仕事か", "会社"],
  ["roles", "役割・責任と権限", "ISOの役割", "会社"],
  ["sitemap", "社内図（ゾーンと担当）", "置き場・ゾーンの場所", "会社"],
  ["kyoka", "許可一覧", "許可番号・期限", "許可・設備"],
  ["permit", "許可の内容（事業の範囲・施設）", "取り扱う品目・積替え保管・処理施設", "許可・設備"],
  ["equip", "主な設備・車両", "写真つき", "許可・設備"],
  ["skills", "力量（資格の一覧）", "資格ごとの人数", "許可・設備"],
  ["kVeh", "車両の愛称と車番の一覧", "愛称・車番・車の形・最大積載量", "許可・設備"],
  ["sdgs", "環境目標・SDGs", "目標と進み具合", "環境の取り組み"],
  ["dash", "ひと目で分かるまとめ", "数字のまとめ", "環境の取り組み"],
  ["donation", "地域貢献", "", "環境の取り組み"],
  ["manual", "環境手順書の一覧", "全部の手順書", "環境の取り組み"],
  ["tk:L_safety", "安全のきまり", "トラック管理の社員研修", "社員研修"],
  ["tk:L_words", "社内用語集", "トラック管理の社員研修", "社員研修"],
  ["tk:L_manual", "まず覚えたい手順書と災害のときの動き方", "トラック管理の社員研修", "社員研修"],
  ["tk:L_manifest", "マニフェストのしくみ", "トラック管理の社員研修", "社員研修"],
  ["tk:L_mkaki", "マニフェストの書き方", "トラック管理の社員研修", "社員研修"],
  ["tk:L_dispose", "廃棄物の処分先", "トラック管理の社員研修", "社員研修"],
  ["tk:L_tenken", "点検ラクラクの使い方", "トラック管理の社員研修（画面の写真つき）", "社員研修"],
  ["tk:L_hiki", "引取先管理（作業日報）の使い方", "トラック管理の社員研修（画面の写真つき）", "社員研修"],
  ["kApps", "使うアプリとQRコード", "スマホで読み取って開く", "社員研修"],
  ["kNewhire", "新入社員研修テキスト（確認の質問つき）", "新入社員研修のプログラムから", "社員研修"],
  ["kLib", "書類・資料の置き場から選んだ資料", "下で選んだPDF・写真（写真はそのまま、PDFは別紙の一覧）", "資料"]
];
window.KIT_SETS = {
  newhire: { name: "新入社員セット", icon: "🔰", title: "新入社員のしおり", use: "newhire",
    keys: ["kAbout", "policy", "org", "sitemap", "kVeh", "tk:L_safety", "tk:L_words", "tk:L_manual", "tk:L_manifest", "tk:L_mkaki", "tk:L_dispose", "tk:L_tenken", "tk:L_hiki", "kApps", "kNewhire", "kLib"] },
  annai: { name: "会社案内セット", icon: "🏢", title: "会社案内", use: "show",
    keys: ["kAbout", "history", "policy", "kyoka", "permit", "equip", "skills", "sdgs", "dash", "donation", "kLib"] }
};
/* 使うアプリ(QRコードつきで印刷) */
window.KIT_APPS = [
  ["関根ストア（アプリの入口）", "https://rie4649.github.io/sekine-store/", "会社のアプリは全部ここから開けます"],
  ["点検ラクラク", "https://rie4649.github.io/tenken-rakuraku/", "車の日常点検。車のQRを読み取って使います"],
  ["引取先管理（作業日報）", "https://rie4649.github.io/hikitorisaki-kanri/", "回収した物・作業日報を書きます"],
  ["トラック管理", "https://rie4649.github.io/truck-kanri/", "置き場・車のカルテ・社内案内・社員研修"],
  ["社内掲示板", "https://rie4649.github.io/shanai-keijiban/", "お知らせ・予定"]
];
