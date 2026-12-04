const root = document.documentElement;

const themeButton = document.querySelector(".theme-toggle");
const themePreference = window.matchMedia("(prefers-color-scheme: dark)");
const themeColor = document.querySelector('meta[name="theme-color"]');

function syncTheme() {
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : themePreference.matches;
  themeButton.setAttribute("aria-pressed", String(dark));
  themeColor.content = dark ? "#151320" : "#f9f8f4";
}

themeButton.hidden = false;
syncTheme();
themePreference.addEventListener("change", syncTheme);
themeButton.addEventListener("click", () => {
  const theme = themeButton.getAttribute("aria-pressed") === "true" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("harol-portfolio-theme", theme);
  } catch {
    // The selected theme still applies to the current page.
  }
  syncTheme();
});

const menuButton = document.querySelector(".menu-toggle");
const header = document.querySelector(".site-header");
const navigation = document.querySelector("#navegacion");
const navLinks = Array.from(navigation.querySelectorAll("a"));
const mobileNavigation = window.matchMedia("(max-width: 760px)");

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  header.classList.toggle("menu-open", open);
}

menuButton.hidden = false;
menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") === "false");
});
header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("menu-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
mobileNavigation.addEventListener("change", () => setMenu(false));

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (!header.classList.contains("menu-open")) return;
    setMenu(false);
    const section = document.querySelector(link.hash);
    section.setAttribute("tabindex", "-1");
    section.focus({ preventScroll: true });
  });
});

const filterGroup = document.querySelector(".skill-filters");
const filters = Array.from(filterGroup.querySelectorAll("button"));
const skillCards = Array.from(document.querySelectorAll(".skill-card"));
const filterStatus = document.querySelector("#estado-habilidades");

filterGroup.hidden = false;
filterGroup.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;

  const { filter } = button.dataset;
  filters.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  skillCards.forEach((card) => {
    card.hidden = filter !== "todo" && !card.dataset.category.split(" ").includes(filter);
  });

  const count = skillCards.filter((card) => !card.hidden).length;
  filterStatus.textContent = `${button.textContent}: ${count} ${count === 1 ? "área visible" : "áreas visibles"}.`;
});

const birthDate = document.querySelector("#fecha-nacimiento");
const [birthYear, birthMonth, birthDay] = birthDate.dateTime.split("-").map(Number);
const todayParts = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "numeric",
  day: "numeric",
}).formatToParts(new Date());
const today = Object.fromEntries(todayParts.map((part) => [part.type, Number(part.value)]));
const birthdayHasPassed = today.month > birthMonth
  || (today.month === birthMonth && today.day >= birthDay);
document.querySelector("#edad").textContent = `${today.year - birthYear - Number(!birthdayHasPassed)} años`;

const sections = navLinks.map((link) => document.querySelector(link.hash));
const progress = document.querySelector(".reading-progress");
let scheduled = false;

function updateScroll() {
  const scrollable = root.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  progress.style.setProperty("--scroll-progress", ratio);

  const readingLine = header.offsetHeight + Math.min(150, window.innerHeight * 0.22);
  const activeIndex = sections.findLastIndex((section) => section.getBoundingClientRect().top <= readingLine);
  navLinks.forEach((link, index) => {
    if (index === activeIndex) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  scheduled = false;
}

function requestScrollUpdate() {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(updateScroll);
}

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate);
const contentObserver = new ResizeObserver(requestScrollUpdate);
contentObserver.observe(document.querySelector("main"));
updateScroll();

const editorTabs = document.querySelector(".editor-tabs");
const fileNames = ["index.html", "estilos.css", "perfil.js"];
const tabs = Array.from(editorTabs.querySelectorAll('[role="tab"]'));
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
const editorLabel = document.querySelector("#editor-label");

function selectExample(index) {
  tabs.forEach((tab, position) => {
    const selected = position === index;
    tab.tabIndex = selected ? 0 : -1;
    tab.setAttribute("aria-selected", String(selected));
    panels[position].hidden = !selected;
  });
  editorLabel.textContent = fileNames[index];
}

editorTabs.hidden = false;
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectExample(index));
  tab.addEventListener("keydown", (event) => {
    const positions = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    const target = positions[event.key];
    selectExample(target);
    tabs[target].focus();
  });
});
