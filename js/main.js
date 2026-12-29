const ring = document.getElementById("ring");
const stage = document.getElementById("orbit");
let current = Number(localStorage.getItem("nomzFlavor")) || 0;

function drawCups() {
  const items = document.querySelectorAll(".orbit__item");
  const total = products.length;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const rx = Math.min(width * 0.42, height * 1.9);
  const ry = height * 0.14;
  const cy = height * 0.79;
  ring.style.left = width / 2 + "px";
  ring.style.top = cy + "px";
  ring.style.width = rx * 2 + "px";
  ring.style.height = ry * 2 + "px";
  for (let i = 0; i < total; i++) {
    const angle = ((i - current) * Math.PI * 2) / total;
    const depth = (Math.cos(angle) + 1) / 2;
    const x = width / 2 + Math.sin(angle) * rx;
    const y = cy + Math.cos(angle) * ry;
    const z = (depth - 1) * 320;
    const scale = 0.55 + 0.55 * Math.pow(depth, 5);
    const turn = -Math.sin(angle) * 40;
    items[i].style.transform =
      `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -100%) rotateY(${turn}deg) scale(${scale})`;
    items[i].style.opacity = 0.3 + 0.7 * Math.pow(depth, 3);
    items[i].style.zIndex = 1 + Math.round(depth * 100);
  }
}

function showFlavor(index) {
  current = (index + products.length) % products.length;
  const p = products[current];
  localStorage.setItem("nomzFlavor", current);
  document.getElementById("flavorName").textContent = p.name;
  document.getElementById("flavorTagline").textContent = p.tagline;
  document.getElementById("flavorDesc").textContent = p.description;
  document.getElementById("factsBody").innerHTML =
    "<span>" + p.inside.join("</span><span>") + "</span>";
  const dots = document.querySelectorAll("#pager button");
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle("is-active", i === current);
  }
  const box = document.getElementById("flavors");
  box.style.setProperty("--fbg", p.bg);
  box.style.setProperty("--accent", p.accent);
  box.style.setProperty("--on-accent", p.onAccent);
  document.getElementById("giant").textContent = p.name.split(" ")[0];
  drawCups();
  window.dispatchEvent(new Event("flavorchange"));
}

let startX = 0;
stage.addEventListener("pointerdown", (e) => (startX = e.clientX));
stage.addEventListener("pointerup", (e) => {
  const move = e.clientX - startX;
  if (Math.abs(move) > 50) showFlavor(current + (move < 0 ? 1 : -1));
});

for (let i = 0; i < products.length; i++) {
  const cup = document.createElement("button");
  cup.type = "button";
  cup.className = "orbit__item";
  cup.setAttribute("aria-label", products[i].name);
  cup.innerHTML = '<img src="' + products[i].cutout + '" alt="">';
  cup.addEventListener("click", function () {
    showFlavor(i);
  });
  stage.appendChild(cup);
  const dot = document.createElement("button");
  dot.type = "button";
  dot.textContent = products[i].name;
  dot.addEventListener("click", function () {
    showFlavor(i);
  });
  document.getElementById("pager").appendChild(dot);
}

document.getElementById("prevBtn").addEventListener("click", function () {
  showFlavor(current - 1);
});
document.getElementById("nextBtn").addEventListener("click", function () {
  showFlavor(current + 1);
});
window.addEventListener("resize", drawCups);

const treats = document.querySelectorAll(".treat");
function setTreat(card, on) {
  card.classList.toggle("on", on);
  const clip = card.querySelector("video");
  if (on) clip.play().catch(() => {});
  else clip.pause();
}
function openTreat(card) {
  treats.forEach((t) => setTreat(t, t === card));
}
treats.forEach((card) => {
  card.addEventListener("pointerenter", () => openTreat(card));
  card.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") setTreat(card, false);
  });
  card.addEventListener("click", () => openTreat(card));
  card.addEventListener("focus", () => openTreat(card));
  card.addEventListener("blur", () => setTreat(card, false));
});

