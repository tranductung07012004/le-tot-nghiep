/* =========================================================
   CHỈNH THÔNG TIN THIỆP TẠI ĐÂY
   ========================================================= */
const INVITE = {
  graduateName: "Trần Đức Tùng",
  signature: "Đức Tùng",                        // tên ký cuối thiệp

  // Thời gian sự kiện (định dạng YYYY-MM-DDTHH:mm, giờ Việt Nam)
  eventStart: "2026-12-06T09:00",
  durationHours: 2,                           // 09:00 – 11:00 (hiển thị giờ kết thúc)

  venue: "Trường Đại học Khoa học Tự nhiên",
  address: "227 Nguyễn Văn Cừ, Phường Chợ Quán (Quận 5 cũ), TP. Hồ Chí Minh",

  contactPhone: "0917669258",

  // Nơi gửi xe, xếp theo thứ tự ưu tiên
  parking: [
    {
      name: "Trường Đại học Sư phạm TP.HCM",
      note: "Nên gửi ở đây nhất",
      tag: "Ưu tiên",
      tone: "good",
      query: "Trường Đại học Sư phạm TP.HCM, An Dương Vương, TP. Hồ Chí Minh",
    },
    {
      name: "Nowzone",
      note: "Đi bộ khoảng 100m tới trường",
      query: "Nowzone Nguyễn Văn Cừ, TP. Hồ Chí Minh",
    },
    {
      name: "Trường Đại học Khoa học Tự nhiên",
      note: "Bãi xe trong trường rất đông, nên hạn chế",
      tag: "Rất đông",
      tone: "warn",
      query: "Trường Đại học Khoa học Tự nhiên, 227 Nguyễn Văn Cừ, TP. Hồ Chí Minh",
    },
  ],

  defaultGuest: "Bạn",      // tên hiển thị khi link không có tên
  defaultPronoun: "bạn",    // xưng hô khi link không có xưng hô
};
/* =========================================================
   Cá nhân hóa qua link:   .../le-tot-nghiep/<Tên>/<xưng-hô>
     .../le-tot-nghiep/Anh-Minh/anh
       -> "Trân trọng kính mời Anh Minh", "Anh có một lời mời...",
          "Rất mong được gặp anh"
     .../le-tot-nghiep/Anh-Minh        (xưng hô mặc định: "bạn")
     .../le-tot-nghiep/?to=Anh-Minh&x=anh   (kiểu query cũng được)
   Dấu - thay cho khoảng trắng. 404.html chuyển kiểu đường dẫn về kiểu query.
   Tạo link nhanh tại: tao-link.html
   ========================================================= */

const $ = (sel) => document.querySelector(sel);
const pad = (n) => String(n).padStart(2, "0");
const WEEKDAYS = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

const eventDate = new Date(INVITE.eventStart);

const capitalize = (s) => s.charAt(0).toLocaleUpperCase("vi") + s.slice(1);
const titleCase = (s) => s.split(" ").map(capitalize).join(" ");

