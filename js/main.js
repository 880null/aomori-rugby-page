(() => {
  "use strict";

  const NEW_TAB = '<span class="vh">（新しいタブで開きます）</span>';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 得点から、勝ち・負け・引き分けを決める
  const outcome = ([us, them]) => (us > them ? "勝ち" : us < them ? "負け" : "引き分け");

  const posts = window.POSTS || {};

  // 自動で動くところには、右上に小さな停止ボタンを付ける。どれか1つを押せば、ページの動きが全部止まる。
  // 動きを減らす設定の人には、止めた状態で始める
  let moving = !reduceMotion;
  const movers = [];
  function stillButton(place, onChange) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "still-btn";
    const show = () => {
      button.innerHTML = `<span class="vh">${moving ? "画像の動きを止める" : "画像を動かす"}</span>`;
      button.classList.toggle("paused", !moving);
      onChange(moving);
    };
    button.addEventListener("click", () => {
      moving = !moving;
      movers.forEach((f) => f());
    });
    movers.push(show);
    show();
    place.append(button);
    return button;
  }

  // 欄が近づいたら、見えてくる前に画像をまとめて読み込む
  function loadAhead(section) {
    const loadAll = () => section.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
    if (!("IntersectionObserver" in window)) return loadAll();
    new IntersectionObserver(([entry], watcher) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      loadAll();
    }, { rootMargin: "1000px 0px" }).observe(section);
  }

  /* ---------- 最初の画面：写真が切り替わる ---------- */
  const hero = document.querySelector(".hero");
  async function startSlides() {
    // 2枚目からの写真を読み込み、使えるものだけを残す
    await Promise.all([...hero.querySelectorAll(".slide")].map(async (slide) => {
      const img = slide.querySelector("img");
      try {
        if (img.dataset.src) {
          img.srcset = img.dataset.srcset;
          img.src = img.dataset.src;
        }
        await img.decode();
      } catch {
        slide.remove();
      }
    }));
    const slides = [...hero.querySelectorAll(".slide")];
    if (!slides.length) return hero.classList.add("no-photo");
    let index = Math.max(0, slides.findIndex((s) => s.classList.contains("on")));
    slides[index].classList.add("on");
    if (slides.length < 2) return;

    const ctrl = document.createElement("div");
    ctrl.className = "ctrl";
    ctrl.innerHTML = `<div class="bars" role="group" aria-label="最初の画面の写真">${slides.map((_, i) => `<button type="button" class="bar" aria-label="写真 ${i + 1}／${slides.length}"><i></i></button>`).join("")}</div>`;
    const bars = [...ctrl.querySelectorAll(".bar")];
    const mark = () => bars.forEach((b, i) => (i === index ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    const show = (n) => {
      n = (n + slides.length) % slides.length;
      if (n === index) return;
      slides.forEach((s, i) => s.classList.toggle("was", i === index));
      slides[index].classList.remove("on");
      index = n;
      slides[index].classList.add("on");
      mark();
    };
    mark();
    hero.append(ctrl);
    // 線がいっぱいになったら次へ
    ctrl.addEventListener("animationend", (e) => e.animationName === "fill" && show(index + 1));
    bars.forEach((b, i) => b.addEventListener("click", () => show(i)));
    stillButton(ctrl, (on) => hero.classList.toggle("hold", !on));
    new IntersectionObserver(([entry]) => hero.classList.toggle("away", !entry.isIntersecting)).observe(hero);

    // スマホでは、横になぞっても切り替わる
    let from = null;
    hero.addEventListener("touchstart", (e) => (from = e.touches.length === 1 ? e.touches[0] : null), { passive: true });
    hero.addEventListener("touchend", (e) => {
      if (!from) return;
      const x = e.changedTouches[0].clientX - from.clientX;
      const y = e.changedTouches[0].clientY - from.clientY;
      from = null;
      if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) show(index + (x < 0 ? 1 : -1));
    }, { passive: true });
  }
  if (hero) {
    if (document.readyState === "complete") startSlides();
    else addEventListener("load", startSlides, { once: true });
  }

  /* ---------- 選手紹介の入口：縦の帯が1人ずつ開く ---------- */
  const slats = document.querySelector(".slats");
  if (slats && window.PLAYERS) {
    const list = slats.querySelector("ol");
    list.innerHTML = PLAYERS.map((p) => {
      const position = POSITIONS[p.pos][0];
      return `<li><a href="players.html#no${p.no}" aria-label="${p.no}番 ${esc(p.name.join(" "))} ${esc(position)}${p.captain ? " 主将" : ""}">
        <img src="images/players/${esc(p.photo)}.webp" width="800" height="720" alt="" loading="lazy">
        <span class="no">${p.no}</span>
        <span class="who"><b>${esc(p.name.join(" "))}</b>${esc(position)}${p.captain ? "・主将" : ""}</span></a></li>`;
    }).join("");
    const items = [...list.children];
    list.style.setProperty("--n", items.length);
    let index = 0;
    const open = (i) => {
      index = i;
      list.style.setProperty("--i", i);
      items.forEach((li, n) => li.classList.toggle("on", n === i));
    };
    open(0);

    // 自動で次の選手を開く。選んでいるあいだは待ち、自分で開いたあとは少し長く待つ
    const WAIT = 2600;
    const WAIT_AFTER_TOUCH = 8000;
    let auto = false;
    let visible = !("IntersectionObserver" in window);
    let due = 0;
    const wait = (ms) => (due = Date.now() + ms);
    const canHover = matchMedia("(hover:hover)");
    const busy = () => document.hidden || !visible || list.querySelector(":focus-visible") || (canHover.matches && list.matches(":hover"));
    setInterval(() => {
      if (!auto) return;
      if (busy()) return wait(WAIT);
      if (Date.now() < due) return;
      wait(WAIT);
      open((index + 1) % items.length);
    }, 200);
    stillButton(slats.parentElement, (on) => (auto = on));

    // マウスは乗せると開く。スマホは1回目で開き、開いた選手をもう一度押すと紹介のページへ進む
    const at = (e) => items.indexOf(e.target.closest("li"));
    let wasOpen = true;
    list.addEventListener("pointerover", (e) => {
      if (e.pointerType === "mouse" && at(e) >= 0) open(at(e));
    });
    list.addEventListener("pointerdown", (e) => {
      wasOpen = at(e) === index;
    });
    list.addEventListener("focusin", (e) => {
      if (e.target.matches(":focus-visible")) open(at(e));
    });
    list.addEventListener("click", (e) => {
      if (e.detail === 0 || wasOpen) return; // キーボードで押したときは、そのまま進む
      e.preventDefault();
      wait(WAIT_AFTER_TOUCH);
      open(at(e));
    });
    loadAhead(slats);
    // 画像がなければ、背番号と名前だけを見せる
    list.addEventListener("error", (e) => e.target.remove(), true);
    if (!visible) new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.4 }).observe(slats);
  }

  /* ---------- 画像が流れ続ける欄 ----------
     season   今季の試合の写真が、奥へ流れていく
     posts    傾いた列で、投稿が上下に流れる
     見せ方の違いは css/style.css にある */
  // 印の付いた写真を先に並べる。最初の画面や試合の結果に出している写真は、ここには入れない
  const SCENES = [
    "1115-tohokugakuin-4129", "0920-yamagata-0089", "0927-iwate-1245", "carnival-hachigaku-8019",
    "0920-yamagata-9200", "1115-tohokugakuin-4702", "carnival-hirosaki-8144", "0927-iwate-1625",
    "1115-tohokugakuin-3708", "carnival-hachigaku-8083", "0920-yamagata-0316", "0927-iwate-1446",
    "carnival-hirosaki-8127", "carnival-hachigaku-8108",
    "1115-tohokugakuin-4537", "0927-iwate-1506", "0906-tohokugakuin-8578", "1115-tohokugakuin-4283",
    "0920-yamagata-9991", "0906-tohokugakuin-8819", "1115-tohokugakuin-4271", "0920-yamagata-9230",
    "0906-tohokugakuin-8456", "1115-tohokugakuin-5308",
  ];
  const scene = (id) => ({ src: `images/matches/${id}-800.webp`, size: [800, 533] });
  const post = (p) => ({ src: `images/ig/${p.id}.webp`, size: p.size });
  // columns 列の数（画面が狭いときはCSSで減らす）　each 1列に並べる枚数
  const WALLS = {
    season: { columns: 6, each: 8, pictures: SCENES.map(scene) },
    posts: { columns: 6, each: 5, pictures: [...(posts.follow || []), ...(posts.season || [])].map(post) },
  };
  function startWall(wall) {
    const { columns, each, pictures } = WALLS[wall.dataset.wall];
    if (!pictures.length) return;
    // 列ごとにずらして並べる。切れ目なく回るように、同じ並びを2回くり返す
    wall.innerHTML = `<div class="cols">${Array.from({ length: columns }, (_, c) => {
      const set = Array.from({ length: each }, (_, i) => c * each + i)
        // ひと回りしたら少しずらし、同じ写真が横に並ばないようにする
        .map((n) => pictures[(n + Math.floor((c * each) / pictures.length) * 3) % pictures.length])
        .map(({ src, size }) => `<img src="${esc(src)}" width="${size[0]}" height="${size[1]}" alt="" loading="lazy">`).join("");
      return `<div class="col"><div class="flow" style="--n:${c % 3}">${set}${set}</div></div>`;
    }).join("")}</div>`;

    const button = stillButton(wall.parentElement, (on) => {
      wall.classList.toggle("still", !on);
      wall.classList.toggle("move", on);
    });

    // 画像がなければ外し、1枚もなければ色だけの背景にする
    wall.addEventListener("error", (e) => {
      e.target.remove();
      if (wall.querySelector("img")) return;
      wall.parentElement.classList.add("plain");
      button.remove();
    }, true);
    loadAhead(wall);
    // 画面の外にあるあいだは止めて、電池を使わない
    if ("IntersectionObserver" in window) new IntersectionObserver(([entry]) => wall.classList.toggle("away", !entry.isIntersecting)).observe(wall);
  }
  document.querySelectorAll("[data-wall]").forEach(startWall);

  /* ---------- チームの歩み：年を選ぶと坂が上がる ---------- */
  const tabs = [...document.querySelectorAll(".year")];
  const panels = [...document.querySelectorAll(".result")];
  const stage = document.querySelector(".stage");

  // 2026年の試合は、試合の情報（data/matches.js）をそのまま使う
  const matchesOf = (year) => HISTORY[year].matches ||
    (window.SEASON ? SEASON.matches.map((m) =>
      [m.date.split("-").slice(1).map(Number).join("/"), m.opponent, m.walkover ? `不戦勝（${m.walkover}）` : m.score]) : []);

  // 「、」「。」「・」のあとと「（」の前でだけ改行し、言葉や大学名が途中で切れないようにする
  const phrases = (s) => s.replace(/[、。・](?=.)|.(?=（)/g, "$&\n").split("\n").map((w) => `<span>${esc(w)}</span>`).join("");

  function seasonHTML(year) {
    const h = HISTORY[year];
    // どの部の何位かを、段とマスで見せる
    const ladder = h.leagues.map((teams, i) => {
      const here = i + 1 === h.league;
      return `<div class="rung ${here ? "here" : ""}"><b>${i + 1}部</b>${teams
        ? `<ol>${Array.from({ length: teams }, (_, n) => `<li${here && n + 1 === h.rank ? ' class="us"' : ""}>${n + 1}</li>`).join("")}</ol>`
        : "<p>リーグ再編でなくなりました</p>"}</div>`;
    }).join("");
    const rows = h.table.map(([team, ...n], i) =>
      `<tr${team === "青森・北里合同" ? ' class="us"' : ""}><td>${i + 1}</td><th scope="row">${phrases(team)}</th>${n.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("");
    const games = matchesOf(year).map(([date, opponent, score]) => {
      const played = Array.isArray(score);
      const result = played ? outcome(score) : score || "確認中";
      return `<li><span class="date">${date || ""}</span><span class="opp">${phrases(opponent)}</span>${played ? `<span class="score">${score.join("-")}</span>` : ""}<span class="wl ${/勝/.test(result) ? "win" : ""} ${/（/.test(result) ? "long" : ""}">${phrases(result)}</span></li>`;
    }).join("");
    return `
      <div class="place">
        <h3>${year}年の順位</h3>
        <p class="vh">${h.league}部の${h.leagues[h.league - 1]}チーム中${h.rank}位</p>
        <div class="ladder" aria-hidden="true">${ladder}</div>
        <p class="story">${phrases(h.story)}</p>
      </div>
      <div class="table">
        <h3>${esc(h.tableTitle)}</h3>
        <table>
          <thead><tr><th scope="col">順位</th><th scope="col">チーム</th><th scope="col">勝</th><th scope="col">負</th><th scope="col">分</th><th scope="col">勝点</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        ${h.tableNote ? `<p class="note">${phrases(h.tableNote)}</p>` : ""}
      </div>
      <div class="games">
        <h3>${year}年の試合</h3>
        <ol>${games}</ol>
      </div>`;
  }

  function selectYear(i, focus) {
    tabs.forEach((t, n) => {
      t.setAttribute("aria-selected", n === i);
      t.tabIndex = n === i ? 0 : -1;
    });
    panels.forEach((p, n) => p.classList.toggle("on", n === i));
    stage.style.setProperty("--step", i);
    if (focus) tabs[i].focus();
  }

  if (window.HISTORY) {
    panels.forEach((p) => {
      const year = p.id.slice(1);
      p.insertAdjacentHTML("beforeend", seasonHTML(year));
      p.classList.add("full");
    });
  }

  panels.forEach((p) => (p.tabIndex = 0));

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectYear(i));
    t.addEventListener("keydown", (e) => {
      const to = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      selectYear(to, true);
    });
  });
  // はじめから2026年を開いておく。下の表は、年を押したときにだけ変わる
  selectYear(tabs.length - 1);
  // はじめて見えたときに1回だけ、2023年から順に年のボタンが上がってくる
  const years = document.querySelector(".years");
  if (!reduceMotion && "IntersectionObserver" in window && years.getBoundingClientRect().top > innerHeight) {
    years.classList.add("wait");
    new IntersectionObserver(([entry], watcher) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      years.classList.replace("wait", "rise");
    }, { threshold: 0.4 }).observe(years);
  }

  /* ---------- 次の試合：今日の日付から表示を選ぶ ---------- */
  if (!window.SEASON) {
    // 試合の情報を読めないときは、HTMLに書いてある案内を残す
    document.querySelector(".check").hidden = true;
    return;
  }
  const { year, matches } = window.SEASON;
  const body = document.getElementById("match-body");
  const INSTAGRAM = "https://www.instagram.com/aomori_rugby/";
  const UNKNOWN = "確認中";

  const show = (v) => (v == null ? UNKNOWN : esc(v));
  // 「」（）と空白の前でだけ改行し、施設名やバス停名が途中で切れないようにする
  const keep = (s) => s.split(" ")
    .map((part) => part.replace(/公園(?=.)|市(?=大字)|.(?=[「（])/g, "$&\n").split("\n").map((w) => `<b>${esc(w)}</b>`).join("")).join(" ");
  const isHome = (m) => m.city.startsWith("青森県");
  const md = (d) => d.split("-").slice(1).map(Number); // [月, 日]
  const weekday = (d) => "日月火水木金土"[new Date(d + "T00:00:00Z").getUTCDay()];
  // どの国の設定の端末でも、日本の日付で判断する
  const todayInJapan = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

  // 試合の日が終わるまでは「次の試合」、翌日から「終了」にする
  const isOver = (m, today) => m.date < today;
  const nextMatch = (today) => matches.find((m) => !isOver(m, today) && !m.walkover);

  function gameHTML(m, today) {
    const [mon, day] = md(m.date);
    const map = m.venue &&
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.map || m.venue)}`;
    // 分からない項目は、最後の1行にまとめる
    const unknown = [["住所", m.address], ["行き方", m.access], ["駐車場", m.parking], ["観戦料", m.fee]]
      .filter(([, v]) => v == null).map(([name]) => name);
    const fact = (name, v) => (v == null ? "" : `<div><dt>${name}</dt><dd>${[].concat(v).map((line) => `<span>${keep(line)}</span>`).join("")}</dd></div>`);
    const poster = (posts.season || []).find((p) => p.id === m.post);
    return `
      <div class="game">
        <div class="date-time">
          <p class="tags"><span class="tag ${isHome(m) ? "home" : ""}">${isHome(m) ? "青森開催" : "県外開催"}</span>${m.date === today ? '<span class="tag">今日</span>' : ""}</p>
          <p class="when"><b aria-hidden="true">${mon}/${day}</b><span class="vh">${mon}月${day}日</span><span>（${weekday(m.date)}）</span></p>
          <p class="kick"><b>${show(m.kickoff)}</b><span aria-hidden="true">KICK-OFF</span><span class="vh">試合開始</span></p>
        </div>
        <div class="foe">
          <h3 class="vs">${esc(m.opponent)} 戦</h3>
          <p>${esc(m.competition)} ${esc(m.round)}</p>
        </div>
        ${poster ? `<a class="poster" href="https://www.instagram.com/p/${esc(poster.id)}/" target="_blank" rel="noopener noreferrer"><img src="images/ig/${esc(poster.id)}.webp" width="${poster.size[0]}" height="${poster.size[1]}" alt="${esc(poster.alt)}">${NEW_TAB}</a>` : ""}
        <div class="how">
          <dl class="facts">
            <div><dt>会場</dt><dd>${m.address ? "" : `<span>${esc(m.city)}</span>`}<span>${m.venue == null ? UNKNOWN : keep(m.venue)}</span></dd></div>
            ${fact("住所", m.address)}${fact("行き方", m.access)}${fact("駐車場", m.parking)}${fact("観戦料", m.fee)}
          </dl>
          ${unknown.length ? `<p class="unknown">${unknown.join("・")}は${UNKNOWN}です。</p>` : ""}
          ${map ? `<a class="btn" href="${map}" target="_blank" rel="noopener noreferrer">会場を地図で開く${NEW_TAB}</a>` : "<p>会場が分かりしだい、地図を載せます。</p>"}
        </div>
      </div>`;
  }

  function offHTML() {
    return `
      <div class="off">
        <div class="recap">
          <div class="wall" data-wall="season" aria-hidden="true"></div>
          <div class="over">
            <p class="en" aria-hidden="true" translate="no">HIGHLIGHTS</p>
            <h3><span>${year}年シーズンは</span><span>終了しました</span></h3>
            <p>来季の日程は、決まりしだい掲載します</p>
            <a class="btn" href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer"><svg width="22" height="22" aria-hidden="true"><use href="#ig"/></svg>Instagramをフォロー${NEW_TAB}</a>
          </div>
        </div>
      </div>`;
  }

  function rowHTML(m) {
    const [mon, day] = md(m.date);
    const score = m.walkover ? ""
      : m.score ? `<span class="score">${m.score.join("-")}</span>`
      : `<span class="score none">結果は${UNKNOWN}</span>`;
    const [id, alt, at] = m.photo || [];
    return `
      <li>${id ? `
        <img class="moment" src="images/matches/${esc(id)}-800.webp" srcset="images/matches/${esc(id)}-800.webp 800w, images/matches/${esc(id)}.webp 1620w" sizes="(min-width:1100px) 540px, 90vw" width="800" height="533" loading="lazy" alt="${esc(alt)}" style="object-position:${esc(at)}">` : ""}
        <span class="date"><span aria-hidden="true">${mon}/${day}</span><span class="vh">${mon}月${day}日</span></span>
        <span class="opp">${esc(m.opponent)}</span>${score || "<span></span>"}
        <span class="st">終了</span>
        <span class="more ${m.score ? "" : "wide"}">${esc(m.round)}・${m.walkover ? `<b>不戦勝（${esc(m.walkover)}）</b>` : `${esc(m.city)} ${m.venue ? keep(m.venue) : `会場は${UNKNOWN}`}`}</span>${m.score ? `<span class="wl">${outcome(m.score)}</span>` : ""}
      </li>`;
  }

  function resultsHTML(list, title) {
    if (!list.length) return "";
    const groups = [...new Set(list.map((m) => m.competition))];
    return `
      <details class="results">
        <summary>
          <span class="en" aria-hidden="true" translate="no">FULL TIME</span>
          <h3>${title}</h3>
        </summary>
        <div class="groups">${groups.map((g) => `<div><h4>${esc(g)}</h4><ol>${list.filter((m) => m.competition === g).map(rowHTML).join("")}</ol></div>`).join("")}</div>
      </details>`;
  }

  /* ---------- 会場に行けない人へ：一言を選ぶ → 投稿を開いて、コメント欄に貼る ---------- */
  const cheer = document.getElementById("cheer");
  // コメントをお願いする投稿を選ぶ。決まりは data/posts.js の先頭に書いてある
  function postToCheer(next, today) {
    const list = posts.season || [];
    const last = (kind) => list.filter((p) => p.kind === kind && !(p.date >= today)).pop();
    return next ? last("result") || list.find((p) => p.id === next.post) : last("message");
  }
  function cheerHTML(p) {
    const url = `https://www.instagram.com/p/${esc(p.id)}/`;
    const step = (n, title) => `<h3><b>${n}</b>${title}</h3>`;
    return `
      <ol class="steps">
        <li>${step(1, "一言を選ぶ")}
          <p>一言の例（押すとコピーできます）</p>
          <div class="words">${CHEERS[p.kind].map((w) => `<button type="button" class="word"><span>${esc(w)}</span><span class="vh">をコピー</span></button>`).join("")}</div>
          <p class="copied" role="status"></p>
        </li>
        <li>${step(2, "<span><span>投稿を開いて、</span><span>コメント欄に貼る</span></span>")}
          <a class="target" href="${url}" target="_blank" rel="noopener noreferrer"><img src="images/ig/${esc(p.id)}.webp" width="${p.size[0]}" height="${p.size[1]}" loading="lazy" alt="${esc(p.alt)}"><span>${esc(p.title)}</span>${NEW_TAB}</a>
          <a class="btn" href="${url}" target="_blank" rel="noopener noreferrer">この投稿にコメントする${NEW_TAB}</a>
          <p><span>コメントには</span><span>Instagramへのログインが必要です</span></p>
        </li>
      </ol>`;
  }
  // 新しい方法が使えないブラウザでは、見えない入力欄を使ってコピーする
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const back = document.activeElement;
      const field = document.createElement("textarea");
      field.value = text;
      field.readOnly = true;
      field.className = "vh";
      document.body.append(field);
      field.select();
      const done = document.execCommand("copy");
      field.remove();
      back.focus({ preventScroll: true });
      return done;
    }
  }
  function renderCheer(next, today) {
    const p = postToCheer(next, today);
    cheer.innerHTML = p && window.CHEERS ? cheerHTML(p) : "";
    const img = cheer.querySelector("img");
    if (img) img.onerror = () => img.remove(); // 画像がなければ、投稿の名前だけのリンクにする
  }
  cheer.addEventListener("click", async (e) => {
    const word = e.target.closest(".word");
    if (!word) return;
    const status = cheer.querySelector(".copied");
    status.textContent = "";
    const done = await copy(word.firstElementChild.textContent);
    cheer.querySelectorAll(".word").forEach((b) => b.classList.toggle("done", done && b === word));
    // 同じ言葉を続けて押しても読み上げられるように、いちど空にしてから入れる
    setTimeout(() => (status.textContent = done ? "コピーしました" : "コピーできませんでした。コメント欄に直接入力してください"), 60);
  });

  const buttons = [...document.querySelectorAll(".check button")];
  const now = document.getElementById("check-now");

  function render(today, auto) {
    const m = nextMatch(today);
    const state = !m ? "off" : isHome(m) ? "home" : "away";
    body.innerHTML = (m ? gameHTML(m, today) : offHTML()) +
      resultsHTML(matches.filter((x) => isOver(x, today)), m ? "ここまでの結果" : "今季の結果");
    body.querySelectorAll("[data-wall]").forEach(startWall);
    body.querySelectorAll(".moment").forEach((img) => (img.onerror = () => img.remove()));
    renderCheer(m, today);
    const results = body.querySelector(".results");
    // 写真は、開いたときにまとめて読み込む
    if (results) results.addEventListener("toggle", () => results.querySelectorAll("img").forEach((img) => (img.loading = "eager")), { once: true });
    const poster = body.querySelector(".poster img");
    if (poster) poster.onerror = () => poster.parentElement.remove(); // 画像がなければ出さない
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.state === state));
    const [mon, day] = md(today);
    now.textContent = auto
      ? `今日（${mon}月${day}日）の日付で自動表示`
      : `${mon}月${day}日に開いたときの表示（チェック用）`;
    now.classList.toggle("vh", auto);
  }

  // 確認用：その日に開いたことにして、本番と同じ処理で表示する
  const SAMPLE = { home: "2026-09-05", away: "2026-09-26", off: "2026-12-01" };
  buttons.forEach((b) => b.addEventListener("click", () => render(SAMPLE[b.dataset.state], false)));

  render(todayInJapan(), true);
})();
