(function () {
  const EXT_NAME = "omori_character_frame_v2";

  const EMOTIONS = {
    neutral:     { en: "NEUTRAL",      ru: "НЕЙТРАЛЬНЫЙ",  fallback: "neutral" },
    toast:       { en: "TOAST",        ru: "ВЫРУБЛЕН",     fallback: "neutral" },
    // Радость
    happy:       { en: "HAPPY",        ru: "РАДОСТЬ",      fallback: "neutral" },
    ecstatic:    { en: "ECSTATIC",     ru: "ВОСТОРГ",      fallback: "happy" },
    manic:       { en: "MANIC",        ru: "МАНИЯ",        fallback: "happy" },
    euphoric:    { en: "EUPHORIC",     ru: "ЭЙФОРИЯ",      fallback: "happy" },
    // Злость
    angry:       { en: "ANGRY",        ru: "ЗЛОСТЬ",       fallback: "neutral" },
    enraged:     { en: "ENRAGED",      ru: "БЕШЕНСТВО",    fallback: "angry" },
    furious:     { en: "FURIOUS",      ru: "ЯРОСТЬ",       fallback: "angry" },
    livid:       { en: "LIVID",        ru: "ВНЕ СЕБЯ",     fallback: "angry" },
    // Грусть
    sad:         { en: "SAD",          ru: "ГРУСТЬ",       fallback: "neutral" },
    depressed:   { en: "DEPRESSED",    ru: "ДЕПРЕССИЯ",    fallback: "sad" },
    miserable:   { en: "MISERABLE",    ru: "РАЗБИТ",       fallback: "sad" },
    hopeless:    { en: "HOPELESS",     ru: "БЕЗНАДЁЖНОСТЬ",fallback: "sad" },
    // Влюблённость / Одержимость
    amorousness: { en: "AMOROUSNESS",  ru: "ВЛЮБЛЁННОСТЬ", fallback: "neutral" },
    passion:     { en: "PASSION",      ru: "СТРАСТЬ",      fallback: "amorousness" },
    obsession:   { en: "OBSESSION",    ru: "ОДЕРЖИМОСТЬ",  fallback: "amorousness" },
    yandere:     { en: "YANDERE",      ru: "ЯНДЕРЕ",       fallback: "obsession" },
    // Отвращение
    aversion:    { en: "AVERSION",     ru: "НЕПРИЯЗНЬ",    fallback: "neutral" },
    disgust:     { en: "DISGUST",      ru: "ОТВРАЩЕНИЕ",   fallback: "aversion" },
    nasty:       { en: "NASTY",        ru: "МЕРЗОСТЬ",     fallback: "disgust" },
    disgusting:  { en: "DISGUSTING",   ru: "ОМЕРЗЕНИЕ",    fallback: "disgust" },
    // Расслабленность / Слабость
    relaxed:     { en: "RELAXED",      ru: "РАССЛАБЛЕН",   fallback: "neutral" },
    weakened:    { en: "WEAKENED",     ru: "ОСЛАБЛЕН",     fallback: "relaxed" },
    weak:        { en: "WEAK",         ru: "ОБЕССИЛЕН",    fallback: "weakened" },
    atonic:      { en: "ATONIC",       ru: "БЕЗ СИЛ",      fallback: "weak" },
    // Страх
    afraid:      { en: "AFRAID",       ru: "СТРАХ",        fallback: "neutral" },
    stressed:    { en: "STRESSED OUT", ru: "СТРЕСС",       fallback: "afraid" },
    terrified:   { en: "TERRIFIED",    ru: "УЖАС",         fallback: "afraid" },
    traumatized: { en: "TRAUMATIZED",  ru: "ТРАВМИРОВАН",  fallback: "terrified" },
    // Алкоголь (<emo_intox>)
    tipsy:       { en: "TIPSY",        ru: "НАВЕСЕЛЕ",     fallback: "relaxed" },
    drunk:       { en: "DRUNK",        ru: "ПЬЯН",         fallback: "tipsy" },
    wasted:      { en: "WASTED",       ru: "В СТЕЛЬКУ",    fallback: "drunk" },
    // Наркотики (<emo_intox>)
    high:        { en: "HIGH",         ru: "ПОД КАЙФОМ",   fallback: "relaxed" },
    tripping:    { en: "TRIPPING",     ru: "ТРИП",         fallback: "high" },
    crashing:    { en: "CRASHING",     ru: "ОТХОДНЯК",     fallback: "weak" },
    // Возбуждение (<emo_psy>)
    flushed:     { en: "FLUSHED",      ru: "ВЛЕЧЕНИЕ",     fallback: "amorousness" },
    aroused:     { en: "AROUSED",      ru: "ВОЗБУЖДЁН",    fallback: "flushed" },
    overwhelmed: { en: "OVERWHELMED",  ru: "НА ГРАНИ",     fallback: "aroused" }
  };

  const defaultSettings = {
    enabled: true,
    lang: "ru",
    size: 150,
    animate: true,
    useCharCardName: true,
    posX: null,
    posY: 70,
    activeProfile: "Character",
    outfit: "Default",
    profiles: {
      "Character": {
        "Default": {}
      }
    }
  };

  const maskOffWords = ["снял маску", "без маски", "стянул балаклаву", "takes off his mask", "without his mask", "mask off"];
  const maskOnWords = ["надел маску", "натянул балаклаву", "в маске", "puts on his mask", "mask on"];

  function getSettings() {
    const ctx = SillyTavern.getContext();
    if (!ctx.extensionSettings[EXT_NAME]) {
      ctx.extensionSettings[EXT_NAME] = structuredClone(defaultSettings);
    }
    const s = ctx.extensionSettings[EXT_NAME];

    // Гарантируем, что всегда есть хотя бы один профиль и один костюм
    if (!s.profiles || Object.keys(s.profiles).length === 0) {
      s.profiles = { "Character": { "Default": {} } };
    }
    if (!s.profiles[s.activeProfile]) {
      s.activeProfile = Object.keys(s.profiles)[0];
    }
    const outfits = Object.keys(s.profiles[s.activeProfile]);
    if (outfits.length === 0) {
      s.profiles[s.activeProfile]["Default"] = {};
      s.outfit = "Default";
    } else if (!s.profiles[s.activeProfile][s.outfit]) {
      s.outfit = outfits[0];
    }

    return s;
  }

  function saveSettings() {
    SillyTavern.getContext().saveSettingsDebounced();
  }

  function detectEmotionFromMessage(text) {
    if (!text) return "neutral";
    const lower = text.toLowerCase();

    // 1. Трекер опьянения <emo_intox>
    const intoxMatch = text.match(/<emo_intox>[\s\S]*?<sb>([\s\S]*?)<\/sb>[\s\S]*?<lv>([\s\S]*?)<\/lv>[\s\S]*?<\/emo_intox>/i);
    if (intoxMatch) {
      const sb = intoxMatch[1].toLowerCase();
      const lv = intoxMatch[2].toLowerCase();
      if (!lv.includes("sober") && !lv.includes("трезв")) {
        if (lv.includes("crashing") || lv.includes("отходняк") || lv.includes("ломк")) return "crashing";
        if (lv.includes("tripping") || lv.includes("трип") || lv.includes("галлюц")) return "tripping";
        if (lv.includes("high") || lv.includes("кайф") || sb.match(/drug|наркот|кокаин|трав|weed|meth|lsd|экстази|таблет/)) return "high";
        if (lv.includes("wasted") || lv.includes("стельку") || lv.includes("в хлам") || lv.includes("blackout")) return "wasted";
        if (lv.includes("drunk") || lv.includes("пьян")) return "drunk";
        if (lv.includes("tipsy") || lv.includes("buzzed") || lv.includes("навеселе") || lv.includes("подшофе")) return "tipsy";
      }
    }

    // 2. Трекер возбуждения <emo_psy>
    const psyMatch = text.match(/<emo_psy>[\s\S]*?<lv>([\s\S]*?)<\/lv>[\s\S]*?<\/emo_psy>/i);
    if (psyMatch) {
      const lvText = psyMatch[1].toLowerCase();
      const pctMatch = lvText.match(/(\d{1,3})\s*%/);
      const isArousal = lvText.match(/arousal|возбужд|lust|похот|desire|желани|страст/);
      if (pctMatch && isArousal) {
        const pct = parseInt(pctMatch[1], 10);
        if (pct >= 80) return "overwhelmed";
        if (pct >= 50) return "aroused";
        if (pct >= 25) return "flushed";
      }
    }

    // 3. Поиск по ключевым словам
    const rules = [
      ["traumatized", /травмир|traumatiz|сломлен/],
      ["terrified", /в ужасе|terrified|паник/],
      ["stressed", /стресс|stressed/],
      ["afraid", /боит|страх|испуг|afraid|scared/],
      ["livid", /вне себя|livid|свиреп/],
      ["furious", /ярост|furious/],
      ["enraged", /бешенств|enraged/],
      ["angry", /злит|бесит|angry|snarl|growl/],
      ["yandere", /яндере|yandere|никому не отдам/],
      ["obsession", /одержим|obsession/],
      ["overwhelmed", /на грани|конча|overwhelmed|climax/],
      ["aroused", /возбужд|aroused|желает|стоит|тяжело дыш/],
      ["flushed", /красне|смущ|румян|flushed|blush/],
      ["passion", /страст|passion/],
      ["amorousness", /влюблен|amorous/],
      ["hopeless", /безнадёж|hopeless/],
      ["miserable", /разбит|несчаст|miserable/],
      ["depressed", /депресс|depressed/],
      ["sad", /груст|печал|слез|sad|sigh/],
      ["euphoric", /эйфори|euphoric/],
      ["manic", /маниакал|manic/],
      ["ecstatic", /восторг|ecstatic/],
      ["happy", /улыб|смеет|радост|happy|smile|grin/],
      ["disgusting", /омерзен|disgusting/],
      ["disgust", /отвращ|disgust|тошнит/],
      ["relaxed", /расслаб|спокоен|relaxed/]
    ];

    for (const [emo, regex] of rules) {
      if (regex.test(lower)) return emo;
    }
    return "neutral";
  }

  function resolveSprite(profileObj, outfit, emotion) {
    if (!profileObj) return "";
    const pack = profileObj[outfit] || Object.values(profileObj)[0] || {};
    let curr = emotion;
    const visited = new Set();
    while (curr && !visited.has(curr)) {
      if (pack[curr]) return pack[curr];
      visited.add(curr);
      curr = EMOTIONS[curr]?.fallback;
    }
    return pack.neutral || "";
  }

  function createWidget() {
    if (document.getElementById("omori-frame-widget")) return;
    const widget = document.createElement("div");
    widget.id = "omori-frame-widget";
    widget.innerHTML = `
      <div class="omori-titlebar" id="omori-drag-handle">
        <span class="omori-char-name" id="omori-char-name">Character</span>
        <div class="omori-win-controls">
          <div class="omori-win-btn">_</div>
          <div class="omori-win-btn">□</div>
          <div class="omori-win-btn">×</div>
        </div>
      </div>
      <div class="omori-emotion-bar" id="omori-emotion-label">NEUTRAL</div>
      <div class="omori-viewport" id="omori-viewport" data-emotion="neutral">
        <img id="omori-sprite-img" src="" alt="" />
      </div>
    `;
    document.body.appendChild(widget);
    initDragging(widget, document.getElementById("omori-drag-handle"));
    applyVisuals();
  }

  function initDragging(widget, handle) {
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    handle.addEventListener("pointerdown", (e) => {
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      const r = widget.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
    });
    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      widget.style.left = `${ox + (e.clientX - sx)}px`;
      widget.style.top = `${oy + (e.clientY - sy)}px`;
      widget.style.right = "auto";
    });
    handle.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      handle.releasePointerCapture(e.pointerId);
      const r = widget.getBoundingClientRect();
      const s = getSettings();
      s.posX = r.left; s.posY = r.top;
      saveSettings();
    });
  }

  function applyVisuals() {
    const s = getSettings();
    const w = document.getElementById("omori-frame-widget");
    const img = document.getElementById("omori-sprite-img");
    if (!w) return;
    w.classList.toggle("hidden", !s.enabled);
    w.style.width = `${s.size}px`;
    if (s.posX !== null) { w.style.left = `${s.posX}px`; w.style.right = "auto"; }
    if (s.posY !== null) { w.style.top = `${s.posY}px`; }
    if (img) img.classList.toggle("no-anim", !s.animate);
  }

  function updateFrame(forcedEmotion = null) {
    const ctx = SillyTavern.getContext();
    const s = getSettings();
    const cardName = ctx.name2 || s.activeProfile;

    const nameEl = document.getElementById("omori-char-name");
    if (nameEl) nameEl.textContent = s.useCharCardName ? cardName : s.activeProfile;

    const chat = ctx.chat || [];
    const lastMsg = [...chat].reverse().find((m) => !m.is_user)?.mes || "";
    const lowerMsg = lastMsg.toLowerCase();

    // Умное авто-переключение костюма (если у персонажа есть костюмы с mask / nomask или маск / без маск)
    const profileObj = s.profiles[s.activeProfile] || {};
    const outfitNames = Object.keys(profileObj);
    if (maskOffWords.some((w) => lowerMsg.includes(w))) {
      const noMaskOutfit = outfitNames.find((n) => /nomask|без маск|no mask/i.test(n));
      if (noMaskOutfit) { s.outfit = noMaskOutfit; renderOutfitSelect(); }
    } else if (maskOnWords.some((w) => lowerMsg.includes(w))) {
      const maskOutfit = outfitNames.find((n) => /(^|\s)(mask|в маск|маск)/i.test(n) && !/nomask|без маск/i.test(n));
      if (maskOutfit) { s.outfit = maskOutfit; renderOutfitSelect(); }
    }

    const emo = forcedEmotion || detectEmotionFromMessage(lastMsg);
    const emoData = EMOTIONS[emo] || EMOTIONS.neutral;

    const labelEl = document.getElementById("omori-emotion-label");
    const vpEl = document.getElementById("omori-viewport");
    const imgEl = document.getElementById("omori-sprite-img");

    if (labelEl) labelEl.textContent = s.lang === "ru" ? emoData.ru : emoData.en;
    if (vpEl) vpEl.setAttribute("data-emotion", emo);

    const spriteSrc = resolveSprite(profileObj, s.outfit, emo);
    if (imgEl) {
      imgEl.src = spriteSrc;
      imgEl.style.visibility = spriteSrc ? "visible" : "hidden";
    }
  }

  function renderProfileSelect() {
    const s = getSettings();
    const sel = $("#omori-profile-select");
    sel.empty();
    Object.keys(s.profiles).forEach((name) => {
      sel.append(`<option value="${name}" ${name === s.activeProfile ? "selected" : ""}>${name}</option>`);
    });
  }

  function renderOutfitSelect() {
    const s = getSettings();
    const sel = $("#omori-outfit-select");
    sel.empty();
    const outfits = Object.keys(s.profiles[s.activeProfile] || {});
    outfits.forEach((name) => {
      sel.append(`<option value="${name}" ${name === s.outfit ? "selected" : ""}>${name}</option>`);
    });
  }

  function renderSpriteList() {
    const s = getSettings();
    const container = $("#omori-sprite-list");
    container.empty();
    const pack = s.profiles[s.activeProfile]?.[s.outfit] || {};

    Object.entries(EMOTIONS).forEach(([key, data]) => {
      const label = s.lang === "ru" ? `${data.ru} (${data.en})` : data.en;
      const src = pack[key] || "";
      const row = $(`
        <div class="omori-sprite-row">
          <img class="omori-sprite-thumb" src="${src}" style="visibility:${src ? "visible" : "hidden"}" />
          <span style="flex:1;overflow:hidden;text-overflow:ellipsis;">${label}</span>
          <label class="menu_button" style="padding:2px 6px;margin:0;cursor:pointer;">
            PNG
            <input type="file" accept="image/png,image/webp" style="display:none;" data-emo="${key}" />
          </label>
          ${src ? `<button class="menu_button omori-del-sprite" data-emo="${key}" style="padding:2px 6px;">×</button>` : ""}
        </div>
      `);

      row.find("input[type='file']").on("change", function (e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          s.profiles[s.activeProfile][s.outfit][key] = reader.result;
          saveSettings();
          renderSpriteList();
          updateFrame(key);
        };
        reader.readAsDataURL(file);
      });

      row.find(".omori-del-sprite").on("click", function () {
        delete s.profiles[s.activeProfile][s.outfit][key];
        saveSettings();
        renderSpriteList();
        updateFrame();
      });

      container.append(row);
    });
  }

  function refreshAllUI() {
    renderProfileSelect();
    renderOutfitSelect();
    renderSpriteList();
    updateFrame();
  }

  function addSettingsUI() {
    const s = getSettings();
    const html = `
      <div class="inline-drawer">
        <div class="inline-drawer-toggle inline-drawer-header">
          <b>Omori Character Frame</b>
          <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
        </div>
        <div class="inline-drawer-content">
          <label class="checkbox_label">
            <input type="checkbox" id="omori-enable" ${s.enabled ? "checked" : ""}/>
            <span>Показать фрейм / Show frame</span>
          </label>
          <label class="checkbox_label">
            <input type="checkbox" id="omori-use-card-name" ${s.useCharCardName ? "checked" : ""}/>
            <span>Имя из карточки {{char}} / Use {{char}} name</span>
          </label>
          <label class="checkbox_label">
            <input type="checkbox" id="omori-anim" ${s.animate ? "checked" : ""}/>
            <span>Анимация (idle) / Idle animation</span>
          </label>

          <div style="margin-top:8px;">
            <label>Язык / Language:</label>
            <select id="omori-lang" class="text_pole">
              <option value="ru" ${s.lang === "ru" ? "selected" : ""}>Русский (RU)</option>
              <option value="en" ${s.lang === "en" ? "selected" : ""}>English (EN)</option>
            </select>
          </div>

          <div style="margin-top:8px;">
            <label>Размер / Size: <span id="omori-size-val">${s.size}</span>px</label>
            <input type="range" id="omori-size" min="100" max="240" value="${s.size}" style="width:100%;" />
          </div>

          <hr/>
          <label>Персонаж / Character:</label>
          <div style="display:flex;gap:4px;align-items:center;margin-top:4px;">
            <select id="omori-profile-select" class="text_pole" style="flex:1;"></select>
            <button id="omori-add-profile" class="menu_button" title="Добавить">+</button>
            <button id="omori-ren-profile" class="menu_button" title="Переименовать">✎</button>
            <button id="omori-del-profile" class="menu_button" title="Удалить">×</button>
          </div>

          <label style="display:block;margin-top:8px;">Костюм / Outfit:</label>
          <div style="display:flex;gap:4px;align-items:center;margin-top:4px;">
            <select id="omori-outfit-select" class="text_pole" style="flex:1;"></select>
            <button id="omori-add-outfit" class="menu_button" title="Добавить">+</button>
            <button id="omori-ren-outfit" class="menu_button" title="Переименовать">✎</button>
            <button id="omori-del-outfit" class="menu_button" title="Удалить">×</button>
          </div>

          <div id="omori-sprite-list" style="max-height:260px;overflow-y:auto;margin-top:8px;"></div>
        </div>
      </div>
    `;

    $("#extensions_settings").append(html);
    refreshAllUI();

    $("#omori-enable").on("change", function () { s.enabled = this.checked; applyVisuals(); saveSettings(); });
    $("#omori-use-card-name").on("change", function () { s.useCharCardName = this.checked; updateFrame(); saveSettings(); });
    $("#omori-anim").on("change", function () { s.animate = this.checked; applyVisuals(); saveSettings(); });
    $("#omori-lang").on("change", function () { s.lang = this.value; renderSpriteList(); updateFrame(); saveSettings(); });
    $("#omori-size").on("input", function () {
      s.size = Number(this.value);
      $("#omori-size-val").text(s.size);
      applyVisuals(); saveSettings();
    });

    // Управление персонажами
    $("#omori-profile-select").on("change", function () {
      s.activeProfile = this.value;
      s.outfit = Object.keys(s.profiles[s.activeProfile])[0] || "Default";
      saveSettings();
      refreshAllUI();
    });

    $("#omori-add-profile").on("click", function () {
      const name = prompt("Имя нового персонажа:");
      if (!name || !name.trim()) return;
      const clean = name.trim();
      if (!s.profiles[clean]) s.profiles[clean] = { "Default": {} };
      s.activeProfile = clean;
      s.outfit = Object.keys(s.profiles[clean])[0];
      saveSettings();
      refreshAllUI();
    });

    $("#omori-ren-profile").on("click", function () {
      const oldName = s.activeProfile;
      const newName = prompt("Новое имя персонажа:", oldName);
      if (!newName || !newName.trim() || newName.trim() === oldName) return;
      const clean = newName.trim();
      if (s.profiles[clean]) { alert("Персонаж с таким именем уже есть."); return; }
      s.profiles[clean] = s.profiles[oldName];
      delete s.profiles[oldName];
      s.activeProfile = clean;
      saveSettings();
      refreshAllUI();
    });

    $("#omori-del-profile").on("click", function () {
      const name = s.activeProfile;
      if (!confirm(`Удалить персонажа "${name}" и все его спрайты?`)) return;
      delete s.profiles[name];
      if (Object.keys(s.profiles).length === 0) {
        s.profiles["Character"] = { "Default": {} };
      }
      s.activeProfile = Object.keys(s.profiles)[0];
       s.activeProfile = Object.keys(s.profiles)[0];
      s.outfit = Object.keys(s.profiles[s.activeProfile])[0];
      saveSettings();
      refreshAllUI();
    });

    // Управление костюмами
    $("#omori-outfit-select").on("change", function () {
      s.outfit = this.value;
      saveSettings();
      renderSpriteList();
      updateFrame();
    });

    $("#omori-add-outfit").on("click", function () {
      const name = prompt("Название костюма (например, В маске / Без маски):");
      if (!name || !name.trim()) return;
      const clean = name.trim();
      if (!s.profiles[s.activeProfile][clean]) {
        s.profiles[s.activeProfile][clean] = {};
      }
      s.outfit = clean;
      saveSettings();
      renderOutfitSelect();
      renderSpriteList();
      updateFrame();
    });

    $("#omori-ren-outfit").on("click", function () {
      const oldName = s.outfit;
      const newName = prompt("Новое название костюма:", oldName);
      if (!newName || !newName.trim() || newName.trim() === oldName) return;
      const clean = newName.trim();
      if (s.profiles[s.activeProfile][clean]) { alert("Костюм с таким названием уже есть."); return; }
      s.profiles[s.activeProfile][clean] = s.profiles[s.activeProfile][oldName];
      delete s.profiles[s.activeProfile][oldName];
      s.outfit = clean;
      saveSettings();
      renderOutfitSelect();
      renderSpriteList();
      updateFrame();
    });

    $("#omori-del-outfit").on("click", function () {
      const name = s.outfit;
      if (!confirm(`Удалить костюм "${name}"?`)) return;
      delete s.profiles[s.activeProfile][name];
      if (Object.keys(s.profiles[s.activeProfile]).length === 0) {
        s.profiles[s.activeProfile]["Default"] = {};
      }
      s.outfit = Object.keys(s.profiles[s.activeProfile])[0];
      saveSettings();
      renderOutfitSelect();
      renderSpriteList();
      updateFrame();
    });
  }

  jQuery(async () => {
    createWidget();
    addSettingsUI();
    const { eventSource, event_types } = SillyTavern.getContext();
    eventSource.on(event_types.CHAT_CHANGED, () => updateFrame("neutral"));
    eventSource.on(event_types.MESSAGE_RECEIVED, () => updateFrame());
    updateFrame("neutral");
  });
})();
