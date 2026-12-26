'use strict';
/** Zeichnet Skins als bewegte 3D-Figuren. Eine WebGL-Fläche malt alle nacheinander, jede kommt dann auf ihr eigenes <canvas data-wer>.
 * Maße in Skin-Pixeln: x nach rechts, y nach unten, z zum Betrachter. Die Figur ist 16 breit und 32 hoch, die Fläche 32 mal 48 mit Platz für einen Hut. */
const Figuren = (() => {
	const flaeche = document.createElement('canvas'), gl = flaeche.getContext('webgl', { antialias: true });
	/** Sechs Flächen eines Quaders als Dreiecke. uv nennt je Fläche die Stelle im Bild: vorn, hinten, links, rechts, oben, unten. */
	function flaechen(x, y, z, w, h, t, dick, uv) {
		const a = x - dick, b = x + w + dick, o = y - dick, l = y + h + dick, i = z - t / 2 - dick, v = z + t / 2 + dick, X = b - a, Y = l - o, T = v - i;
		return [
			[[a, o, v], [X, 0, 0], [0, Y, 0], w, h, 1], [[b, o, i], [-X, 0, 0], [0, Y, 0], w, h, .78], [[a, o, i], [0, 0, T], [0, Y, 0], t, h, .7],
			[[b, o, v], [0, 0, -T], [0, Y, 0], t, h, .84], [[a, o, i], [X, 0, 0], [0, 0, T], w, t, 1.1], [[a, l, i], [X, 0, 0], [0, 0, T], w, t, .5],
		].flatMap(([p, r, s, B, H, hell], f) => [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]].flatMap(([m, n]) => [...p.map((q, k) => q + r[k] * m + s[k] * n), uv[f][0] + B * m, uv[f][1] + H * n, hell]));
	}
	/** Ein Körperteil, dessen Flächen im Skin ab u, v liegen. dick macht die zweite Schicht etwas größer. */
	const quader = (x, y, w, h, t, u, v, dick) => flaechen(x, y, 0, w, h, t, dick, [[u + t, v + t], [u + 2 * t + w, v + t], [u, v + t], [u + t + w, v + t], [u + t, v], [u + t + w, v]]);

	/** Hüte aus einfarbigen Kästen: [farbe, x, y, z, breite, höhe, tiefe]. Der Kopf reicht von 4 bis 12 und beginnt oben bei 0. */
	const TOEPFE = ['#d42a35', '#f4f1f4', '#24222c', '#f7c83c', '#8b5cf6', '#3ec7e8', '#5fd675', '#ff7cc0', '#8a5a33', '#5a3820', '#f08a24', '#4c2f9e', '#2f6fe0'], [ROT, WEISS, SCHWARZ, GOLD, LILA, BLAU, GRUEN, PINK, BRAUN, DUNKEL, ORANGE, TIEFLILA, KOENIG] = TOEPFE.keys();
	/** Rechts dasselbe wie links */
	const beide = l => l.flatMap(([f, x, y, z, w, h, t]) => [[f, x, y, z, w, h, t], [f, 16 - x - w, y, z, w, h, t]]);
	/** Ein Ring um den Kopf: farbe, oberkante, höhe */
	const ring = (f, y, h) => [[f, 3.2, y, 4.5, 9.6, h, .7], [f, 3.2, y, -4.5, 9.6, h, .7], [f, 3.1, y, 0, .7, h, 9], [f, 12.2, y, 0, .7, h, 9]];
	const HUETE = {
		weihnacht: [[WEISS, 3, -.8, 0, 10, 2.3, 10], [ROT, 3.7, -3, 0, 8.6, 2.3, 8.6], [ROT, 5, -4.8, 0, 6.6, 1.9, 6.4], [ROT, 7.2, -6.2, 0, 5, 1.6, 4.2], [ROT, 10, -6.2, 0, 3.4, 2.6, 2.8], [WEISS, 11.6, -4.4, 0, 3, 3, 3]],
		zylinder: [[SCHWARZ, 1.8, -.9, 0, 12.4, 1.1, 12.4], [ROT, 3.9, -2.5, 0, 8.2, 1.7, 8.2], [SCHWARZ, 4.1, -7.6, 0, 7.8, 5.2, 7.8]],
		krone: [...ring(GOLD, -1.7, 2.3), ...[3.1, 7.1, 11.1].flatMap(x => [4.5, -4.5].map(z => [GOLD, x, -3.6, z, 1.8, 2, .7])), ...[3.1, 12.2].map(x => [GOLD, x, -3.6, 0, .7, 2, 1.8]), [ROT, 7.3, -1.2, 4.9, 1.4, 1.3, .5], [BLAU, 4.5, -1.1, 4.9, 1.1, 1.1, .5], [BLAU, 10.4, -1.1, 4.9, 1.1, 1.1, .5]],
		party: [[PINK, 4.4, -1.6, 0, 7.2, 1.8, 7.2], [BLAU, 5.1, -3.2, 0, 5.8, 1.7, 5.8], [GOLD, 5.8, -4.8, 0, 4.4, 1.7, 4.4], [GRUEN, 6.5, -6.4, 0, 3, 1.7, 3], [LILA, 6.8, -8.2, 0, 2.4, 2, 2.4]],
		kappe: [[KOENIG, 3.3, -2.4, 0, 9.4, 3.2, 9.4], [KOENIG, 4.1, -3.2, 0, 7.8, .9, 7.8], [KOENIG, 3.6, .1, 7.2, 8.8, .8, 5.6], [WEISS, 7.3, -3.7, 0, 1.4, .6, 1.4], [WEISS, 6.4, -1.8, 4.8, 3.2, 1.9, .3]],
		zauberer: [[TIEFLILA, .8, -.8, 0, 14.4, .9, 14.4], [LILA, 3.7, -2.7, 0, 8.6, 2, 8.6], [GOLD, 3.5, -1.6, 0, 9, .9, 9], [LILA, 4.7, -4.6, 0, 6.6, 2, 6.6], [LILA, 6, -6.5, 0, 4.8, 2, 4.8], [LILA, 7.6, -8.1, 0, 3.2, 1.7, 3.2], [LILA, 9.4, -8.9, 0, 2.4, 1.4, 2.2], [GOLD, 7, -4, 3.4, 1.8, 1.4, .3]],
		cowboy: [[BRAUN, -.2, -.7, 0, 16.4, .9, 12], ...beide([[BRAUN, -.9, -2, 0, 1.1, 1.8, 9.6], [BRAUN, 4.2, -5.6, 0, 2.8, .9, 6.8]]), [BRAUN, 4, -4.8, 0, 8, 4.2, 7.8], [DUNKEL, 3.9, -1.8, 0, 8.2, 1.2, 8], [GOLD, 7.2, -1.9, 4.1, 1.6, 1.4, .3]],
		koch: [[WEISS, 3.3, -3.2, 0, 9.4, 3.8, 9.4], [WEISS, 2.4, -6.6, 0, 11.2, 3.6, 11.2], [WEISS, 3.4, -7.5, 0, 9.2, 1, 9.2]],
		kuerbis: [[ORANGE, 2.9, -1, 0, 10.2, 9.8, 10.2], ...beide([[DUNKEL, 4.6, 1.8, 5.1, 2.4, 2.4, .2], [ORANGE, 2.5, 0, 0, .5, 7.8, 7]]), [DUNKEL, 4.8, 5.8, 5.1, 6.4, 1.5, .2], [ORANGE, 6.2, 5.7, 5.2, 1.1, .8, .2], [GRUEN, 7.2, -2.8, 0, 1.6, 1.9, 1.6]],
		geweih: [...ring(DUNKEL, -.6, 1), ...beide([[BRAUN, 4.4, -5.6, 0, 1.1, 5.2, 1.1], [BRAUN, 2.4, -3.8, 0, 2.2, 1, 1.1], [BRAUN, 2.4, -5.8, 0, 1, 2.1, 1.1], [BRAUN, 5.4, -5, 0, 1.5, 1, 1.1]]), [ROT, 6.9, 4.1, 4.9, 2.2, 2.2, 1.8]],
		ohren: [[SCHWARZ, 3.3, -.8, 0, 9.4, .9, 1.6], ...beide([[SCHWARZ, 3.4, -2.9, 0, 3.4, 2.4, 1.6], [SCHWARZ, 4, -4.2, 0, 2.2, 1.4, 1.6], [PINK, 4.2, -2.7, .85, 1.8, 2, .2]])],
		kopfhoerer: [[SCHWARZ, 2.9, -1.5, 0, 10.2, 1.1, 2.4], ...beide([[SCHWARZ, 2.6, -1.2, 0, 1, 4.6, 2], [LILA, 1.9, 2.4, 0, 1.7, 4.4, 4.6], [SCHWARZ, 1.5, 3.4, 0, .5, 2.4, 2.6]])],
		blumen: [...ring(GRUEN, -.9, 1.2), ...[[3.2, PINK], [6, WEISS], [8.8, GOLD], [11.2, PINK]].flatMap(([x, f], i) => [[f, x, -1.6, 4.8, 1.9, 1.9, 1], [i % 2 ? PINK : WEISS, x, -1.6, -4.8, 1.9, 1.9, 1]]), ...beide([[LILA, 2.6, -1.6, 2.4, 1, 1.9, 1.9], [GOLD, 2.6, -1.6, -1.6, 1, 1.9, 1.9]])],
		schein: [[GOLD, 4.2, -4, 3.6, 7.6, .9, 1.1], [GOLD, 4.2, -4, -3.6, 7.6, .9, 1.1], ...beide([[GOLD, 3.6, -4, 0, 1.1, .9, 6.6]])],
	};
	/** Der Umhang hängt hinter dem Rücken. Das Bild ist wie im Spiel 64 mal 32 Felder groß, auch wenn es feiner gemalt ist. */
	const UMHANG = [3, 8, -2.55, 10, 16, 1, 0, [[12, 1], [1, 1], [0, 1], [11, 1], [1, 0], [11, 0]]];
	/** Schmale Skins haben 3 statt 4 Pixel breite Arme. Alte Skins kennen nur einen Arm, ein Bein und nur am Kopf eine zweite Schicht. */
	function baue(arm, alt) {
		const g = alt ? [0] : [0, 1], d = .27;
		const teile = {
			kopf: [8, 8, [quader(4, 0, 8, 8, 8, 0, 0, 0), quader(4, 0, 8, 8, 8, 32, 0, .5)]],
			bauch: [8, 20, g.map(l => quader(4, 8, 8, 12, 4, 16, 16 + 16 * l, d * l))],
			armR: [4 - arm / 2, 10, g.map(l => quader(4 - arm, 8, arm, 12, 4, 40, 16 + 16 * l, d * l))],
			armL: [12 + arm / 2, 10, g.map(l => quader(12, 8, arm, 12, 4, alt ? 40 : 32 + 16 * l, alt ? 16 : 48, d * l))],
			beinR: [6, 20, g.map(l => quader(4, 20, 4, 12, 4, 0, 16 + 16 * l, d * l - .01))],
			beinL: [10, 20, g.map(l => quader(8, 20, 4, 12, 4, alt ? 0 : 16 - 16 * l, alt ? 16 : 48, d * l - .02))],
		};
		const punkte = [], liste = {};
		for (const [n, [x, y, q]] of Object.entries(teile)) { const f = q.flat(); liste[n] = { x, y, ab: punkte.length / 6, zahl: f.length / 6 }; punkte.push(...f); }
		const puffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(punkte), gl.STATIC_DRAW);
		return { puffer, liste, punkte };
	}
	const formVon = (schmal, alt) => formen[!!schmal + '' + !!alt] ??= baue(schmal ? 3 : 4, alt);

	// Matrizen, spaltenweise wie in WebGL
	const mal = (a, b) => Array.from({ length: 16 }, (_, i) => { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i % 4] * b[(i >> 2) * 4 + k]; return s; });
	const schiebe = (x, y, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
	const grad = w => [Math.cos(w * Math.PI / 180), Math.sin(w * Math.PI / 180)];
	const drehX = w => { const [c, s] = grad(w); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
	const drehY = w => { const [c, s] = grad(w); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
	const drehZ = w => { const [c, s] = grad(w); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
	const groesse = g => [g, 0, 0, 0, 0, g, 0, 0, 0, 0, g, 0, 0, 0, 0, 1];
	// Die Mitte der Figur sitzt 4 Pixel unter der Mitte der Fläche, oben ist Platz für den Hut.
	const SICHT = [1 / 16, 0, 0, 0, 0, -1 / 24, 0, 0, 0, 4 / 24 / 150, -1 / 40, -1 / 150, 0, -4 / 24, 0, 1];

	let programm, ort;
	const formen = {}, huete = {}, bilder = new Map();
	let umhang;
	if (gl) {
		const teil = (art, text) => { const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(programm, s); };
		programm = gl.createProgram();
		teil(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec2 t;attribute float h;uniform mat4 m;uniform vec2 g;varying vec2 uv;varying float hell;void main(){gl_Position=m*vec4(p,1.);uv=t/g;hell=h;}');
		teil(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D b;varying vec2 uv;varying float hell;uniform float s;void main(){vec4 c=texture2D(b,uv);if(c.a<.1)discard;gl_FragColor=vec4(min(c.rgb*mix(1.,hell,s),1.)*c.a,c.a);}');
		gl.linkProgram(programm);
		gl.useProgram(programm);
		ort = Object.fromEntries(['m', 'g', 's'].map(n => [n, gl.getUniformLocation(programm, n)]));
		gl.enable(gl.DEPTH_TEST);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	}

	/** Gibt null zurück, bis das Bild geladen ist. */
	function haut(quelle) {
		if (!bilder.has(quelle)) {
			bilder.set(quelle, null);
			const b = new Image();
			b.onload = () => {
				const t = gl.createTexture();
				gl.bindTexture(gl.TEXTURE_2D, t);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
				for (const [n, w] of [['MIN_FILTER', 'NEAREST'], ['MAG_FILTER', 'NEAREST'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + n], gl[w]);
				bilder.set(quelle, { t, breite: b.width, hoehe: b.height });
			};
			b.src = quelle;
		}
		return bilder.get(quelle);
	}

	/** Bunte Töpfe für die Hüte, leicht gesprenkelt wie Texturen im Spiel */
	const farbkasten = (() => {
		const c = document.createElement('canvas'), m = c.getContext('2d');
		c.width = 16 * TOEPFE.length;
		c.height = 16;
		TOEPFE.forEach((f, i) => {
			m.fillStyle = f;
			m.fillRect(i * 16, 0, 16, 16);
			for (let k = 0; k < 256; k++) { m.fillStyle = `rgba(${k * 7919 % 13 < 6 ? '0,0,0' : '255,255,255'},${k * 104729 % 11 / 110})`; m.fillRect(i * 16 + k % 16, k >> 4, 1, 1); }
		});
		return c.toDataURL();
	})();
	const hutform = art => lade(HUETE[art].flatMap(([farbe, x, y, z, w, h, t]) => flaechen(x, y, z, w, h, t, 0, Array(6).fill([farbe * 16 + .5, .5]))));
	function lade(p) {
		const puffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.STATIC_DRAW);
		return { puffer, zahl: p.length / 6 };
	}
	function nimm({ puffer }, { t, breite, hoehe }) {
		gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
		[['p', 3, 0], ['t', 2, 12], ['h', 1, 20]].forEach(([n, zahl, ab]) => { const o = gl.getAttribLocation(programm, n); gl.enableVertexAttribArray(o); gl.vertexAttribPointer(o, zahl, gl.FLOAT, false, 24, ab); });
		gl.bindTexture(gl.TEXTURE_2D, t);
		gl.uniform2f(ort.g, breite, hoehe);
	}

	const weich = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); }, misch = (a, b, h) => a + (b - a) * h;
	/** Immer gleicher Zufall zwischen -1 und 1 */
	const zufall = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
	/** Der Blick wandert: alle paar Sekunden ein neues Ziel, dazwischen bleibt er ruhig. */
	const wandere = (zeit, saat) => { const k = Math.floor(zeit), h = weich((zeit - k) * 4); return misch(zufall(k - 1 + saat * 57), zufall(k + saat * 57), h); };

	/** Kleine Einlagen: [Dauer in Sekunden, was sie an der Haltung p ändern]. s ist die Zeit seit dem Anfang, h blendet sanft ein und aus. */
	const TATEN = {
		winken: [3.8, (p, s, h) => { p.armR = [misch(p.armR[0], 140 + Math.sin(s * 6) * 13, h), misch(p.armR[1], 0, h)]; p.kopf[2] += 6 * h; }],
		umschauen: [5.5, (p, s, h) => { p.kopf[1] = misch(p.kopf[1], Math.sin(s / 5.5 * Math.PI * 2) * 48, h); p.rumpf[1] += Math.sin(s / 5.5 * Math.PI * 2) * 8 * h; }],
		strecken: [4.2, (p, s, h) => { p.armR = [misch(p.armR[0], 168, h), 0]; p.armL = [misch(p.armL[0], -168, h), 0]; p.kopf[0] += 16 * h; p.y -= .5 * h; }],
		huepfen: [2, (p, s, h) => { const auf = Math.abs(Math.sin(s * Math.PI)); p.y -= auf * 2.6 * h; p.armR[0] += 26 * auf * h; p.armL[0] -= 26 * auf * h; }],
		tanzen: [6, (p, s, h) => { const k = Math.sin(s * 6.5) * h; p.armR = [misch(p.armR[0], 24, h), k * 48]; p.armL = [misch(p.armL[0], -24, h), -k * 48]; p.rumpf[2] += k * 5; p.kopf[2] -= k * 9; p.y -= Math.abs(k) * .9; p.beinR += k * 13; p.beinL -= k * 13; }],
		nicken: [2.4, (p, s, h) => { p.kopf[0] -= (Math.sin(s * 6.5) * 11 + 4) * h; }],
		/** Dreht sich einmal um, damit man das Cape sieht */
		umdrehen: [5, (p, s, h) => { p.dreh = 180 * (weich(s / 1.6) + weich((s - 3.2) / 1.6)); p.armR[0] += 14 * h; p.armL[0] -= 14 * h; p.wind += 12 * h; }],
		verbeugen: [3.4, (p, s, h) => { p.rumpf[0] -= 34 * h; p.kopf[0] -= 12 * h; p.armR = [misch(p.armR[0], -28, h), misch(p.armR[1], 40, h)]; }],
		/** Wer einen Hut trägt, lüftet ihn. Wer keinen hat, zaubert sich kurz einen auf den Kopf. */
		hut: [5.4, (p, s, h, eigen) => {
			if (eigen) { const auf = weich(s / 1.2) * weich((5.4 - s) / 1.2); p.hut.hoch = 2.6 * auf; p.hut.schief = 12 * auf; p.armR = [misch(p.armR[0], 158, auf), 0]; p.kopf[0] -= 9 * auf; }
			else { const k = Math.min(1, s / .45), zu = weich((5.4 - s) / .4); p.hut.gross = (1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2) * zu; p.kopf[0] += Math.sin(Math.min(1, s / .8) * Math.PI) * 9; p.kopf[2] += Math.sin(s * 3) * 5 * h; }
		}],
	};

	function haltung({ zeit, saat, flug = 0, hoch = 0, seite = 0, blick, tat, seit, hut }) {
		// Jeder atmet etwas anders schnell und fängt woanders an.
		const takt = zeit * (1.25 + saat * .4) + saat * 40, atem = Math.sin(takt), wiege = Math.sin(takt * .37);
		const p = {
			y: atem * .11, rumpf: [0, 0, wiege * .5], kopf: [atem * .6 + blick[1], blick[0], wiege * 1.4],
			armR: [3.2 + atem * 1.3 + saat * 2, Math.sin(takt * .61) * 3], armL: [-3.2 - atem * 1.3 - saat * 2, -Math.sin(takt * .53) * 3],
			beinR: 0, beinL: 0, dreh: 0, wind: 7 + atem * 1.4 + Math.sin(takt * .7) * 1.6, hut: { hoch: 0, schief: 0, gross: 1 },
		};
		const [dauer, tu] = TATEN[tat] ?? [];
		if (tu && seit < dauer) tu(p, seit, weich(seit / .6) * weich((dauer - seit) / .7), !!hut);
		if (flug) {
			// Schwebt ruhig: Arme leicht abgespreizt, Beine hängen locker, der Körper neigt sich ein wenig in die Richtung.
			const ruhig = Math.sin(zeit * 2.2 + saat * 6);
			p.armR = [misch(p.armR[0], 25 + ruhig * 4, flug), misch(p.armR[1], -8, flug)];
			p.armL = [misch(p.armL[0], -25 + ruhig * 4, flug), misch(p.armL[1], -8, flug)];
			p.beinR += (9 + ruhig * 5) * flug;
			p.beinL -= (7 - ruhig * 5) * flug;
			p.rumpf[2] += seite * 6 * flug;
			p.kopf[2] -= seite * 4 * flug;
			p.wind += 24 * flug;
		}
		p.y -= 2.6 * hoch;
		return p;
	}

	/** Macht die Fläche für ein Bild frei. Ohne Größe ist es gerade nicht zu sehen. */
	function raeume(ziel) {
		const b = Math.round(ziel.clientWidth * devicePixelRatio), h = Math.round(ziel.clientHeight * devicePixelRatio);
		if (!b) return null;
		if (ziel.width !== b || ziel.height !== h) { ziel.width = b; ziel.height = h; }
		// Doppelt so groß gemalt und verkleinert, dann flimmern die Pixel beim Drehen nicht.
		if (flaeche.width < b * 2 || flaeche.height < h * 2) { flaeche.width = Math.max(flaeche.width, b * 2); flaeche.height = Math.max(flaeche.height, h * 2); }
		gl.viewport(0, flaeche.height - h * 2, b * 2, h * 2);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		return [b, h];
	}
	function lege(ziel, [b, h]) {
		const c = ziel.getContext('2d');
		c.clearRect(0, 0, b, h);
		c.imageSmoothingQuality = 'high';
		c.drawImage(flaeche, 0, 0, b * 2, h * 2, 0, 0, b, h);
	}

	/** wie: {dreh, zeit, saat 0..1, flug 0..1, hoch 0..1, seite -1..1, blick [seitlich, hoch], hut, cape, tat, seit} */
	function zeichne(ziel, a, wie) {
		const bild = gl && haut(a.skin), masse = bild && raeume(ziel);
		if (!masse) return;
		gl.uniform1f(ort.s, 1);
		const form = formVon(a.schmal, a.alt);
		const p = haltung(wie), dreh = ([x, y, z]) => mal(mal(drehZ(z), drehY(y)), drehX(x)), um = (m, x, y, d) => mal(mal(mal(m, schiebe(x, y)), d), schiebe(-x, -y));
		const alles = mal(mal(mal(mal(SICHT, drehX(-5)), drehY(wie.dreh + p.dreh)), schiebe(-8, -16)), schiebe(0, p.y < 0 ? p.y : 0)), oben = um(mal(alles, schiebe(0, p.y > 0 ? p.y : 0)), 8, 20, dreh(p.rumpf));
		const matrix = { bauch: () => oben, kopf: (x, y) => um(oben, x, y, dreh(p.kopf)), armR: (x, y) => um(oben, x, y, mal(drehZ(p.armR[0]), drehX(p.armR[1]))), armL: (x, y) => um(oben, x, y, mal(drehZ(p.armL[0]), drehX(p.armL[1]))), beinR: (x, y) => um(alles, x, y, drehX(p.beinR)), beinL: (x, y) => um(alles, x, y, drehX(p.beinL)) };
		nimm(form, bild);
		for (const [n, t] of Object.entries(form.liste)) {
			gl.uniformMatrix4fv(ort.m, false, matrix[n](t.x, t.y));
			gl.drawArrays(gl.TRIANGLES, t.ab, t.zahl);
		}
		const stoff = wie.cape && haut(wie.cape);
		if (stoff) {
			nimm(umhang ??= lade(flaechen(...UMHANG)), { t: stoff.t, breite: 64, hoehe: 32 });
			gl.uniformMatrix4fv(ort.m, false, mal(mal(mal(oben, schiebe(0, 8, -2)), drehX(-p.wind)), schiebe(0, -8, 2)));
			gl.drawArrays(gl.TRIANGLES, 0, umhang.zahl);
		}
		const arten = Object.keys(HUETE), hut = wie.hut ?? (wie.tat === 'hut' && wie.seit < TATEN.hut[0] ? arten[Math.floor(wie.saat * arten.length)] : null), farben = hut && haut(farbkasten);
		if (farben) {
			const h = huete[hut] ??= hutform(hut);
			nimm(h, farben);
			gl.uniformMatrix4fv(ort.m, false, mal(mal(matrix.kopf(8, 8), schiebe(0, -p.hut.hoch)), mal(mal(schiebe(8, 0), mal(drehZ(p.hut.schief), groesse(Math.max(.001, p.hut.gross)))), schiebe(-8, 0))));
			gl.drawArrays(gl.TRIANGLES, 0, h.zahl);
		}
		lege(ziel, masse);
	}
	/** Gibt den Platz eines Bildes frei, das nicht mehr gebraucht wird, zum Beispiel beim Verschieben eines Entwurfs. */
	function vergiss(quelle) {
		const b = bilder.get(quelle);
		if (b) gl.deleteTexture(b.t);
		bilder.delete(quelle);
	}

	/** Für den Skin-Editor: Mitte und Vergrößerung je Körperteil */
	const MITTEN = { alles: [8, 16, 1.32], kopf: [8, 4, 3], bauch: [8, 14, 2.6], armR: [2, 14, 2.7], armL: [14, 14, 2.7], beinR: [6, 26, 2.7], beinL: [10, 26, 2.7] };
	/** Die Figur steht dort still. wie: {schmal, dreh, neige, zoom, teil, schicht}, Schicht 1 liegt über Schicht 0. */
	function aufbau(ziel, wie) {
		const form = formVon(wie.schmal), [x, y, g] = MITTEN[wie.teil];
		return {
			form, m: mal([2 / 3 * ziel.clientHeight / ziel.clientWidth, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], mal(mal(SICHT, schiebe(0, -4)), mal(mal(drehX(wie.neige), drehY(wie.dreh)), mal(groesse(g * wie.zoom), schiebe(-x, -y))))),
			stuecke: Object.entries(form.liste).filter(([n]) => wie.teil === 'alles' || n === wie.teil).flatMap(([, t]) => [0, 1].filter(l => l <= wie.schicht).map(l => ({ schicht: l, ab: t.ab + l * t.zahl / 2, zahl: t.zahl / 2 }))),
		};
	}
	let gemalt;
	/** quelle ist ein quadratisches <canvas>, das den ganzen Skin zeigt, gern größer als 64 mal 64. */
	function modell(ziel, quelle, wie) {
		const masse = gl && raeume(ziel);
		if (!masse) return;
		const { form, m, stuecke } = aufbau(ziel, wie);
		if (!gemalt) {
			gl.bindTexture(gl.TEXTURE_2D, gemalt = gl.createTexture());
			for (const [n, w] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'NEAREST'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + n], gl[w]);
		}
		nimm(form, { t: gemalt, breite: 64, hoehe: 64 });
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, quelle);
		// Fast ohne Schatten, damit man die Farbe sieht, die man ausgesucht hat.
		gl.uniform1f(ort.s, .3);
		gl.uniformMatrix4fv(ort.m, false, m);
		for (const s of stuecke) gl.drawArrays(gl.TRIANGLES, s.ab, s.zahl);
		lege(ziel, masse);
	}
	/** Welcher Pixel der Schicht an dieser Stelle des Bildes vorn liegt: [x, y] im Skin oder null */
	function triff(ziel, wie, px, py) {
		const { form: { punkte: P }, m, stuecke } = aufbau(ziel, wie), nx = px / ziel.clientWidth * 2 - 1, ny = 1 - py / ziel.clientHeight * 2;
		let nah = 2, gefunden = null;
		for (const s of stuecke) if (s.schicht === wie.schicht) for (let i = s.ab; i < s.ab + s.zahl; i += 3) {
			const [A, B, C] = [0, 1, 2].map(k => { const o = (i + k) * 6, [x, y, z] = [0, 1, 2, 3].map(r => m[r] * P[o] + m[4 + r] * P[o + 1] + m[8 + r] * P[o + 2] + m[12 + r]), w = m[3] * P[o] + m[7] * P[o + 1] + m[11] * P[o + 2] + m[15]; return [x / w, y / w, z / w, 1 / w, P[o + 3], P[o + 4]]; });
			const n = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]), a = ((B[1] - C[1]) * (nx - C[0]) + (C[0] - B[0]) * (ny - C[1])) / n, b = ((C[1] - A[1]) * (nx - C[0]) + (A[0] - C[0]) * (ny - C[1])) / n, c = 1 - a - b;
			if (!(a >= 0 && b >= 0 && c >= 0)) continue;
			const z = a * A[2] + b * B[2] + c * C[2], w = a * A[3] + b * B[3] + c * C[3];
			if (z < nah) { nah = z; gefunden = [4, 5].map((k, j) => { const e = [A[k], B[k], C[k]], v = (a * e[0] * A[3] + b * e[1] * B[3] + c * e[2] * C[3]) / w; return Math.min(Math.max(...e) - 1, Math.max(Math.min(...e), Math.floor(v))); }); }
		}
		return gefunden;
	}
	return { zeichne, modell, triff, wandere, vergiss, TATEN, HUETE: Object.keys(HUETE) };
})();