const slides = document.querySelectorAll(".slide");
let front = 0;
function showSlide(index) {
  front = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    let side = (i - front + slides.length) % slides.length;
    if (side === 2) side = -1;
    slide.classList.toggle("front", side === 0);
    slide.style.transform = `translateX(${side * 78}%) translateZ(${side ? -180 : 0}px) rotateY(${side * -38}deg)`;
    slide.style.zIndex = side ? 1 : 2;
    if (side) slide.querySelector("video").pause();
  });
  const clip = slides[front].querySelector("video");
  document.getElementById("trendName").textContent = slides[front].dataset.name;
  document.getElementById("trendGlow").style.backgroundImage = `url(${clip.poster})`;
}
function playFront() {
  slides[front]
    .querySelector("video")
    .play()
    .catch(() => {});
}
function goSlide(index) {
  showSlide(index);
  playFront();
}
slides.forEach((slide, i) =>
  slide.addEventListener("click", () => {
    if (i !== front) goSlide(i);
  }),
);
document.getElementById("trendPrev").addEventListener("click", () => goSlide(front - 1));
document.getElementById("trendNext").addEventListener("click", () => goSlide(front + 1));
showSlide(0);
new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) playFront();
    else slides[front].querySelector("video").pause();
  },
  { threshold: 0.4 },
).observe(document.getElementById("stage"));

const video = document.getElementById("heroVideo");
const scenes = document.querySelectorAll(".scene");
const sceneColors = ["#f2d9a6", "#c9b6f2", "#e4dbe8", "#e6c3a5", "#bcdcf5"];
const sceneInks = ["#54304a", "#2f1a66", "#43304f", "#4a2414", "#173b5e"];
const sceneTitles = [
  "Hello, nömz",
  "Purple inside",
  "Our cozy corner",
  "Warm brownie",
  "Soft serve",
];
const sceneTexts = [
  "Your sweet spot for warm desserts and cold scoops.",
  "Neon lights, balloons and the smell of fresh treats.",
  "Sit back, relax and share a sweet moment.",
  "Rich chocolate, sweet sauce and cream. Love at first bite.",
  "A creamy swirl in our cup, ready to take with you.",
];

function paintNav() {
  const nav = document.querySelector(".site-nav");
  const line = 80;
  let section = document.getElementById("home");
  document.querySelectorAll("section, #contact").forEach((part) => {
    if (part.getBoundingClientRect().top <= line) section = part;
  });
  const flavor = products[current];
  const scene = document.getElementById("home").style;
  const themes = {
    home: [scene.getPropertyValue("--scene"), scene.getPropertyValue("--scene-ink")],
    flavors: [flavor.bg, "#35294a"],
    treats: ["#5c3726", "#fff3e2"],
    trending: ["#1d1430", "#ffffff"],
    made: ["#efe7fb", "#35294a"],
    reviews: ["#faf8fc", "#35294a"],
    contact: ["#35294a", "#ffffff"],
  };
  const [background, ink] = themes[section.id];
  nav.style.setProperty("--nav-bg", background);
  nav.style.setProperty("--nav-ink", ink);
  nav.classList.toggle("dark", ["treats", "trending", "contact"].includes(section.id));
  document.querySelectorAll(".site-nav .nav-link").forEach((link) => {
    link.classList.toggle("current", link.hash === "#" + section.id);
  });
}

function showScene() {
  let now = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (video.currentTime >= Number(scenes[i].dataset.time)) {
      now = i;
    }
  }
  for (let i = 0; i < scenes.length; i++) {
    scenes[i].classList.toggle("active", i === now);
  }
  document.getElementById("home").style.setProperty("--scene", sceneColors[now]);
  document.getElementById("home").style.setProperty("--scene-ink", sceneInks[now]);
  document.getElementById("heroTitle").textContent = sceneTitles[now];
  document.getElementById("heroText").textContent = sceneTexts[now];
  paintNav();
}

