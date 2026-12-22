// 選手紹介の情報です。このファイルを直すと、選手紹介のページ（players.html）に反映されます。
//
// no       背番号
// pos      ポジション。下の POSITIONS にある略称で書く
// name     [姓, 名]　kana [せい, めい]　en [名, 姓]
// captain  主将のときだけ true
// photo    images/players/〇〇.webp の〇〇。画像がなければ写真なしで表示します
//
// 調べた元（2026年12月23日に確認）
// 背番号・ポジション・学年  部のInstagram 2026年11月15日の投稿「STARTING XV」「RESERVES」のうち「青」の選手
//                          https://www.instagram.com/p/Dfv0h88k2Ta/
//                          小澤・中市・秋山のポジションだけは、連盟のページに合わせています
// 小澤（5番・CTB）と中市（11番・FL）は、番号とポジションの組み合わせがふつうと違いますが、
// まちがいではありません。背番号は、ユニフォームのサイズの都合で決まっているためです。直さないでください
// 写真                    部が元データを持つ写真
// 読み方・身長・体重・出身校  東北地区大学ラグビー連盟
//                          https://rugby-gakusei-tohoku.org/group/aomori-u/
// 名前の字は、部のInstagramに合わせています（連盟では「斎藤天覚」）。ローマ字は読み方から付けました
window.PLAYERS = [
  { no: 1, pos: "PR", name: ["中田", "龍三仁"], kana: ["なかた", "ろみお"], en: ["Romio", "Nakata"], year: 3, height: 167, weight: 92, school: "青森山田", photo: "nakata" },
  { no: 2, pos: "HO", name: ["清水", "大地"], kana: ["しみず", "だいち"], en: ["Daichi", "Shimizu"], year: 2, height: 172, weight: 87, school: "八戸西", photo: "shimizu" },
  { no: 3, pos: "PR", name: ["森野", "烈士"], kana: ["もりの", "れお"], en: ["Reo", "Morino"], year: 3, height: 174, weight: 95, school: "青森山田", photo: "morino" },
  { no: 4, pos: "LO", name: ["橋本", "修吾"], kana: ["はしもと", "しゅうご"], en: ["Shugo", "Hashimoto"], year: 1, height: 176, weight: 91, school: "八戸西", photo: "hashimoto" },
  { no: 5, pos: "CTB", name: ["小澤", "龍太郎"], kana: ["こざわ", "りゅうたろう"], en: ["Ryutaro", "Kozawa"], year: 4, height: 176, weight: 95, school: "青森山田", photo: "kozawa" },
  { no: 7, pos: "FL", name: ["織田", "龍虎"], kana: ["おだ", "りゅうこう"], en: ["Ryuko", "Oda"], year: 3, height: 175, weight: 80, school: "八工大一", photo: "oda" },
  { no: 8, pos: "No.8", name: ["齊藤", "天覚"], kana: ["さいとう", "たかあき"], en: ["Takaaki", "Saito"], year: 3, height: 183, weight: 97, school: "八戸学院光星", photo: "saito" },
  { no: 10, pos: "SO", name: ["楠美", "圭斗"], kana: ["くすみ", "けいと"], en: ["Keito", "Kusumi"], year: 2, height: 166, weight: 66, school: "青森山田", photo: "kusumi" },
  { no: 11, pos: "FL", name: ["中市", "碩丞"], kana: ["なかいち", "おうすけ"], en: ["Osuke", "Nakaichi"], year: 2, height: 172, weight: 65, school: "青森山田", photo: "nakaichi" },
  { no: 12, pos: "CTB", name: ["七尾", "陽向"], kana: ["ななお", "ひなた"], en: ["Hinata", "Nanao"], year: 4, height: 167, weight: 85, school: "青森山田", captain: true, photo: "nanao" },
  { no: 13, pos: "CTB", name: ["中嶋", "玲仁"], kana: ["なかじま", "れいじん"], en: ["Reijin", "Nakajima"], year: 3, height: 175, weight: 80, school: "青森北", photo: "nakajima" },
  { no: 14, pos: "WTB", name: ["十文字", "悠"], kana: ["じゅうもんじ", "ゆう"], en: ["Yu", "Jumonji"], year: 2, height: 167, weight: 60, school: "八工大一", photo: "jumonji" },
  { no: 15, pos: "FB", name: ["木村", "優真"], kana: ["きむら", "ゆうま"], en: ["Yuma", "Kimura"], year: 1, height: 174, weight: 67, school: "八戸西", photo: "kimura" },
  { no: 16, pos: "PR", name: ["秋山", "晴"], kana: ["あきやま", "はる"], en: ["Haru", "Akiyama"], year: 3, height: 165, weight: 103, school: "青森山田", photo: "akiyama" }
];

// ポジションの名前と、ひとことの説明
window.POSITIONS = {
  "PR": ["プロップ", "スクラムの最前列で、相手と組み合う"],
  "HO": ["フッカー", "スクラムのまん中で、ボールを足でかき出す"],
  "LO": ["ロック", "ラインアウトで高く跳び、ボールを取る"],
  "FL": ["フランカー", "走り回ってタックルし、ボールを奪いにいく"],
  "No.8": ["ナンバーエイト", "スクラムの最後尾で、攻めと守りをつなぐ"],
  "SO": ["スタンドオフ", "パスとキックで攻撃を組み立てる司令塔"],
  "WTB": ["ウイング", "グラウンドの外側を走り、トライをねらう"],
  "CTB": ["センター", "まん中で相手を突破し、タックルで止める"],
  "FB": ["フルバック", "いちばん後ろで守り、キックを受けて攻め上がる"]
};
