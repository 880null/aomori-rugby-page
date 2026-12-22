(() => {
  "use strict";
  if (!window.PLAYERS || !window.POSITIONS) return; // 読めないときは、HTMLに書いてある案内を残す

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const cards = document.getElementById("cards");
  const dialog = document.getElementById("player");
  const body = document.getElementById("player-body");

  /* ---------- 一覧 ---------- */
  cards.innerHTML = PLAYERS.map((p, i) => `
    <li><a class="card" href="#no${p.no}">
      <span class="name">${esc(p.name.join(" "))}</span>
      <span class="roman" aria-hidden="true" translate="no">${esc(p.en.join(" ").toUpperCase())}</span>
      <span class="pos">${esc(p.pos)} ${esc(POSITIONS[p.pos][0])}</span>
      ${p.captain ? '<span class="cap">主将</span>' : ""}
      <span class="school">${esc(p.school)}高校</span>
      <span class="no"><span class="vh">背番号</span>${p.no}</span>
      <img src="images/players/${esc(p.photo)}.webp" width="800" height="720" alt=""${i < 4 ? "" : ' loading="lazy"'}>
    </a></li>`).join("");

  /* ---------- 1人の紹介 ---------- */
  function playerHTML(p) {
    const [position, role] = POSITIONS[p.pos];
    const fact = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;
    return `
      <div class="shot"><b aria-hidden="true">${p.no}</b><img src="images/players/${esc(p.photo)}.webp" width="800" height="720" alt="${esc(p.name.join(" "))}選手"></div>
      <div class="bio">
        <p class="roman" aria-hidden="true" translate="no">${esc(p.en.join(" "))}</p>
        <h2 id="player-name" tabindex="-1">${esc(p.name.join(" "))}</h2>
        <p class="kana">${esc(p.kana.join(" "))}</p>
        <div class="role">
          <p><span class="no"><span class="vh">背番号</span>${p.no}</span><span>${esc(p.pos)} ${esc(position)}</span>${p.captain ? '<span class="cap">主将</span>' : ""}</p>
          <p>${esc(role)}</p>
        </div>
        <dl class="stats">
          ${fact("学年", `<b>${p.year}</b>年`)}${fact("出身校", esc(p.school))}
          ${fact("身長", `<b>${p.height}</b>cm`)}${fact("体重", `<b>${p.weight}</b>kg`)}
        </dl>
      </div>`;
  }

  // 開いている選手は、アドレスの #no12 で決める。スマホの「戻る」でも一覧に戻れる
  const indexNow = () => PLAYERS.findIndex((p) => `#no${p.no}` === location.hash);
  let current = -1;
  let fromList = false; // 一覧から開いたか（アドレスを直接開いたのではないか）

  function sync() {
    const i = indexNow();
    if (i === current) return;
    if (i < 0) {
      const last = cards.children[current].firstElementChild;
      current = -1;
      dialog.close();
      last.focus({ preventScroll: true });
      last.scrollIntoView({ block: "nearest", behavior: "auto" });
      return;
    }
    current = i;
    body.innerHTML = playerHTML(PLAYERS[i]);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.getElementById("player-name").focus({ preventScroll: true });
  }
  function close() {
    if (fromList) return history.back();
    history.replaceState(null, "", location.pathname + location.search);
    sync();
  }

  cards.addEventListener("click", (e) => {
    if (e.target.closest(".card") && !e.metaKey && !e.ctrlKey && !e.shiftKey) fromList = true;
  });
  dialog.querySelector(".close").addEventListener("click", close);
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  // ブラウザが直接閉じたときも、アドレスをそろえる
  dialog.addEventListener("close", () => {
    if (current >= 0) close();
  });
  function step(n) {
    const p = PLAYERS[(current + n + PLAYERS.length) % PLAYERS.length];
    history.replaceState(null, "", `#no${p.no}`);
    sync();
  }
  dialog.addEventListener("click", (e) => {
    const button = e.target.closest("[data-step]");
    if (!button) return;
    step(Number(button.dataset.step));
    button.focus({ preventScroll: true });
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  // 写真がない選手は、背番号と名前だけで見せる
  document.addEventListener("error", (e) => {
    if (e.target.tagName === "IMG") e.target.remove();
  }, true);
  addEventListener("hashchange", () => {
    if (indexNow() < 0) fromList = false;
    sync();
  });
  sync();
})();
