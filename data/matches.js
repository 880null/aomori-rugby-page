// 試合の情報は、このファイルだけを直せばページに反映されます。
//
// date       試合の日（年-月-日）。曜日は自動で付きます
// photo      今季の結果に出す写真。[images/matches/ の id, 写真の説明, 残す位置]。なければ書かない
// post       試合告知の投稿。data/posts.js の id と同じもの。なければ書かない
// kickoff    開始時刻
// opponent   対戦相手
// city       都道府県から書く。「青森県」で始まると「青森開催」の札が付きます
// access     行き方。["1行目", "2行目"] のように、1行ずつ書く
// map        地図で探す名前。会場名のままだと場所が1つに決まらないときだけ書く
// score      [青森・北里合同, 相手] の順。例 [26, 17]
// walkover   不戦勝になった理由。不戦勝でなければ書かない
//
// 分からない項目は null のままにします。ページには「確認中」と出ます。
//
// 調べた元（2026年12月22日に確認）
// 結果・会場  東北地区大学ラグビー連盟 https://rugby-gakusei-tohoku.org/result_2026/
//             9/20の会場変更 https://rugby-gakusei-tohoku.org/4870/
//             会場の一覧 https://rugby-gakusei-tohoku.org/ground-2026/
// 観戦料      全試合無料
// 青森市      https://www.city.aomori.aomori.jp/shisetsu/1005652/1005654.html
//             バス https://aomori-tourism.com/spot/detail_9595.html
//             駐車場 https://www.atca.info/mice-facility/mice-facility-1309/
// 男鹿市      https://www.oga-taikyo.com/shisetsu/
//             駅・駐車場 https://akitasports.com/ の「男鹿総合運動公園」
// 奥州市      https://www.city.oshu.iwate.jp/soshiki/4/1013/1/2/5/2224.html
// 石巻市      https://www.city.ishinomaki.lg.jp/cont/20103000/3403/sports_facilities.html
//             バス https://www.hb-nippon.com/stadia/74（同じ公園の市民球場）
// 山形市      https://www.city.yamagata-yamagata.lg.jp/shisetsu/bunkasports/sports/1007196/1002021.html
// 仙台市      https://www.tohoku-gakuin.ac.jp/access/izumi.html
window.SEASON = {
  year: 2026,
  matches: [
    {
      date: "2026-09-06",
      photo: ["0906-tohokugakuin-8934", "ボールを片手に走る選手と、後ろに続く味方", "70% 12%"],
      post: "Dc7nD6aTsLU", kickoff: "13:30", opponent: "東北学院大学",
      competition: "東北地区大学ラグビーリーグ1部", round: "第1節",
      venue: "大進建設スポーツ広場（青森市スポーツ広場）", city: "青森県青森市",
      address: "青森県青森市大字大矢沢野田87番地4",
      access: ["JR青森駅から青森市営バスで約23分", "「上筒井」で降りて徒歩約15分"],
      parking: "100台（無料）", fee: "無料",
      score: [12, 95]
    },
    {
      date: "2026-09-20",
      photo: ["0920-yamagata-9870", "両手を上げ、輪になって喜ぶ選手たち", "50% 8%"],
      post: "DdfJCbZzWvB", kickoff: "13:30", opponent: "山形大学",
      competition: "東北地区大学ラグビーリーグ1部", round: "第2節",
      venue: "男鹿市総合運動公園球技場", city: "秋田県男鹿市",
      address: "秋田県男鹿市船川港比詰字大沢田地内",
      access: ["JR男鹿線「羽立駅」から公園まで徒歩約15分"],
      parking: "公園全体で547台", fee: "無料",
      score: [26, 17]
    },
    {
      date: "2026-09-27",
      photo: ["0927-iwate-0583", "ボールを両手で持って走る選手と、すぐ後ろに続く味方", "50% 4%"],
      post: "Ddxl_BSzEU9", kickoff: "13:00", opponent: "岩手大学",
      competition: "東北地区大学ラグビーリーグ1部", round: "第3節",
      venue: "胆沢川桜づつみ広場", city: "岩手県奥州市",
      address: "岩手県奥州市水沢佐倉河字玉貫地内",
      access: ["JR東北本線「水沢駅」から車で約11分"],
      parking: "50台", fee: "無料",
      score: [27, 17]
    },
    {
      date: "2026-10-04",
      post: "DeDd3BhT9aL", kickoff: "12:00", opponent: "八戸学院大学",
      competition: "大学選手権代表決定トーナメント", round: "準決勝",
      venue: "石巻市総合運動公園 石巻フットボール場", city: "宮城県石巻市",
      map: "セイホクパーク石巻 石巻フットボール場",
      address: "宮城県石巻市南境字新小堤18番地",
      access: ["JR石巻駅からミヤコーバス「石巻専修大学」行きで約15分", "「総合運動公園」で降りてすぐ"],
      parking: "公園全体で808台", fee: "無料",
      score: [19, 49]
    },
    {
      date: "2026-10-11", kickoff: "13:00", opponent: "東北大学",
      competition: "地区対抗代表決定トーナメント", round: "1回戦",
      venue: "山形市球技場", city: "山形県山形市",
      address: "山形県山形市薬師町二丁目22番72号",
      access: ["山交バス「薬師町」から徒歩5分", "JR北山形駅から徒歩25分"],
      parking: "あり", fee: "無料",
      score: null, walkover: "相手の棄権"
    },
    {
      date: "2026-11-15",
      photo: ["1115-tohokugakuin-3971", "相手の前でボールを持ち出す選手と、両側の味方", "50% 12%"],
      post: "DfuqKjQTk70", kickoff: "13:00", opponent: "東北学院大学",
      competition: "地区対抗代表決定トーナメント", round: "決勝",
      venue: "東北学院大学 泉キャンパス", city: "宮城県仙台市",
      address: "宮城県仙台市泉区天神沢二丁目1-1",
      access: ["地下鉄南北線「泉中央駅」からバスで約10分"],
      parking: "キャンパス内の駐車場", fee: "無料",
      score: [12, 56]
    }
  ]
};
