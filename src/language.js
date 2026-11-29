const messages = {
  description: ["Fionadhilla Gustriani’s 3D portfolio. Software Engineering graduate with experience in full-stack development, front-end engineering, and AI integration.", "Portofolio 3D Fionadhilla Gustriani, lulusan Rekayasa Perangkat Lunak dengan pengalaman full-stack, front-end, dan integrasi AI."],
  navigation: ["Portfolio navigation", "Navigasi portofolio"],
  about: ["About", "Tentang"],
  experience: ["Experience", "Pengalaman"],
  previousExperience: ["Previous experience", "Pengalaman sebelumnya"],
  nextExperience: ["Next experience", "Pengalaman berikutnya"],
  skills: ["Skills", "Skill"],
  organizations: ["Organizations", "Organisasi"],
  contact: ["Contact", "Kontak"],
  guestbookTitle: ["Leave a comment", "Tulis komentar"],
  guestbookNote: ["Your comment and display name will be public.", "Komentar dan nama tampilanmu akan terlihat oleh publik."],
  commentName: ["Display name (optional)", "Nama tampilan (opsional)"],
  commentMessage: ["Comment", "Komentar"],
  commentSend: ["Post comment", "Kirim komentar"],
  recentComments: ["Recent comments", "Komentar terbaru"],
  commentsLoading: ["Loading comments…", "Memuat komentar…"],
  commentsEmpty: ["No comments yet.", "Belum ada komentar."],
  commentsUnavailable: ["Comments are temporarily unavailable.", "Komentar untuk sementara tidak tersedia."],
  commentPosting: ["Posting your comment…", "Mengirim komentar…"],
  commentPosted: ["Your comment is now public.", "Komentarmu sudah tampil."],
  commentInvalid: ["Enter a comment of up to 400 characters.", "Masukkan komentar hingga 400 karakter."],
  commentRate: ["Please wait a moment before posting again.", "Tunggu sebentar sebelum mengirim komentar lagi."],
  commentAnonymous: ["Anonymous", "Anonim"],
  backToTop: ["Back to top", "Kembali ke atas"],
  intro: ["I’m a Software Engineering graduate with experience building web applications, mobile application and integrating object detection models.", "Saya lulusan Rekayasa Perangkat Lunak dengan pengalaman membangun aplikasi web dan mobile serta mengintegrasikan model deteksi objek."],
  explore: ["Start exploring", "Mulai Jelajah"],
  view: ["View profile", "Lihat profil"],
  aboutMe: ["About me", "Tentang saya"],
  photoGallery: ["Photo gallery. Use the left and right arrow keys.", "Galeri foto. Gunakan tombol panah kiri dan kanan."],
  photoBrowse: ["Swipe or drag", "Geser foto"],
  photoFormal: ["Formal portrait", "Potret formal"],
  photoGraduation: ["Graduation portrait", "Potret wisuda"],
  photoBouquet: ["Portrait with a bouquet", "Potret dengan buket bunga"],
  photoCafe: ["Café portrait", "Potret di kafe"],
  photoOutdoors: ["Outdoor portrait", "Potret di luar ruangan"],
  photoHike: ["Portrait on a hiking trail", "Potret di jalur pendakian"],
  bio: ["I’m Fionadhilla Gustriani, a Software Engineering graduate from Telkom University (2022–2026).", "Saya Fionadhilla Gustriani, lulusan S1 Rekayasa Perangkat Lunak dari Telkom University (2022–2026)."],
  bioDevelopment: ["My experience spans front-end and full-stack development. I worked on features that help teams manage catering requests, budgets, and expense reporting. I also built interfaces that make the output of object detection models easier to monitor and visualize.", "Saya berpengalaman dalam pengembangan front-end dan full-stack. Saya mengembangkan fitur untuk membantu tim mengelola permintaan katering, anggaran, dan pelaporan pengeluaran. Saya juga membangun antarmuka agar hasil deteksi objek lebih mudah dipantau dan divisualisasikan."],
  bioTeaching: ["As a teaching assistant, I helped Informatics students work through programming exercises and troubleshoot problems during lab sessions. I also explored machine learning and deep learning through group projects at Computing Laboratory. I enjoy making technical ideas easier to understand, whether I’m building an interface or explaining how a piece of code works.", "Sebagai asisten praktikum, saya mendampingi mahasiswa Informatika mengerjakan latihan pemrograman dan mengatasi kendala teknis saat praktikum. Saya juga mendalami machine learning dan deep learning melalui proyek kelompok di Computing Laboratory. Saya senang membuat konsep teknis lebih mudah dipahami, baik saat membangun antarmuka maupun saat menjelaskan cara kerja kode."],
  teaching: ["Teaching Assistant · 2024–2026", "Asisten Praktikum · 2024–2026"],
  teachingDetail: ["Guided students in Informatics lab sessions, explained programming concepts, and helped troubleshoot technical issues.", "Mendampingi mahasiswa dalam praktikum Informatika, menjelaskan konsep pemrograman, dan membantu memecahkan kendala teknis."],
  studyRole: ["Advanced Machine Learning Study Group · 2024–2026", "Kelompok Studi Advanced Machine Learning · 2024–2026"],
  studyDetail: ["Explored machine learning and deep learning through discussions and collaborative projects.", "Mendalami machine learning dan deep learning melalui diskusi dan proyek bersama."],
  fullStack: ["Built features for catering requests, budget management, and expense reporting using React, TypeScript, Go, and PostgreSQL. Integrated REST APIs, SSO, and role-based access control.", "Mengembangkan fitur permintaan katering, pengelolaan anggaran, dan pertanggungjawaban pengeluaran dengan React, TypeScript, Go, dan PostgreSQL. Mengintegrasikan REST API, SSO, dan kontrol akses berbasis peran."],
  monitoring: ["Integrated 10 object detection models and built a responsive monitoring and visualization interface with JavaScript and HTML.", "Mengintegrasikan 10 model deteksi objek dan membangun antarmuka responsif untuk pemantauan serta visualisasi dengan JavaScript dan HTML."],
  surveillance: ["Integrated object detection models and worked on the monitoring interface.", "Mengerjakan integrasi model deteksi objek dan antarmuka pemantauan."],
  motionhackRole: ["Mobile Developer · Motionhack 3.0 · 2024", "Pengembang Aplikasi Mobile · Motionhack 3.0 · 2024"],
  awardDetail: ["Won 1st place in an internal mobile development competition by building an app with Dart and Flutter.", "Meraih juara pertama dalam kompetisi internal pengembangan aplikasi mobile dengan membuat aplikasi menggunakan Dart dan Flutter."],
  ai: ["Python, object detection model integration", "Python, integrasi model deteksi objek"],
  contactDetail: ["For work or collaboration, reach out by email or LinkedIn. You can find my code and repositories on GitHub.", "Untuk membahas pekerjaan atau kolaborasi, hubungi saya lewat email atau LinkedIn. Kode dan repositori saya tersedia di GitHub."],
  garden: ["3D exploration garden", "Taman jelajah 3D"],
  back: ["Back to portfolio", "Kembali ke Portofolio"],
  gardenAudio: ["Audio", "Suara"],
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
  for (const element of document.querySelectorAll('[data-text], [data-label], [data-title], [data-content], [data-alt]')) {
    const { text, label, title, content, alt } = element.dataset;
    if (text) element.textContent = translate(text);
    if (label) element.setAttribute('aria-label', translate(label));
    if (title) element.title = translate(title);
    if (content) element.content = translate(content);
    if (alt) element.alt = translate(alt);
  }
  const toggle = document.querySelector('#language');
  toggle.setAttribute('aria-checked', String(language === 'id'));
}
