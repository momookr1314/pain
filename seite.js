'use strict';
/** Farben, winkende Figur und kleine Bewegungen. Gespeichert und verschickt wird nichts. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], wurzel = document.documentElement;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const klemme = (z, von = 0, bis = 1) => Math.max(von, Math.min(bis, z));
wurzel.classList.add('js');

/* ---------- Farbe ---------- */
/** Die sieben Themes aus Launcher und Spiel: Name, Farbe, zweite Farbe, Bild */
const THEMES = [['Obsidian Studio', '#8b5cf6', '#22d3ee', 'launcher'], ['Arctic', '#7cc8ff', '#d5efff', 'look-arctic'], ['Crimson', '#e23b50', '#ff9a6b', 'look-crimson'], ['Emerald', '#2fcf8a', '#b4ee62', 'look-emerald'], ['Midnight', '#4c7dff', '#c9d3e6', 'look-midnight'], ['Monochrome', '#e6e6ec', '#8f8f9b', 'look-monochrome'], ['Sunset', '#ff8a4c', '#a855f7', 'look-sunset']];
const FERTIG = ['#8b5cf6', '#4c7dff', '#22d3ee', '#2fcf8a', '#f4c542', '#ff8a4c', '#e23b50', '#ff8ad1', '#e6e6ec'];
const alsZahlen = f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
const alsHex = z => '#' + z.map(v => Math.round(klemme(v, 0, 255)).toString(16).padStart(2, '0')).join('');
function ausHsv([h, s, v]) { return alsHex([5, 3, 1].map(n => { const k = (n + h / 60) % 6; return 255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))); })); }
function zuHsv(f, alt = 0) {
	const [r, g, b] = alsZahlen(f).map(v => v / 255), v = Math.max(r, g, b), d = v - Math.min(r, g, b);
	return [d ? 60 * ((v === r ? (g - b) / d + 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) : alt, v ? d / v : 0, v];
}
const leucht = f => { const [r, g, b] = alsZahlen(f).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const mische = (a, b, t) => { const y = alsZahlen(b); return alsHex(alsZahlen(a).map((v, i) => v + (y[i] - v) * t)); };
/** Auch eine sehr dunkle Farbe bleibt als Schrift lesbar. */
function lesbar(f) { while (leucht(f) < .2) f = mische(f, '#ffffff', .12); return f; }

let farbe = FERTIG[0], hsv = zuHsv(farbe);
const feld = $('.farbfeld'), ton = $('#ton'), code = $('#code');
/** ohne: das Eingabefeld, in dem gerade getippt wird */
function setzeFarbe(neu, zweite, ohne) {
	farbe = neu.toLowerCase();
	const [h, s, v] = zuHsv(farbe, hsv[0]), stil = { '--akzent': farbe, '--akzent2': zweite ?? ausHsv([(h + 40) % 360, s * .85, Math.max(v, .85)]), '--schrift': lesbar(farbe), '--auf': leucht(farbe) > .32 ? '#0b0b12' : '#ffffff', '--ton': h.toFixed(1), '--x': s * 100 + '%', '--y': 100 - v * 100 + '%' };
	hsv = [h, s, v];
	for (const [n, w] of Object.entries(stil)) wurzel.style.setProperty(n, w);
	if (ohne !== ton) ton.value = h;
	if (ohne !== code) { code.value = farbe; code.removeAttribute('aria-invalid'); }
	feld.setAttribute('aria-valuenow', Math.round(v * 100));
	feld.setAttribute('aria-valuetext', farbe);
	for (const k of $$('[data-farbe]')) k.setAttribute('aria-pressed', k.dataset.farbe === farbe);
	for (const k of $$('[data-thema]')) k.setAttribute('aria-pressed', THEMES[k.dataset.thema][1] === farbe);
}
$('.fertig').innerHTML = FERTIG.map(f => `<button type="button" data-farbe="${f}" style="--f:${f}" aria-label="${f}"></button>`).join('');
$('.themen').innerHTML = THEMES.map(([n, a, b], i) => `<button type="button" data-thema="${i}"><i style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></i>${n}</button>`).join('');
for (const k of $$('[data-farbe]')) k.onclick = () => setzeFarbe(k.dataset.farbe);
for (const k of $$('[data-thema]')) k.onclick = () => {
	const [name, a, b, bild] = THEMES[k.dataset.thema];
	setzeFarbe(a, b);
	wechsle($('#launcherbild'), `bilder/${bild}.jpg`, `Pain launcher in the theme ${name}: three player figures in front of large rings, a play button and the current song`);
};
const zieh = ev => { const r = feld.getBoundingClientRect(); setzeFarbe(ausHsv([hsv[0], klemme((ev.clientX - r.left) / r.width), 1 - klemme((ev.clientY - r.top) / r.height)])); };
feld.onpointerdown = ev => { feld.setPointerCapture(ev.pointerId); zieh(ev); };
feld.onpointermove = ev => { if (feld.hasPointerCapture(ev.pointerId)) zieh(ev); };
feld.onkeydown = ev => {
	const weg = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04] }[ev.key];
	if (!weg) return;
	ev.preventDefault();
	setzeFarbe(ausHsv([hsv[0], klemme(hsv[1] + weg[0]), klemme(hsv[2] + weg[1])]));
};
// Bei Weiß oder Schwarz hätte der Ton keine Wirkung, deshalb wird die Farbe dann kräftig.
ton.oninput = () => { hsv = [+ton.value, hsv[1] < .05 ? .7 : hsv[1], hsv[2] < .05 ? .9 : hsv[2]]; setzeFarbe(ausHsv(hsv), undefined, ton); };
code.oninput = () => { const f = '#' + code.value.trim().replace(/^#/, ''), gut = /^#[0-9a-f]{6}$/i.test(f); code.toggleAttribute('aria-invalid', !gut); if (gut) setzeFarbe(f, undefined, code); };
code.onblur = () => { code.value = farbe; code.removeAttribute('aria-invalid'); };

const waehler = $('#waehler'), farbknopf = $('#farbknopf');
function klappe(auf) { waehler.classList.toggle('auf', auf); waehler.inert = !auf; farbknopf.setAttribute('aria-expanded', auf); }
farbknopf.onclick = () => klappe(!waehler.classList.contains('auf'));
$('#eigene').onclick = ev => { ev.stopPropagation(); klappe(true); feld.focus({ preventScroll: true }); };
addEventListener('pointerdown', ev => { if (!waehler.contains(ev.target) && !farbknopf.contains(ev.target)) klappe(false); });
addEventListener('keydown', ev => { if (ev.key === 'Escape' && waehler.classList.contains('auf')) { klappe(false); farbknopf.focus(); } });

/** Tauscht ein Bild erst, wenn das neue geladen ist. Klickt man schnell weiter, zählt der letzte Klick. */
function wechsle(bild, quelle, text) {
	bild.dataset.soll = quelle;
	const neu = new Image();
	neu.src = quelle;
	neu.decode().catch(() => {}).then(() => {
		if (bild.dataset.soll !== quelle) return;
		const alt = bild.cloneNode();
		alt.removeAttribute('id'); alt.alt = ''; alt.className = 'alt';
		bild.src = quelle; bild.alt = text;
		if (ruhig) return;
		bild.after(alt);
		alt.animate({ opacity: [1, 0] }, { duration: 320, easing: 'ease' }).finished.finally(() => alt.remove());
	});
}

/* ---------- Figur ---------- */
const SKIN = 'bilder/skin.png';
const SPRUCH = { winken: ['Hello!', 'Hi there!', 'Hey!'], huepfen: ['Hop!'], nicken: ['Yes!'] };
const wesen = $$('.figur').map((flaeche, i) => ({ flaeche, saat: .3 + i * .4, sicht: false, tat: null, ab: 0, start: null, blick: [0, 0], ziel: [0, 0], blase: flaeche.parentElement.querySelector('.blase'), gruss: flaeche.dataset.gruss }));
/** So steht der Körper, er dreht sich nicht mit. */
const DREH = 14;
const jetzt = () => performance.now() / 1000;
function tue(w, tat, spruch) {
	w.tat = tat; w.ab = jetzt();
	const auswahl = SPRUCH[tat] ?? [], text = spruch ?? auswahl[Math.floor(Math.random() * auswahl.length)];
	clearTimeout(w.stumm);
	if (text) { w.blase.textContent = text; w.blase.classList.add('da'); w.stumm = setTimeout(() => w.blase.classList.remove('da'), 2800); }
	else w.blase.classList.remove('da');
	if (ruhig) stehe(w);
}
/** Wer keine Bewegung möchte, sieht ein ruhiges Bild. */
function stehe(w) { const male = () => Figuren.zeichne(w.flaeche, { skin: SKIN }, { dreh: DREH, zeit: 1, saat: w.saat, blick: [0, 0], tat: w.tat ?? 'winken', seit: 1.4 }); male(); setTimeout(male, 400); }
let zeiger = null;
addEventListener('pointermove', ev => { zeiger = [ev.clientX, ev.clientY]; }, { passive: true });
function zug() {
	const t = jetzt();
	for (const w of wesen) {
		if (!w.sicht) continue;
		// Beim ersten Mal schwebt die Figur herein und grüßt, wenn sie steht.
		w.start ??= t;
		const seit = t - w.start, unten = klemme(seit / 1.1), weich = 1 - (1 - unten) ** 3;
		if (!w.gegruesst && unten === 1) { w.gegruesst = true; tue(w, 'winken', w.gruss); w.naechste = t + 11; }
		const dauer = Figuren.TATEN[w.tat]?.[0] ?? 0;
		if (w.tat && t - w.ab > dauer) w.tat = null;
		if (w.gegruesst && !w.tat && t > w.naechste) { const l = ['winken', 'nicken', 'huepfen']; tue(w, l[Math.floor(Math.random() * l.length)]); w.naechste = t + 11 + Math.random() * 5; }
		if (zeiger) { const r = w.flaeche.getBoundingClientRect(); w.ziel = [klemme((zeiger[0] - r.left - r.width / 2) / 420, -1, 1) * 48 - DREH, klemme((r.top + r.height * .32 - zeiger[1]) / 420, -1, 1) * 22]; }
		w.blick = w.blick.map((b, i) => b + (w.ziel[i] - b) * .09);
		Figuren.zeichne(w.flaeche, { skin: SKIN }, { dreh: DREH, zeit: t, saat: w.saat, blick: w.blick, flug: 1 - weich, hoch: 0, seite: 0, tat: w.tat, seit: t - w.ab });
		w.flaeche.style.transform = unten < 1 ? `translateY(${(weich - 1) * 90}px)` : '';
		w.flaeche.style.opacity = klemme(seit / .4);
	}
	if (wesen.some(w => w.sicht)) requestAnimationFrame(zug); else laeuft = false;
}
let laeuft = false;
const blicke = new IntersectionObserver(l => {
	for (const e of l) wesen.find(w => w.flaeche === e.target).sicht = e.isIntersecting;
	if (!ruhig && !laeuft && wesen.some(w => w.sicht)) { laeuft = true; requestAnimationFrame(zug); }
});
for (const w of wesen) {
	blicke.observe(w.flaeche);
	w.flaeche.onclick = () => tue(w, 'winken');
}
setzeFarbe(farbe, THEMES[0][2]);
if (ruhig) for (const w of wesen) stehe(w);

/* ---------- Bilder im Spiel als Liste mit einem großen Bild ---------- */
const schau = $('.schau'), teile = $$('.schau article'), reiter = document.createElement('div');
reiter.className = 'reiter'; reiter.setAttribute('role', 'tablist'); reiter.setAttribute('aria-label', 'In the game');
reiter.innerHTML = teile.map((a, i) => `<button type="button" role="tab" id="r${i}" aria-controls="t${i}">${a.querySelector('h3').innerHTML}</button>`).join('');
schau.prepend(reiter);
function zeige(n, fokus) {
	teile.forEach((a, i) => { a.hidden = i !== n; });
	[...reiter.children].forEach((k, i) => { k.setAttribute('aria-selected', i === n); k.tabIndex = i === n ? 0 : -1; });
	const k = reiter.children[n];
	if (fokus) k.focus({ preventScroll: true });
	// Nur die Reihe selbst schieben, nicht die ganze Seite
	reiter.scrollTo({ left: k.offsetLeft - reiter.offsetLeft - (reiter.clientWidth - k.offsetWidth) / 2, behavior: ruhig ? 'auto' : 'smooth' });
}
teile.forEach((a, i) => { a.id = 't' + i; a.setAttribute('role', 'tabpanel'); a.setAttribute('aria-labelledby', 'r' + i); });
[...reiter.children].forEach((k, i) => { k.onclick = () => zeige(i); });
reiter.onkeydown = ev => { const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!s) return; ev.preventDefault(); zeige(([...reiter.children].indexOf(document.activeElement) + s + teile.length) % teile.length, true); };
zeige(0);

/* ---------- Schild: nach dem Axtschlag fünf Sekunden rot, wie im Spiel ---------- */
const schild = $('.schild'), schlag = $('#schlag'), stand = $('#schildstand');
schlag.onclick = () => {
	schild.classList.add('rot'); schlag.disabled = true;
	let rest = 5;
	const zaehle = () => {
		if (!rest) { schild.classList.remove('rot'); schlag.disabled = false; stand.textContent = 'Ready to block'; return; }
		stand.textContent = `Blocked for ${rest} s`; rest--;
		setTimeout(zaehle, 1000);
	};
	zaehle();
	if (!ruhig) schild.animate({ transform: ['none', 'translate(-7px,3px) rotate(-.6deg)', 'translate(5px,-2px)', 'none'] }, { duration: 260, easing: 'ease-out' });
};

/* ---------- Auftauchen beim Scrollen, Sterne, Links zu eingeklappten Texten ---------- */
if (!ruhig) {
	const taucht = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('da'); taucht.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
	for (const e of $$('main > section, main > h2, .karte')) { e.classList.add('taucht'); taucht.observe(e); }
}
const himmel = $('#himmel'), stift = himmel.getContext('2d');
const STERNE = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), g: Math.random() < .2 ? 3 : 2, tief: .2 + Math.random() * .8, takt: Math.random() * 6 }));
function sterne() {
	const b = innerWidth, h = innerHeight, t = ruhig ? 0 : jetzt();
	if (himmel.width !== b || himmel.height !== h) { himmel.width = b; himmel.height = h; }
	stift.clearRect(0, 0, b, h);
	stift.fillStyle = mische(farbe, '#ffffff', .55);
	for (const s of STERNE) {
		stift.globalAlpha = s.tief * (.35 + .3 * Math.sin(t * .9 + s.takt));
		const y = (s.y * h - scrollY * s.tief * .12 - t * 3 * s.tief) % h;
		stift.fillRect(Math.round(s.x * b), Math.round(y < 0 ? y + h : y), s.g, s.g);
	}
}
// Die Sterne ziehen langsam, 30 Bilder pro Sekunde reichen.
if (ruhig) { sterne(); addEventListener('resize', sterne); } else { let wann = 0; const takt = t => { if (t - wann > 32) { wann = t; sterne(); } requestAnimationFrame(takt); }; requestAnimationFrame(takt); }
function klappeZiel() { const z = document.getElementById(location.hash.slice(1)); if (z?.matches('details')) { z.open = true; z.scrollIntoView(); } }
addEventListener('hashchange', klappeZiel); klappeZiel();
for (const a of $$('a[href^="#"]')) a.addEventListener('click', () => { const z = document.getElementById(a.hash.slice(1)); if (z?.matches('details')) z.open = true; });
