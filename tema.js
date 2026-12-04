try {
  const preference = localStorage.getItem("harol-portfolio-theme");
  if (preference === "light" || preference === "dark") {
    document.documentElement.dataset.theme = preference;
  }
} catch {
  // Use the device theme when storage is unavailable.
}
document.documentElement.classList.add("has-js");
