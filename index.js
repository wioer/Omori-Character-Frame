(function () {
  const EXT_NAME = "omori_character_frame_v2";

  // Эмоции: подписи RU/EN, цвет пиксельной надписи, цвета дизеринг-фона (top -> bottom) или тип вихря
  const EMOTIONS = {
    neutral:     { en: "NEUTRAL",      ru: "НЕЙТРАЛЬНЫЙ",  color: "#ffffff", bg: ["#000000", "#ffffff"], fallback: "neutral" },
    toast:       { en: "TOAST",        ru: "ВЫРУБЛЕН",     color: "#d4b483", bg: ["#000000", "#2b2016"], fallback: "neutral" },
    // Радость
    happy:       { en: "HAPPY",        ru: "РАДОСТЬ",      color: "#fff266", bg: ["#fff033", "#ff88cc"], fallback: "neutral" },
    ecstatic:    { en: "ECSTATIC",     ru: "ВОСТОРГ",      color: "#ffee33", bg: ["#ffee00", "#ff55b5"], fallback: "happy" },
    manic:       { en: "MANIC",        ru: "МАНИЯ",        color: "#ffdd00", bg: ["#ffcc00", "#ff0066"], fallback: "happy" },
    euphoric:    { en: "EUPHORIC",     ru: "ЭЙФОРИЯ",      color: "#ffee55", bg: ["#ff0066", "#ffe600"], vortex: "#24000e", fallback: "happy" },
    // Злость
    angry:       { en: "ANGRY",        ru: "ЗЛОСТЬ",       color: "#ff5533", bg: ["#ffbb00", "#ff1a00"], fallback: "neutral" },
    enraged:     { en: "ENRAGED",      ru: "БЕШЕНСТВО",    color: "#ff3322", bg: ["#ff7700", "#cc0000"], fallback: "angry" },
    furious:     { en: "FURIOUS",      ru: "ЯРОСТЬ",       color: "#ff2222", bg: ["#990000", "#ff0000"], fallback: "angry" },
    livid:       { en: "LIVID",        ru: "ВНЕ СЕБЯ",     color: "#ff1111", bg: ["#ff2200", "#550000"], vortex: "#000000", fallback: "angry" },
    // Грусть
    sad:         { en: "SAD",          ru: "ГРУСТЬ",       color: "#66ccff", bg: ["#0033cc", "#00e5ff"], fallback: "neutral" },
    depressed:   { en: "DEPRESSED",    ru: "ДЕПРЕССИЯ",    color: "#55aaff", bg: ["#001f7a", "#0099bb"], fallback: "sad" },
    miserable:   { en: "MISERABLE",    ru: "РАЗБИТ",       color: "#4488ee", bg: ["#000d44", "#004477"], fallback: "sad" },
    hopeless:    { en: "HOPELESS",     ru: "БЕЗНАДЁЖНОСТЬ",color: "#3377dd", bg: ["#00ccff", "#1a0066"], vortex: "#000000", fallback: "sad" },
    // Влюблённость / Одержимость
    amorousness: { en: "AMOROUSNESS",  ru: "ВЛЮБЛЁННОСТЬ", color: "#ff77bb", bg: ["#ff4da6", "#ffc2e2"], fallback: "neutral" },
    passion:     { en: "PASSION",      ru: "СТРАСТЬ",      color: "#ff4499", bg: ["#ff1a75", "#ff85c2"], fallback: "amorousness" },
    obsession:   { en: "OBSESSION",    ru: "ОДЕРЖИМОСТЬ",  color: "#ff33cc", bg: ["#aa0088", "#ff00cc"], fallback: "amorousness" },
    yandere:     { en: "YANDERE",      ru: "ЯНДЕРЕ",       color: "#ff2288", bg: ["#ff6600", "#cc0066"], vortex: "#1a001a", fallback: "obsession" },
    // Отвращение
    aversion:    { en: "AVERSION",     ru: "НЕПРИЯЗНЬ",    color: "#66ff33", bg: ["#11bb00", "#ccff00"], fallback: "neutral" },
    disgust:     { en: "DISGUST",      ru: "ОТВРАЩЕНИЕ",   color: "#55ee22", bg: ["#0d8800", "#99cc00"], fallback: "aversion" },
    nasty:       { en: "NASTY",        ru: "МЕРЗОСТЬ",     color: "#44cc11", bg: ["#085500", "#669900"], fallback: "disgust" },
    disgusting:  { en: "DISGUSTING",   ru: "ОМЕРЗЕНИЕ",    color: "#77ff33", bg: ["#99ff00", "#005522"], vortex: "#0a140a", fallback: "disgust" },
    // Расслабленность / Слабость
    relaxed:     { en: "RELAXED",      ru: "РАССЛАБЛЕН",   color: "#cc77ff", bg: ["#bb33ff", "#3333ff"], fallback: "neutral" },
    weakened:    { en: "WEAKENED",     ru: "ОСЛАБЛЕН",     color: "#aa55ee", bg: ["#8822cc", "#2211aa"], fallback: "relaxed" },
    weak:        { en: "WEAK",         ru: "ОБЕССИЛЕН",    color: "#8844cc", bg: ["#551188", "#110066"], fallback: "weakened" },
    atonic:      { en: "ATONIC",       ru: "БЕЗ СИЛ",      color: "#7733aa", bg: ["#220088", "#4d004d"], vortex: "#120012", fallback: "weak" },
    // Страх
    afraid:      { en: "AFRAID",       ru: "СТРАХ",        color: "#cccccc", bg: ["#0d0d0d", "#444444"], fallback: "neutral" },
    stressed:    { en: "STRESSED OUT", ru: "СТРЕСС",       color: "#ffffff", bg: ["#000000", "#222222"], noise: true, fallback: "afraid" },
    terrified:   { en: "TERRIFIED",    ru: "УЖАС",         color: "#ff4444", bg: ["#7a0000", "#110000"], vortex: "#000000", fallback: "afraid" },
    traumatized: { en: "TRAUMATIZED",  ru: "ТРАВМИРОВАН",  color: "#ffffff", bg: ["#ffffff", "#000000"], rings: true, fallback: "terrified" },
    // Алкоголь (<emo_intox>)
    tipsy:       { en: "TIPSY",        ru: "НАВЕСЕЛЕ",     color: "#ffcc66", bg: ["#ffb84d", "#cc5200"], fallback: "relaxed" },
    drunk:       { en: "DRUNK",        ru: "ПЬЯН",         color: "#ff9933", bg: ["#d97706", "#7c2d12"], fallback: "tipsy" },
    wasted:      { en: "WASTED",       ru: "В СТЕЛЬКУ",    color: "#ff8822", bg: ["#f59e0b", "#7c2d12"], vortex: "#1a0a04", fallback: "drunk" },
    // Наркотики (<emo_intox>)
    high:        { en: "HIGH",         ru: "ПОД КАЙФОМ",   color: "#55ffee", bg: ["#a855f7", "#06b6d4"], fallback: "relaxed" },
    tripping:    { en: "TRIPPING",     ru: "ТРИП",         color: "#ff66ff", bg: ["#ff00cc", "#00ffcc"], fallback: "high" },
    crashing:    { en: "CRASHING",     ru: "ОТХОДНЯК",     color: "#9ca3af", bg: ["#111827", "#4b5563"], noise: true, fallback: "weak" },
    // Возбуждение (<emo_psy>)
    flushed:     { en: "FLUSHED",      ru: "ВЛЕЧЕНИЕ",     color: "#ff99cc", bg: ["#ff85b3", "#ff3385"], fallback: "amorousness" },
    aroused:     { en: "AROUSED",      ru: "ВОЗБУЖДЁН",    color: "#ff5599", bg: ["#ff1a75", "#880033"], fallback: "flushed" },
    overwhelmed: { en: "OVERWHELMED",  ru: "НА ГРАНИ",     color: "#ff3385", bg: ["#ff4da6", "#99003d"], vortex: "#22000e", fallback: "aroused" }
  };

  const defaultSettings = {
    enabled: true,
    lang: "ru",
    size: 165,
    zoom: 114,
    animate: true,
    useCharCardName: true,
    posX: null,
    posY: 70,
    activeProfile: "Character",
    outfit: "Default",
    profiles: {
      "Character": { "Default": {} }
    }
  };

  const maskOffWords = ["снял маску", "без маски", "стянул балаклаву", "takes off his mask", "without his mask", "mask off"];
  const maskOnWords = ["надел маску", "натянул балаклаву", "в маске", "puts on his mask", "mask on"];

  const labelCache = {};
  const bgCache = {};

  function hexToRgb(hex) {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // Генерация надписи эмоции как 1-битной пиксельной картинки в стиле OMORI
  function generateOmoriLabelImage(text, hexColor) {
    const cacheKey = `${text}_${hexColor}`;
    if (labelCache[cacheKey]) return labelCache[cacheKey];

    const h = 22;
    const temp = document.createElement("canvas");
    const tctx = temp.getContext("2d");
    const fontStr = `bold 17px 'Neucha', 'Comic Sans MS', cursive`;
    tctx.font = fontStr;

    const chars = [...text];
    const spacing = 1.5;
    let totalW = 6;
    const widths = chars.map((ch) => {
      const w = Math.max(5, Math.ceil(tctx.measureText(ch).width));
      totalW += w + spacing;
      return w;
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(40, Math.ceil(totalW + 4));
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.font = fontStr;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";

    // Рисуем каждую букву с лёгким рукописным смещением, как в OMORI
    let x = 4;
    chars.forEach((ch, idx) => {
      const seed = (ch.charCodeAt(0) * 31 + idx * 17) % 10;
      const dy = (seed % 3) - 1; // -1, 0, +1 px
      const rot = ((seed - 5) * 0.012);
      ctx.save();
      ctx.translate(x + widths[idx] / 2, h / 2 + dy + 1);
      ctx.rotate(rot);
      ctx.fillText(ch, -widths[idx] / 2, 0);
      ctx.restore();
      x += widths[idx] + spacing;
    });

    // Жёсткий 1-битный порог альфа-канала (убираем сглаживание -> чистый пиксель-арт)
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    const [r, g, b] = hexToRgb(hexColor || "#ffffff");
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 105) {
        d[i] = r;
        d[i + 1] = g;
        d[i + 2] = b;
        d[i + 3] = 255;
      } else {
        d[i + 3] = 0;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    const url = canvas.toDataURL("image/png");
    labelCache[cacheKey] = url;
    return url;
  }

  // Генерация аутентичного OMORI-фона с матричным дизерингом (Bayer 4x4)
  function generateOmoriBgImage(emoKey) {
    if (bgCache[emoKey]) return bgCache[emoKey];
    const emo = EMOTIONS[emoKey] || EMOTIONS.neutral;
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const d = img.data;

    const bayer = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5]
    ];

    const c1 = hexToRgb(emo.bg[0]);
    const c2 = hexToRgb(emo.bg[1]);
    const cVortex = emo.vortex ? hexToRgb(emo.vortex) : null;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const threshold = (bayer[y & 3][x & 3] + 0.5) / 16;
        let col;

        if (emo.rings) {
          const dx = (x - size / 2) / (size / 2);
          const dy = (y - size / 2) / (size / 2);
          const dist = Math.sqrt(dx * dx + dy * dy);
          const wave = (Math.sin(dist * 18) + 1) / 2;
          col = wave > threshold ? c1 : c2;
        } else if (emo.noise) {
          const rnd = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;
          col = rnd > 0.86 ? [220, 220, 220] : (rnd > 0.4 ? c2 : c1);
        } else if (cVortex) {
          const dx = (x - size / 2) / (size / 2);
          const dy = (y - size / 2) / (size / 2);
          const dist = Math.min(1, Math.sqrt(dx * dx + dy * dy));
          if (dist < 0.42) {
            col = cVortex;
          } else {
            const t = (dist - 0.42) / 0.58;
            col = t > threshold ? c1 : c2;
          }
        } else {
          // Классический вертикальный дизеринг OMORI (сверху вниз)
          const t = Math.max(0, Math.min(1, (y - 6) / (size - 12)));
          col = t > threshold ? c2 : c1;
        }

        d[idx] = col[0];
        d[idx + 1] = col[1];
        d[idx + 2] = col[2];
        d[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    const url = canvas.toDataURL("image/png");
    bgCache[emoKey] = url;
    return url;
  }

  function getSettings() {
    const ctx = SillyTavern.getContext();
    if (!ctx.extensionSettings[EXT_NAME]) {
      ctx.extensionSettings[EXT_NAME] = structuredClone(defaultSettings);
    }
    const s = ctx.extensionSettings[EXT_NAME];
    if (typeof s.zoom !== "number") s.zoom = 114;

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
      <div class="omori-viewport" id="omori-viewport" data-emotion="neutral">
        <div class="omori-emotion-badge">
          <img id="omori-emotion-img" src="" alt="NEUTRAL" />
        </div>
        <div class="omori-sprite-wrap" id="omori-sprite-wrap">
          <img id="omori-sprite-img" src="" alt="" />
        </div>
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
    const wrap = document.getElementById("omori-sprite-wrap");
    if (!w) return;
    w.classList.toggle("hidden", !s.enabled);
    w.style.width = `${s.size}px`;
    if (wrap) wrap.style.setProperty("--omori-zoom", (s.zoom / 100).toFixed(2));
    if (s.posX !== null) { w.style.left = `${s.posX}px`; w.style.right = "auto"; }
    if (s.posY !== null) { w.style.top = `${s.posY}px`; }
    if (img) img.classList.toggle("no-anim", !s.animate);
  }

  let lastRenderedEmo = "neutral";

  function updateFrame(forcedEmotion = null) {
    const ctx = SillyTavern.getContext();
    const s = getSettings();
    const cardName = ctx.name2 || s.activeProfile;

    const nameEl = document.getElementById("omori-char-name");
    if (nameEl) nameEl.textContent = s.useCharCardName ? cardName : s.activeProfile;

    const chat = ctx.chat || [];
    const lastMsg = [...chat].reverse().find((m) => !m.is_user)?.mes || "";
    const lowerMsg = lastMsg.toLowerCase();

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
    lastRenderedEmo = emo;
    const emoData = EMOTIONS[emo] || EMOTIONS.neutral;

    const labelImgEl = document.getElementById("omori-emotion-img");
    const vpEl = document.getElementById("omori-viewport");
    const imgEl = document.getElementById("omori-sprite-img");

    // Пиксельная картинка надписи в стиле OMORI
    const labelText = s.lang === "ru" ? emoData.ru : emoData.en;
    if (labelImgEl) {
      labelImgEl.src = generateOmoriLabelImage(labelText, emoData.color);
      labelImgEl.alt = labelText;
    }

    // Пиксельный дизеринг-фон в стиле OMORI
    if (vpEl) {
      vpEl.setAttribute("data-emotion", emo);
      vpEl.style.backgroundImage = `url("${generateOmoriBgImage(emo)}")`;
    }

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
          <span style="flex:1;overflow:hidden;text-overflow:ellipsis;cursor:pointer;" class="omori-preview-emo" data-emo="${key}" title="Нажми для предпросмотра">${label}</span>
          <label class="menu_button" style="padding:2px 6px;margin:0;cursor:pointer;">
        IMG
        <input type="file" accept="image/png,image/webp,image/gif" style="display:none;" data-emo="${key}" />
        </label>
          ${src ? `<button class="menu_button omori-del-sprite" data-emo="${key}" style="padding:2px 6px;">×</button>` : ""}
        </div>
      `);

      // Клик по названию эмоции сразу показывает её во фрейме (удобно тестить!)
      row.find(".omori-preview-emo").on("click", function () {
        updateFrame(key);
      });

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
            <label>Размер окна / Window size: <span id="omori-size-val">${s.size}</span>px</label>
            <input type="range" id="omori-size" min="110" max="240" value="${s.size}" style="width:100%;" />
          </div>

          <div style="margin-top:6px;">
            <label>Зум спрайта / Sprite zoom: <span id="omori-zoom-val">${s.zoom}</span>%</label>
            <input type="range" id="omori-zoom" min="100" max="140" value="${s.zoom}" style="width:100%;" />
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

          <div style="font-size:11px;opacity:0.7;margin-top:6px;">
            Нажми на название эмоции ниже, чтобы сразу проверить её во фрейме.
          </div>
          <div id="omori-sprite-list" style="max-height:260px;overflow-y:auto;margin-top:4px;"></div>
        </div>
      </div>
    `;

    $("#extensions_settings").append(html);
    refreshAllUI();

    $("#omori-enable").on("change", function () { s.enabled = this.checked; applyVisuals(); saveSettings(); });
    $("#omori-use-card-name").on("change", function () { s.useCharCardName = this.checked; updateFrame(lastRenderedEmo); saveSettings(); });
    $("#omori-anim").on("change", function () { s.animate = this.checked; applyVisuals(); saveSettings(); });
    $("#omori-lang").on("change", function () { s.lang = this.value; renderSpriteList(); updateFrame(lastRenderedEmo); saveSettings(); });
    $("#omori-size").on("input", function () {
      s.size = Number(this.value);
      $("#omori-size-val").text(s.size);
      applyVisuals(); saveSettings();
    });
    $("#omori-zoom").on("input", function () {
      s.zoom = Number(this.value);
      $("#omori-zoom-val").text(s.zoom);
      applyVisuals(); saveSettings();
    });

    $("#omori-profile-select").on("change", function () {
      s.activeProfile = this.value;
      s.outfit = Object.keys(s.profiles[s.activeProfile])[0] || "Default";
      saveSettings(); refreshAllUI();
    });

    $("#omori-add-profile").on("click", function () {
      const name = prompt("Имя нового персонажа:");
      if (!name || !name.trim()) return;
      const clean = name.trim();
      if (!s.profiles[clean]) s.profiles[clean] = { "Default": {} };
      s.activeProfile = clean;
      s.outfit = Object.keys(s.profiles[clean])[0];
      saveSettings(); refreshAllUI();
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
      saveSettings(); refreshAllUI();
    });

    $("#omori-del-profile").on("click", function () {
      const name = s.activeProfile;
      if (!confirm(`Удалить персонажа "${name}" и все его спрайты?`)) return;
      delete s.profiles[name];
      if (Object.keys(s.profiles).length === 0) s.profiles["Character"] = { "Default": {} };
      s.activeProfile = Object.keys(s.profiles)[0];
      s.outfit = Object.keys(s.profiles[s.activeProfile])[0];
      saveSettings(); refreshAllUI();
    });

    $("#omori-outfit-select").on("change", function () {
      s.outfit = this.value;
      saveSettings(); renderSpriteList(); updateFrame(lastRenderedEmo);
    });

    $("#omori-add-outfit").on("click", function () {
      const name = prompt("Название костюма (например, В маске / Без маски):");
      if (!name || !name.trim()) return;
      const clean = name.trim();
      if (!s.profiles[s.activeProfile][clean]) s.profiles[s.activeProfile][clean] = {};
      s.outfit = clean;
      saveSettings(); renderOutfitSelect(); renderSpriteList(); updateFrame(lastRenderedEmo);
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
      saveSettings(); renderOutfitSelect(); renderSpriteList(); updateFrame(lastRenderedEmo);
    });

    $("#omori-del-outfit").on("click", function () {
      const name = s.outfit;
      if (!confirm(`Удалить костюм "${name}"?`)) return;
      delete s.profiles[s.activeProfile][name];
      if (Object.keys(s.profiles[s.activeProfile]).length === 0) s.profiles[s.activeProfile]["Default"] = {};
      s.outfit = Object.keys(s.profiles[s.activeProfile])[0];
      saveSettings(); renderOutfitSelect(); renderSpriteList(); updateFrame(lastRenderedEmo);
    });
  }

  jQuery(async () => {
    createWidget();
    addSettingsUI();

    // Перерисовываем пиксельную надпись сразу после подгрузки рукописного шрифта Neucha
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        Object.keys(labelCache).forEach((k) => delete labelCache[k]);
        updateFrame(lastRenderedEmo);
      });
    }

    const { eventSource, event_types } = SillyTavern.getContext();
    eventSource.on(event_types.CHAT_CHANGED, () => updateFrame("neutral"));
    eventSource.on(event_types.MESSAGE_RECEIVED, () => updateFrame());
    updateFrame("neutral");
  });
})();
