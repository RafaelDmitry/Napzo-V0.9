"use strict";
// Set only public HTTPS links. Empty links are labelled "Coming soon".
const links = {
  github: "https://github.com/RafaelDmitry/Napzo-V0.9",
  linkedin: "",
  direct: "",
  googlePlay: "",
  appleStore: "",
  saweria: "",
  trakteer: "",
  kofi: "",
  paypal: "",
  qris: "",
};

const $ = (id) => document.getElementById(id);
const icons = {
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  bell: "M5 10a7 7 0 1 1 14 0q0 5 2 7H3q2-2 2-7M10 21h4",
  play: "M6 4v16l14-8Z",
  sound: "M11 4 6 9H3v6h3l5 5ZM15 8q4 4 0 8m3-11q7 7 0 14",
  vibe: "M8 4h8v16H8ZM5 8v8M2 10v4M19 8v8m3-6v4",
  both: "M7 11a5 5 0 1 1 10 0q0 4 2 6H5q2-2 2-6M10 20h4M3 12q0-6 4-8m14 8q0-6-4-8",
  edit: "m4 16 12-12q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4",
  loc: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v4m0 14v4M1 12h4m14 0h4m-8 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.4",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.2",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  x: "M5 5l14 14M5 19 19 5",

  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  book: "M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  chevron: "m9 5 7 7-7 7",
  download: "M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4",
  chat: "M21 11a9 9 0 0 1-12 9l-6 1 1-6a9 9 0 1 1 17-4ZM8 10h8m-8 4h5",
  heart: "M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z",
  moon: "M20.8 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 10.8 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  home: "m3 10 9-8 9 8v11h-6v-7H9v7H3Z",
  save: "M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4Z",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-6 8-6t8 6",
  chart: "M2 12h5l3-9 4 18 3-9h5",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7Z",
  settings:
    "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  route: "M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0h10a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h10a3 3 0 1 0 3-3",
  radius: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.1",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l3 2",
  lock: "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3",
};
const icon = (key) =>
  '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="' + icons[key] + '"/></svg>';
