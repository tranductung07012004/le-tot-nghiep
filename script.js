/* =========================================================
   CHỈNH THÔNG TIN THIỆP TẠI ĐÂY
   ========================================================= */
const INVITE = {
  graduateName: "Trần Đức Tùng",
  signature: "Đức Tùng",                        // tên ký cuối thiệp
  major: "Ngành Công nghệ Thông tin",
  school: "Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM",
  classOf: "Khóa 2022 – 2026",

  // Thời gian sự kiện (định dạng YYYY-MM-DDTHH:mm, giờ Việt Nam)
  eventStart: "2026-12-20T08:00",
  durationHours: 3,

  venue: "Trường Đại học Khoa học Tự nhiên",
  address: "227 Nguyễn Văn Cừ, Phường Chợ Quán (Quận 5 cũ), TP. Hồ Chí Minh",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Trường Đại học Khoa học Tự nhiên, 227 Nguyễn Văn Cừ, TP. Hồ Chí Minh"),

  contactPhone: "0917669258",

  message:
    "Sự hiện diện của bạn là niềm vinh hạnh và là món quà ý nghĩa nhất đối với mình trong ngày đặc biệt này.",

  defaultGuest: "Bạn",
};
/* =========================================================
   Cá nhân hóa tên khách qua link (cả 2 kiểu đều được):
     .../le-tot-nghiep/Anh-Minh        (dấu - thay cho khoảng trắng)
     .../le-tot-nghiep/?to=Anh Minh
   Kiểu đường dẫn được 404.html chuyển về dạng ?to=...
   Tạo link nhanh tại: tao-link.html
   ========================================================= */

const $ = (sel) => document.querySelector(sel);
const pad = (n) => String(n).padStart(2, "0");
const WEEKDAYS = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

const eventDate = new Date(INVITE.eventStart);

function readGuest() {
  const raw = (new URLSearchParams(location.search).get("to") || "").trim();
  if (!raw) return INVITE.defaultGuest;
  const name = raw.replace(/[-_+]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  // Đổi địa chỉ trên thanh URL về dạng đẹp: /le-tot-nghiep/Anh-Minh
  if (location.protocol.startsWith("http")) {
    try {
      history.replaceState(null, "", name.split(" ").map(encodeURIComponent).join("-"));
    } catch (_) {}
  }
  return name;
}
const guest = readGuest();

/* ---------- Đổ dữ liệu ---------- */
function fillContent() {
  $("#guest-name").textContent = guest;
  $("#guest-line-env").textContent = guest !== INVITE.defaultGuest ? `Gửi ${guest}` : "";
  $("#grad-name").textContent = INVITE.graduateName;
  $("#grad-major").textContent = INVITE.major;
  $("#grad-school").textContent = INVITE.school;
  $("#class-of").textContent = INVITE.classOf;
  $("#signature").textContent = INVITE.signature;
  $("#event-venue").textContent = INVITE.venue;
  $("#event-address").textContent = INVITE.address;
  $("#message").textContent = INVITE.message;
  $("#btn-map").href = INVITE.mapUrl;
  $("#contact-link").href = `tel:${INVITE.contactPhone}`;
  $("#contact-phone").textContent = INVITE.contactPhone.replace(/(\d{4})(\d{3})(\d+)/, "$1 $2 $3");

  $("#event-time").textContent = `${pad(eventDate.getHours())}:${pad(eventDate.getMinutes())}`;
  $("#event-date").textContent =
    `${WEEKDAYS[eventDate.getDay()]}, ${pad(eventDate.getDate())}/${pad(eventDate.getMonth() + 1)}/${eventDate.getFullYear()}`;

  const words = INVITE.graduateName.trim().split(/\s+/);
  $("#seal-initial").textContent = (words[words.length - 1] || "A")[0].toUpperCase();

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
      $("#confetti-btn").classList.remove("hidden");
      window.scrollTo(0, 0);
      observeReveal();
      burstConfetti();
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

/* ---------- Thêm vào lịch (.ics) ---------- */
function setupCalendar() {
  const toICS = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  $("#btn-calendar").addEventListener("click", () => {
    const end = new Date(eventDate.getTime() + INVITE.durationHours * 3600 * 1000);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Graduation Invite//VI",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@graduation-invite`,
      `DTSTAMP:${toICS(new Date())}`,
      `DTSTART:${toICS(eventDate)}`,
      `DTEND:${toICS(end)}`,
      `SUMMARY:Lễ tốt nghiệp của ${INVITE.graduateName}`,
      `LOCATION:${INVITE.venue}\\, ${INVITE.address.replace(/,/g, "\\,")}`,
      `DESCRIPTION:${INVITE.message.replace(/,/g, "\\,")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "le-tot-nghiep.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

/* ---------- RSVP ---------- */
function setupRSVP() {
  const KEY = "grad-invite-rsvp";
  const msgs = {
    yes: `Tuyệt vời! Hẹn gặp ${guest} vào ngày hôm đó nhé 💙`,
    no: "Không sao đâu, cảm ơn bạn đã luôn ủng hộ mình! 🤍",
  };
  const chips = document.querySelectorAll(".chip");
  const apply = (answer) => {
    chips.forEach((c) => c.classList.toggle("active", c.dataset.answer === answer));
    $("#rsvp-msg").textContent = msgs[answer] || "";
  };
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      const answer = chip.dataset.answer;
      apply(answer);
      try { localStorage.setItem(KEY, answer); } catch (_) {}
      if (answer === "yes") burstConfetti(120);
    })
  );
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) apply(saved);
  } catch (_) {}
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

/* ---------- Pháo giấy ---------- */
const confetti = (() => {
  const canvas = $("#confetti");
  const ctx = canvas.getContext("2d");
  const colors = ["#2f6fe0", "#5b95f5", "#bcd5ff", "#ffffff", "#f2c86b", "#0f3577"];
  let pieces = [];
  let running = false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener("resize", resize);

  const loop = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    pieces = pieces.filter((p) => p.y < innerHeight + 20 && p.life > 0);
    for (const p of pieces) {
      p.vy += 0.12;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, p.life / 40);
      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (pieces.length) requestAnimationFrame(loop);
    else running = false;
  };

  return (count = 180) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const origins = [innerWidth * 0.15, innerWidth * 0.5, innerWidth * 0.85];
    for (let i = 0; i < count; i++) {
      const ox = origins[i % origins.length];
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.3;
      const speed = Math.random() * 9 + 7;
      pieces.push({
        x: ox,
        y: innerHeight + 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 1.3,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 8 + 6,
        color: colors[(Math.random() * colors.length) | 0],
        shape: Math.random() > 0.3 ? "rect" : "dot",
        life: 260,
      });
    }
    if (!running) { running = true; loop(); }
  };
})();

function burstConfetti(count) { confetti(count); }

/* ---------- Khởi chạy ---------- */
fillContent();
setupEnvelope();
startCountdown();
setupCalendar();
setupRSVP();
startSky();
$("#confetti-btn").addEventListener("click", () => burstConfetti(150));
