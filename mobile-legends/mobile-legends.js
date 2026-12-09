const heroes = [
  ["Clint",6216,463,"77.1%"],
  ["Brody",2990,241,"68.5%"],
  ["Lapu-Lapu",3614,240,"67.5%"],
  ["Moskov",2902,195,"68.7%"],
  ["Granger",2280,179,"61.5%"],
  ["Chou",1881,161,"81.4%"],
  ["Yong",2530,161,"65.2%"],
  ["Natan",3266,154,"63.0%"],
  ["Franco",1460,152,"81.6%"],
  ["Beatrix",2536,148,"60.8%"],
  ["Bruno",2489,147,"65.3%"],
  ["Karrie",2320,143,"60.8%"],
  ["Claude",2520,130,"63.1%"],
  ["Roger",2335,126,"69.0%"],
  ["Argus",2593,116,"71.6%"],
  ["Lancelot",1852,113,"63.7%"],
  ["Terizla",2362,112,"70.5%"],
  ["Harith",2685,105,"62.9%"],
  ["Arlott",1821,101,"63.4%"],
  ["Paquito",1865,100,"72.0%"],
  ["Bane",1998,94,"73.4%"],
  ["Tigreal",1342,92,"82.6%"],
  ["Ixia",2824,87,"69.0%"],
  ["Atlas",1671,86,"81.4%"],
  ["Khufra",1721,76,"55.3%"],
  ["Gusion",1004,75,"68.0%"],
  ["Xavier",1647,73,"57.5%"],
  ["Lesley",1668,78,"63.9%"],
  ["Ling",1913,66,"71.2%"],
  ["Irithel",2309,62,"67.7%"]
];

const heroGrid = document.getElementById("hero-grid");
heroGrid.innerHTML = heroes.map(([name,power,matches,win],i) => `
  <article class="hero-card">
    <img class="hero-avatar" src="../assets/mlbb-heroes/hero-${String(i+1).padStart(2,"0")}.jpg" alt="${name}" loading="lazy">
    <div class="hero-main">
      <div class="hero-index">HERO / ${String(i+1).padStart(2,"0")}</div>
      <h3>${name}</h3>
    </div>
    <div class="hero-stats">
      <span>POWER</span><b>${power}</b>
      <span>MATCHES</span><b>${matches}</b>
      <span>WIN RATE</span><b class="win">${win}</b>
    </div>
  </article>
`).join("");

const galleryImages = [
  "../assets/mlbb-gallery-1.jpg",
  "../assets/mlbb-gallery-2.jpg",
  "../assets/mlbb-gallery-3.jpg",
  "../assets/mlbb-gallery-4.jpg"
];
const gallery = document.getElementById("mlbb-gallery");
const progress = document.getElementById("gallery-progress");
const dots = document.getElementById("gallery-dots");
let slide = 0;
let progressTimer;

dots.innerHTML = galleryImages.map((_,i) =>
  `<button type="button" aria-label="Show artwork ${i+1}" class="${i===0?"active":""}"></button>`
).join("");

const dotButtons = [...dots.querySelectorAll("button")];
function showSlide(next) {
  slide = (next + galleryImages.length) % galleryImages.length;
  gallery.src = galleryImages[slide];
  dotButtons.forEach((dot,i) => dot.classList.toggle("active",i===slide));
  progress.style.transition = "none";
  progress.style.width = "0";
  requestAnimationFrame(() => {
    progress.style.transition = "width 5s linear";
    progress.style.width = "100%";
  });
}
dotButtons.forEach((dot,i) => dot.addEventListener("click",() => {
  showSlide(i);
  clearInterval(progressTimer);
  progressTimer = setInterval(() => showSlide(slide+1),5000);
}));
showSlide(0);
progressTimer = setInterval(() => showSlide(slide+1),5000);

document.getElementById("copy-player-id")?.addEventListener("click",async () => {
  const button = document.getElementById("copy-player-id");
  try {
    await navigator.clipboard.writeText("1029034998");
    button.textContent = "PLAYER ID COPIED";
    setTimeout(() => button.textContent = "COPY PLAYER ID",1600);
  } catch {
    button.textContent = "COPY NOT AVAILABLE";
    setTimeout(() => button.textContent = "COPY PLAYER ID",1600);
  }
});
