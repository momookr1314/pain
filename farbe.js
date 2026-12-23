// Färbt die Seite in der angeklickten Farbe. Gespeichert wird nichts.
for (const knopf of document.querySelectorAll('[data-farbe]')) knopf.onclick = () => {
	document.documentElement.style.setProperty('--akzent', knopf.dataset.farbe);
	for (const k of document.querySelectorAll('[data-farbe]')) k.setAttribute('aria-pressed', k === knopf);
};