function readGuest() {
  const q = new URLSearchParams(location.search);
  const clean = (s) => (s || "").normalize("NFC").replace(/[-_+]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  const slug = (s) => s.split(" ").map(encodeURIComponent).join("-");
  const name = titleCase(clean(q.get("to")));
  const pronoun = clean(q.get("x")).toLowerCase();
  // Đổi địa chỉ trên thanh URL về dạng đẹp: /le-tot-nghiep/Anh-Minh/anh
  if (name && location.protocol.startsWith("http")) {
    try {
      // Giữ gốc cho đường dẫn tương đối (logo, favicon) trước khi đổi URL
      const base = document.createElement("base");
      base.href = location.origin + location.pathname;
      document.head.prepend(base);
      history.replaceState(null, "", slug(name) + (pronoun ? "/" + slug(pronoun) : ""));
    } catch (_) {}
  }
  return {
    name: name || (pronoun ? capitalize(pronoun) : INVITE.defaultGuest),
    pronoun: pronoun || INVITE.defaultPronoun,
    // "… có một lời mời đặc biệt": xưng hô nếu có, không thì dùng tên
    hint: pronoun ? capitalize(pronoun) : name || capitalize(INVITE.defaultPronoun),
  };
}
const guest = readGuest();

/* ---------- Đổ dữ liệu ---------- */
function fillContent() {
  $("#guest-name").textContent = guest.name;
  $("#hint-guest").textContent = guest.hint;
  $("#grad-name").textContent = INVITE.graduateName;
  $("#signature").textContent = INVITE.signature;
  $("#event-venue").textContent = INVITE.venue;
  $("#event-address").textContent = INVITE.address;
  $("#sign-guest").textContent = guest.pronoun;
  $("#contact-link").href = `tel:${INVITE.contactPhone}`;
  $("#contact-phone").textContent = INVITE.contactPhone.replace(/(\d{4})(\d{3})(\d+)/, "$1 $2 $3");

  const list = $("#parking-list");
  list.innerHTML = "";
  INVITE.parking.forEach((p) => {
    const li = document.createElement("li");
    const head = document.createElement("div");
    head.className = "p-head";
    const a = document.createElement("a");
    a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.query);
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = p.name;
    head.appendChild(a);
    if (p.tag) {
      const tag = document.createElement("span");
      tag.className = `p-tag ${p.tone || ""}`;
      tag.textContent = p.tag;
      head.appendChild(tag);
    }
    const note = document.createElement("p");
    note.className = "d-sub";
    note.textContent = p.note;
    li.append(head, note);
    list.appendChild(li);
  });

  const endDate = new Date(eventDate.getTime() + INVITE.durationHours * 3600 * 1000);
  const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $("#event-time").textContent = `${hm(eventDate)} – ${hm(endDate)}`;
  $("#event-date").textContent =
    `${WEEKDAYS[eventDate.getDay()]}, ${pad(eventDate.getDate())}/${pad(eventDate.getMonth() + 1)}/${eventDate.getFullYear()}`;


  document.title = `Thiệp mời tốt nghiệp – ${INVITE.graduateName}`;
}

/* ---------- Mở phong bì ---------- */
function setupEnvelope() {
  const envelope = $("#envelope");
  const screen = $("#envelope-screen");
  let opened = false;

  const open = () => {
    if (opened) return;
    opened = true;
    envelope.classList.add("open");
    setTimeout(() => screen.classList.add("leaving"), 1500);
    setTimeout(() => {
      screen.classList.add("hidden");
      $("#card").classList.remove("hidden");
      window.scrollTo(0, 0);
      observeReveal();
    }, 2200);
  };

  envelope.addEventListener("click", open);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
  });
  $("#btn-open").addEventListener("click", open);
}

/* ---------- Hiện dần khi cuộn ---------- */
function observeReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("show"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i * 0.08, 0.4)}s`;
    io.observe(el);
  });
}

/* ---------- Đếm ngược ---------- */
function startCountdown() {
  const tick = () => {
    const diff = eventDate - new Date();
    if (diff <= 0) {
      $(".countdown").classList.add("hidden");
      $("#cd-done").classList.remove("hidden");
      return false;
    }
    const s = Math.floor(diff / 1000);
    $("#cd-days").textContent = pad(Math.floor(s / 86400));
    $("#cd-hours").textContent = pad(Math.floor((s % 86400) / 3600));
    $("#cd-mins").textContent = pad(Math.floor((s % 3600) / 60));
    $("#cd-secs").textContent = pad(s % 60);
    return true;
  };
  if (tick()) {
    const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000);
  }
}

/* ---------- Bầu trời lấp lánh ---------- */
function startSky() {
  const canvas = $("#sky");
  const ctx = canvas.getContext("2d");
  let stars = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((innerWidth * innerHeight) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 1.4 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.005,
      drift: Math.random() * 0.15 + 0.03,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of stars) {
      s.phase += s.speed;
      s.y -= s.drift;
      if (s.y < -5) { s.y = innerHeight + 5; s.x = Math.random() * innerWidth; }
      const a = 0.35 + Math.sin(s.phase) * 0.35;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(188, 213, 255, ${a})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };

  resize();
  addEventListener("resize", resize);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) draw();
}

/* ---------- Khởi chạy ---------- */
// Nút mở thiệp gắn trước, để lỗi ở phần khác không làm kẹt thiệp
setupEnvelope();
[fillContent, startCountdown, startSky].forEach((fn) => {
  try { fn(); } catch (e) { console.error(e); }
});
