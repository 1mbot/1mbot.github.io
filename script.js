// Highlight the nav link of the section currently in view
const links = [...document.querySelectorAll(".bar nav a")];
const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.remove("on"));
        const link = map.get(e.target.id);
        if (link) link.classList.add("on");
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);

document.querySelectorAll("main section.block, footer#contact").forEach((s) => io.observe(s));

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
