/* Runs before the page paints so a saved dark or light choice never flashes the other theme. */
try { var t = JSON.parse(localStorage.getItem("diwan:theme")); if (t === "dark" || t === "light") document.documentElement.dataset.theme = t; } catch (e) { /* storage blocked */ }