for (let i = 0; i < scenes.length; i++) {
  scenes[i].addEventListener("click", function () {
    video.currentTime = Number(scenes[i].dataset.time) + 0.1;
    video.play();
  });
}
video.addEventListener("timeupdate", showScene);
const blur = document.getElementById("heroBlur").getContext("2d");
function drawBlur() {
  if (video.readyState >= 2) blur.drawImage(video, 0, 0, 36, 64);
  requestAnimationFrame(drawBlur);
}
drawBlur();
showScene();

let myReviews = JSON.parse(localStorage.getItem("nomzReviews")) || [];

function showReviews() {
  const list = document.getElementById("reviewList");
  const all = myReviews.concat(reviews);
  let sum = 0;
  list.innerHTML = "";
  for (let i = 0; i < all.length; i++) {
    sum += all[i].rating;
    const column = document.createElement("div");
    column.innerHTML =
      '<div class="review-card"><div class="stars"></div><p></p><span class="review-name"></span></div>';
    column.querySelector(".stars").textContent =
      "★".repeat(all[i].rating) + "☆".repeat(5 - all[i].rating);
    column.querySelector("p").textContent = all[i].text;
    column.querySelector(".review-name").textContent = all[i].name;
    list.appendChild(column);
  }
  document.getElementById("score").textContent = (sum / all.length).toFixed(1) + " out of 5";
}

document.getElementById("reviewForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const name = document.getElementById("rvName").value.trim();
  const text = document.getElementById("rvText").value.trim();
  const rating = Number(document.getElementById("rvRating").value);
  if (name === "" || text === "") {
    return;
  }
  myReviews.unshift({ name: name, rating: rating, text: text });
  localStorage.setItem("nomzReviews", JSON.stringify(myReviews));
  this.reset();
  showReviews();
});

showFlavor(current);
showReviews();

document.getElementById("bookingForm").addEventListener("submit", function (event) {
  event.preventDefault();
  this.reset();
  document.getElementById("bookingDone").textContent = "Thank you, see you soon!";
});
document.getElementById("bookingBox").addEventListener("hidden.bs.modal", function () {
  document.getElementById("bookingForm").reset();
  document.getElementById("bookingDone").textContent = "";
});

const clips = document.querySelectorAll(".journey__clip");
const steps = document.querySelectorAll(".step");
let step = 0;
let journeyVisible = false;

function showStep(index) {
  step = index;
  clips.forEach((clip, i) => {
    clip.classList.toggle("on", i === step);
    steps[i].classList.toggle("on", i === step);
    steps[i].querySelector(".step__bar").style.width = "0";
    clip.pause();
    if (i === step) clip.currentTime = 0;
  });
  if (journeyVisible) clips[step].play().catch(() => {});
}
clips.forEach((clip, i) => {
  clip.addEventListener("timeupdate", () => {
    if (i === step && clip.duration) {
      steps[i].querySelector(".step__bar").style.width =
        (clip.currentTime / clip.duration) * 100 + "%";
    }
  });
  clip.addEventListener("ended", () => showStep((i + 1) % clips.length));
});
steps.forEach((button, i) => button.addEventListener("click", () => showStep(i)));
showStep(0);
new IntersectionObserver(
  (entries) => {
    journeyVisible = entries[0].isIntersecting;
    if (journeyVisible) clips[step].play().catch(() => {});
    else clips[step].pause();
  },
  { threshold: 0.4 },
).observe(document.getElementById("journey"));

window.addEventListener("scroll", paintNav);
window.addEventListener("resize", paintNav);
window.addEventListener("flavorchange", paintNav);
paintNav();

document.querySelectorAll(".site-nav .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    const menu = document.getElementById("menu");
    bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
  });
});

const pauseButton = document.getElementById("pauseHero");
pauseButton.addEventListener("click", () => {
  if (video.paused) video.play();
  else video.pause();
  pauseButton.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
  pauseButton.style.opacity = video.paused ? 0.5 : 1;
});
if (matchMedia("(prefers-reduced-motion: reduce)").matches) pauseButton.click();
