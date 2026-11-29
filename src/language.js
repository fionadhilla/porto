const messages = {
  description: ["Fionadhilla Gustriani’s 3D portfolio. Software Engineering graduate with experience in full-stack development, front-end engineering, and AI integration.", "Portofolio 3D Fionadhilla Gustriani, lulusan Rekayasa Perangkat Lunak dengan pengalaman full-stack, front-end, dan integrasi AI."],
  navigation: ["Portfolio navigation", "Navigasi portofolio"],
  about: ["About", "Tentang"],
  experience: ["Experience", "Pengalaman"],
  skills: ["Skills", "Skill"],
  contact: ["Contact", "Kontak"],
  intro: ["I’m a Software Engineering graduate with experience building web applications and integrating object detection models.", "Saya lulusan Rekayasa Perangkat Lunak dengan pengalaman membangun aplikasi web dan mengintegrasikan model deteksi objek."],
  explore: ["Start exploring", "Mulai Jelajah"],
  view: ["View profile", "Lihat profil"],
  aboutMe: ["About me", "Tentang saya"],
  bio: ["I’m Fionadhilla Gustriani, a Software Engineering graduate from Telkom University (2022–2026).", "Saya Fionadhilla Gustriani, lulusan S1 Rekayasa Perangkat Lunak dari Telkom University (2022–2026)."],
  teaching: ["Teaching Assistant · 2024–2026", "Asisten Praktikum · 2024–2026"],
  teachingDetail: ["Guided students in Informatics lab sessions, explained programming concepts, and helped troubleshoot technical issues.", "Mendampingi mahasiswa dalam praktikum Informatika, menjelaskan konsep pemrograman, dan membantu memecahkan kendala teknis."],
  studyDetail: ["Explored machine learning and deep learning through discussions and collaborative projects.", "Mendalami machine learning dan deep learning melalui diskusi dan proyek bersama."],
  fullStack: ["Built features for catering requests, budget management, and expense reporting using React, TypeScript, Go, and PostgreSQL. Integrated REST APIs, SSO, and role-based access control.", "Mengembangkan fitur permintaan katering, pengelolaan anggaran, dan pertanggungjawaban pengeluaran dengan React, TypeScript, Go, dan PostgreSQL. Mengintegrasikan REST API, SSO, dan kontrol akses berbasis peran."],
  monitoring: ["Integrated 10 object detection models and built a responsive monitoring and visualization interface with JavaScript and HTML.", "Mengintegrasikan 10 model deteksi objek dan membangun antarmuka responsif untuk pemantauan serta visualisasi dengan JavaScript dan HTML."],
  surveillance: ["Integrated object detection models and worked on the monitoring interface.", "Mengerjakan integrasi model deteksi objek dan antarmuka pemantauan."],
  award: ["First Place, Motionhack 3.0 · 2024", "Juara 1 Motionhack 3.0 · 2024"],
  awardDetail: ["Won an internal mobile development competition using Dart and Flutter.", "Meraih juara pertama dalam kompetisi internal mobile programming dengan Dart dan Flutter."],
  ai: ["Python, object detection model integration", "Python, integrasi model deteksi objek"],
  contactDetail: ["For work or collaboration, reach out by email or LinkedIn. You can find my code and repositories on GitHub.", "Untuk membahas pekerjaan atau kolaborasi, hubungi saya lewat email atau LinkedIn. Kode dan repositori saya tersedia di GitHub."],
  garden: ["3D exploration garden", "Taman jelajah 3D"],
  back: ["Back to portfolio", "Kembali ke Portofolio"],
  worldMap: ["World map", "Peta dunia"],
  mapTitle: ["AREA MAP", "PETA WILAYAH"],
  controls: ["Rover controls", "Kontrol rover"],
  drive: ["Drive", "Kemudi"],
  openStation: ["Open station", "Buka pos"],
  resetHint: ["Return to the starting point (R)", "Kembali ke titik awal (R)"],
  reset: ["Reset", "Ulang"],
  touch: ["Touch controls", "Kemudi sentuh"],
  left: ["Turn left", "Belok kiri"],
  right: ["Turn right", "Belok kanan"],
  forward: ["Drive forward", "Maju"],
  reverse: ["Reverse", "Mundur"],
  entering: ["Entering the garden…", "Memasuki taman jelajah…"],
  close: ["Close", "Tutup"],
  error: ["The 3D garden couldn’t load. You can still explore the portfolio from the menu.", "Taman 3D gagal dimuat. Profil, skill, dan kontak tetap bisa dibuka dari menu."],
  studio: ["STATION 01 · STUDIO", "POS 01 · STUDIO"],
  observatory: ["STATION 02 · OBSERVATORY", "POS 02 · OBSERVATORIUM"],
  tower: ["STATION 03 · SIGNAL TOWER", "POS 03 · MENARA SINYAL"],
  progress: ["{visited} / {total} stations", "{visited} / {total} pos"],
  prompt: ["Open {station} · E", "Buka {station} · E"]
};

export function translate(key, values = {}) {
  const index = document.documentElement.lang === 'id' ? 1 : 0;
  return messages[key][index].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

export function setLanguage(language) {
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll('[data-text], [data-label], [data-title], [data-content]')) {
    const { text, label, title, content } = element.dataset;
    if (text) element.textContent = translate(text);
    if (label) element.setAttribute('aria-label', translate(label));
    if (title) element.title = translate(title);
    if (content) element.content = translate(content);
  }
  const toggle = document.querySelector('#language');
  toggle.setAttribute('aria-checked', String(language === 'id'));
}