// Share v0.9 dashboard preferences without writing to the original Railway site.
const prefs = {};
function readSetting(key, fallback) {
  try { return localStorage.getItem("ticket." + key) ?? fallback; }
  catch { return fallback; }
}
function saveSetting(key, value) {
  try { localStorage.setItem("ticket." + key, value); } catch {}
}
function syncLanding() {
  prefs.lang = readSetting("id", "0") === "1" ? "id" : "en";
  prefs.theme = readSetting("theme", "night") === "day" ? "light" : "dark";
  prefs.motion = readSetting("motion", "1") === "1";
  translate();
  themeUI();
}
const tr = (en, id) => prefs.lang === "id" ? id : en;
function label(el, text) {
  el.title = text;
  el.setAttribute("aria-label", text);
}
function translate() {
  document.documentElement.lang = prefs.lang;
  document.querySelectorAll("[data-idn]").forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = tr(el.dataset.en, el.dataset.idn);
  });
  $("lang").querySelector("span").textContent = prefs.lang.toUpperCase();
  label($("lang"), tr("Language", "Bahasa"));
  document.querySelectorAll(".close,.closePrompt").forEach((el) => label(el, tr("Close", "Tutup")));
  label(
    document.querySelector(".sign"),
    tr("Sign in with Google · Coming soon", "Masuk dengan Google · Segera hadir"),
  );
}
document.querySelectorAll("i[data-i]").forEach((el) => (el.outerHTML = icon(el.dataset.i)));
function themeUI() {
  const light = prefs.theme === "light";
  document.documentElement.dataset.theme = light ? "light" : "dark";
  document.documentElement.classList.toggle("still", !prefs.motion);
  document.querySelector('meta[name="theme-color"]').content = light ? "#fff9ed" : "#100f20";
  $("theme").innerHTML = icon(light ? "moon" : "sun");
  label($("theme"), light ? tr("Dark theme", "Tema gelap") : tr("Light theme", "Tema terang"));
}
$("theme").onclick = () => {
  prefs.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  themeUI();
  saveSetting("theme", prefs.theme === "light" ? "day" : "night");
};
$("lang").onclick = () => {
  prefs.lang = prefs.lang === "en" ? "id" : "en";
  saveSetting("id", prefs.lang === "id" ? "1" : "0");
  translate();
  themeUI();
};
function options(group, val) {
  return Object.entries(group)
    .map(
      ([key, text]) =>
        '<option value="' + key + '" ' + (val === key ? "selected" : "") + ">" + text + "</option>",
    )
    .join("");
}
const modal = $("modal");
function popup(title, body = "", owl = false) {
  $("content").className = owl ? "tour" : "";
  $("content").innerHTML =
    (owl ? '<div class="zozo friendly"></div>' : "") +
    '<h2 id="modalTitle">' +
    title +
    "</h2>" +
    body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const soon = () => tr("Coming soon", "Segera hadir");
const backBtn = () =>
  '<button class="wide soft" data-act="close">' + tr("Got it", "Mengerti") + "</button>";
function upcoming(title, description) {
  popup(title, '<p class="tag">' + soon() + "</p><p>" + description + "</p>" + backBtn());
}
function choices(title, desc, items) {
  popup(
    title,
    "<p>" +
      desc +
      "</p>" +
      Object.entries(items)
        .map(([key, name]) =>
          external(key)
            ? '<a class="row" href="' +
              links[key] +
              '" target="_blank" rel="noopener noreferrer">' +
              name +
              icon("arrow") +
              "</a>"
            : '<div class="row">' + name + "<small>" + soon() + "</small></div>",
        )
        .join(""),
  );
}
function external(key) {
  return /^https:\/\/[^"'<>\s]+$/.test(links[key] || "");
}
function feedback() {
  popup(
    tr("Feedback", "Masukan"),
    `<p>${tr("Create a message to share manually. Nothing is sent or saved by Napzo.", "Buat pesan untuk dibagikan sendiri. Napzo tidak mengirim atau menyimpan pesan ini.")}</p>
 <form id="feedbackForm">
 <div id="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map((i) => '<button type="button" aria-label="' + i + '/5" aria-pressed="false">★</button>').join("")}</div>
 <label>${tr("Category", "Kategori")}<select name="category">${options({ feedback: tr("Feedback", "Masukan"), bug: "Bug", feature: tr("Feature request", "Permintaan fitur"), other: tr("Suggestion", "Saran") }, "feedback")}</select></label>
 <label>${tr("Your message", "Pesan kamu")}<textarea name="message" required maxlength="2000" rows="4"></textarea></label>
 <label class="check"><input name="anonymous" type="checkbox" checked>${tr("Anonymous", "Anonim")}</label>
 <label id="emailRow" hidden>Email (${tr("optional", "opsional")})<input name="email" type="email" maxlength="240" disabled></label>
 <button id="copy" class="wide primary">${tr("Copy feedback", "Salin masukan")}</button>
 <small id="result" role="status"></small><textarea readonly id="fallback" hidden rows="6"></textarea>
 </form>`,
  );
  const form = $("feedbackForm"),
    f = form.elements,
    result = $("result"),
    fallback = $("fallback");
  let rating = 0;
  const stars = [...$("stars").children];
  stars.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        rating = i + 1;
        stars.forEach((b, j) => {
          b.classList.toggle("lit", j < rating);
          b.setAttribute("aria-pressed", String(j === i));
        });
        result.textContent = "";
        fallback.hidden = true;
      }),
  );
  f.anonymous.onchange = () => {
    f.email.disabled = $("emailRow").hidden = f.anonymous.checked;
  };
  form.oninput = () => {
    result.textContent = "";
    fallback.hidden = true;
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!rating || !f.message.value.trim()) {
      result.textContent = tr("Choose a rating and write a message.", "Pilih bintang dan tulis pesan.");
      return;
    }
    const out = [
      "Napzo v0.9 · " + f.category.selectedOptions[0].textContent,
      rating + "/5",
      f.message.value.trim(),
      f.anonymous.checked ? tr("Anonymous", "Anonim") : f.email.value,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(out);
      result.textContent = tr("Copied! Paste it into your message.", "Tersalin! Tempel ke pesanmu.");
    } catch {
      fallback.hidden = false;
      fallback.value = out;
      fallback.select();
      result.textContent = tr(
        "Select and copy this text manually.",
        "Pilih dan salin teks ini secara manual.",
      );
    }
  };
}
function action(key) {
  const info = {
    login: [
      tr("Sign in with Google", "Masuk dengan Google"),
      tr(
        "Use Napzo as a guest for now. Account sync is planned.",
        "Untuk sekarang gunakan Napzo sebagai tamu. Sinkronisasi akun sedang direncanakan.",
      ),
    ],
    linkedin: [
      "LinkedIn",
      tr("The profile link has not been added yet.", "Tautan profil belum ditambahkan."),
    ],
    github: ["GitHub", tr("Repository link pending.", "Tautan repositori belum tersedia.")],
  };
  if (["github", "linkedin"].includes(key) && external(key))
    return window.open(links[key], "_blank", "noopener,noreferrer");
  if (Object.hasOwn(info, key)) return upcoming(...info[key]);
  switch (key) {
    case "guide":
      return guide();
    case "close": return modal.close();
    case "feedback":
      return feedback();
    case "download":
      return choices(
        tr("Download App", "Unduh Aplikasi"),
        tr("You can use Napzo in your browser today.", "Napzo sudah bisa digunakan melalui browser."),
        { direct: "Desktop / Web", googlePlay: "Google Play Store", appleStore: "Apple App Store" },
      );
    case "donate":
      return choices(
        tr("Support Us", "Dukung Kami"),
        tr(
          "Donations are optional. Thank you for supporting Napzo!",
          "Donasi bersifat sukarela. Terima kasih sudah mendukung Napzo!",
        ),
        { saweria: "Saweria", trakteer: "Trakteer", kofi: "Ko-fi", paypal: "PayPal", qris: "QRIS" },
      );
    case "privacy":
      return popup(
        tr("Privacy", "Privasi"),
        "<p>" +
          tr(
            "GPS requires permission. Your browser calculates distances. Preferences and tickets you choose to remember stay on this device.",
            "GPS memerlukan izin. Browser menghitung jarak. Preferensi dan tiket yang kamu pilih untuk disimpan tetap di perangkat ini.",
          ) +
          "</p><p>" +
          tr(
            "Map services receive the area you view. Photon receives submitted searches. Automatic routing sends your route endpoints to the routing service. These services can see your IP address.",
            "Layanan peta menerima area yang kamu lihat. Photon menerima pencarian yang kamu kirim. Rute otomatis mengirim titik awal dan tujuan ke layanan rute. Layanan ini dapat melihat alamat IP kamu.",
          ) +
          "</p><p>" +
          tr(
            "Clear site data to remove local settings and saved tickets. Feedback is only copied when you ask.",
            "Hapus data situs untuk menghapus pengaturan dan tiket yang tersimpan. Masukan hanya disalin saat kamu meminta.",
          ) +
          "</p>" +
          backBtn(),
      );
    case "terms":
      return popup(
        tr("Terms of use", "Ketentuan penggunaan"),
        "<p>" +
          tr(
            "Napzo is a travel reminder for passengers. GPS errors, device settings, low power or a hidden tab can delay or silence the alarm. Use a backup reminder for important stops.",
            "Napzo adalah pengingat perjalanan bagi penumpang. Galat GPS, setelan perangkat, hemat daya, atau tab tersembunyi bisa menunda atau membisukan alarm. Gunakan pengingat cadangan untuk tujuan penting.",
          ) +
          "</p><p>" +
          tr("Do not operate Napzo while driving.", "Jangan mengoperasikan Napzo saat mengemudi.") +
          "</p>" +
          backBtn(),
      );
  }
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-act]");
  if (button) action(button.dataset.act);
});
function guide(n = 0) {

  const steps = [
    [
      tr("Hi, I’m Zozo!", "Hai, aku Zozo!"),
      tr(
        "I’ll help you set a location alarm. Allow location access on the map to find yourself, or try a simulation without GPS.",
        "Yuk, pasang alarm lokasi! Izinkan akses lokasi di peta untuk menemukan posisimu, atau coba simulasi tanpa GPS.",
      ),
    ],
    [
      tr("Pin your stop", "Tandai tujuanmu"),
      tr(
        "Search for a place anywhere in the world and select a result. Or tap the map or enter coordinates. My location centers the blue dot without moving your pin.",
        "Cari tempat di seluruh dunia dan pilih salah satu hasilnya. Bisa juga ketuk peta atau masukkan koordinat. Tombol bidik memusatkan titik biru tanpa memindahkan pin.",
      ),
    ],
    [
      tr("Make it yours", "Atur alarmmu"),
      tr(
        "Choose your transport. Radius uses straight-line distance, Route follows your path and ETA uses the time left. For flights and boats, you can enter your ticket manually.",
        "Pilih moda perjalanan. Radius menghitung jarak lurus, Rute mengikuti jalur, dan ETA memakai sisa waktu. Untuk pesawat dan kapal, kamu bisa mengisi tiket secara manual.",
      ),
    ],
    [
      tr("Ready to travel?", "Siap berangkat?"),
      tr(
        "Test sound or vibration first. Choose Try simulation to practice, or Start alarm for your trip. Keep this tab visible and the screen on. Stop the alarm when you arrive.",
        "Tes suara atau getaran dulu. Pilih Coba simulasi untuk berlatih atau Aktifkan alarm untuk perjalananmu. Biarkan tab terbuka dan layar menyala. Matikan alarm saat tiba.",
      ),
    ],
  ];
  const last = n === steps.length - 1;
  popup(
    steps[n][0],
    `<p>${steps[n][1]}</p><div class="steps">${steps.map((_, i) => '<b class="' + (n === i ? "current" : "") + '"></b>').join("")}</div>
 <div class="line"><button class="soft" id="previous">${n ? tr("Back", "Kembali") : tr("Skip", "Lewati")}</button><button id="next" class="primary">${last ? tr("Get started", "Mulai") : tr("Next", "Lanjut")}${icon("arrow")}</button></div>`,
    true,
  );
  $("previous").onclick = () => (n ? guide(n - 1) : $("modal").close());
  $("next").onclick = () => {
    if (!last) return guide(n + 1);
    $("modal").close();
    location.assign($("openApp").href);
  };
  $("next").focus();
}
syncLanding();
addEventListener("pageshow", event => { if (event.persisted) syncLanding(); });
/*
 * Interaction references from 21st.dev. Native CSS and JS implementations.
 * Horizontal Theme Wipe Toggle · Arunachalam · https://21st.dev/@arunachalam/components/theme-wipe-toggle
 * Magic Button (no rainbow) · Lucas Bassetti · https://21st.dev/@lucasbassetti/components/magic-button/no-rainbow
 */
(() => {
  const root = document.documentElement;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const switchTheme = $("theme").onclick;
  $("theme").onclick = () => {
    if (document.body.classList.contains("app") ||
        !document.startViewTransition || !prefs.motion || media.matches) return switchTheme();
    document.startViewTransition(switchTheme);
  };
  const owl = document.querySelector(".sleep");
  const showGuide = () => guide();
  owl.onclick = showGuide;
  owl.onkeydown = e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      showGuide();
    }
  };
  const updateA11y = () => label(owl, tr("Zozo · Guide", "Zozo · Cara pakai"));
  updateA11y();
  new MutationObserver(updateA11y).observe(root, { attributes: true, attributeFilter: ["lang"] });
})();
