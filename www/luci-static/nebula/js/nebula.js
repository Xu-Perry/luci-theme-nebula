(function() {
	'use strict';

	var PALETTES = {
		cyber:   { c1: [0, 240, 255],   c2: [255, 0, 110] },
		voltage: { c1: [252, 238, 10],  c2: [0, 240, 255] },
		matrix:  { c1: [0, 255, 159],   c2: [0, 212, 255] },
		plasma:  { c1: [192, 132, 252], c2: [255, 42, 133] }
	};

	var root = document.documentElement;
	var currentAccent = root.getAttribute('data-accent') || 'cyber';
	var currentFx = root.getAttribute('data-fx') || 'overdrive';

	if (!PALETTES[currentAccent]) currentAccent = 'cyber';
	if (!/^(overdrive|standard|stealth)$/.test(currentFx)) currentFx = 'overdrive';

	function syncControls() {
		var dots = document.querySelectorAll('.nb-accent-dot');
		for (var i = 0; i < dots.length; i++) {
			dots[i].classList.toggle('active', dots[i].getAttribute('data-color') === currentAccent);
		}
		var fxBtns = document.querySelectorAll('.nb-fx-btn');
		for (var j = 0; j < fxBtns.length; j++) {
			fxBtns[j].classList.toggle('active', fxBtns[j].getAttribute('data-fx-val') === currentFx);
		}
	}

	function setAccent(color) {
		if (!PALETTES[color]) return;
		currentAccent = color;
		root.setAttribute('data-accent', color);
		try { localStorage.setItem('nebula-accent', color); } catch (e) {}
		syncControls();
	}

	function setFx(fx) {
		if (!/^(overdrive|standard|stealth)$/.test(fx)) return;
		currentFx = fx;
		root.setAttribute('data-fx', fx);
		try { localStorage.setItem('nebula-fx', fx); } catch (e) {}
		syncControls();
	}

	document.addEventListener('click', function(ev) {
		var dot = ev.target.closest ? ev.target.closest('.nb-accent-dot') : null;
		if (dot) {
			setAccent(dot.getAttribute('data-color'));
			return;
		}
		var fxBtn = ev.target.closest ? ev.target.closest('.nb-fx-btn') : null;
		if (fxBtn) {
			setFx(fxBtn.getAttribute('data-fx-val'));
		}
	});

	syncControls();

	/* Cursor Spotlight on LuCI Section Cards */
	document.addEventListener('mousemove', function(ev) {
		if (currentFx === 'stealth' || !ev.target.closest) return;
		var card = ev.target.closest('.cbi-section, .cbi-section-node, .nb-login-pod');
		if (!card) return;
		var rect = card.getBoundingClientRect();
		card.style.setProperty('--mx', (ev.clientX - rect.left) + 'px');
		card.style.setProperty('--my', (ev.clientY - rect.top) + 'px');
	});

	/* Subtle Cyber Title Decode on Heading Appear */
	var GLYPHS = '01#@$%&*/<>[]XPAN';
	function scrambleHeading(el) {
		if (!el || el.dataset.nbScrambled || currentFx === 'stealth') return;
		var target = (el.textContent || '').trim();
		if (!target || target.length > 48) return;
		el.dataset.nbScrambled = '1';
		var frame = 0;
		var total = 10;
		var timer = setInterval(function() {
			frame++;
			var revealed = Math.floor((frame / total) * target.length);
			var out = '';
			for (var i = 0; i < target.length; i++) {
				out += (i < revealed || target[i] === ' ') ? target[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
			}
			el.textContent = out;
			if (frame >= total) {
				clearInterval(timer);
				el.textContent = target;
			}
		}, 22);
	}

	var firstH2 = document.querySelector('#maincontent h2');
	if (firstH2) scrambleHeading(firstH2);

	var viewBox = document.getElementById('view');
	if (viewBox && typeof MutationObserver !== 'undefined') {
		var mo = new MutationObserver(function() {
			var h2 = viewBox.querySelector('h2');
			if (h2 && !h2.dataset.nbScrambled) {
				scrambleHeading(h2);
				mo.disconnect();
			}
		});
		mo.observe(viewBox, { childList: true, subtree: true });
		setTimeout(function() { mo.disconnect(); }, 5000);
	}

	/* Floating Cyberpunk Toast Host for ui.addNotification & Apply Modal Burst */
	var mainContent = document.getElementById('maincontent');
	if (mainContent && typeof MutationObserver !== 'undefined') {
		var toastHost = null;
		var ensureToastHost = function() {
			if (!toastHost) {
				toastHost = document.getElementById('nb-toast-host');
				if (!toastHost) {
					toastHost = document.createElement('div');
					toastHost.id = 'nb-toast-host';
					toastHost.setAttribute('aria-live', 'polite');
					document.body.appendChild(toastHost);
				}
			}
			return toastHost;
		};

		var hoistToast = function(node) {
			if (node && node.nodeType === 1 && node.classList.contains('alert-message') && node.classList.contains('fade-in')) {
				ensureToastHost().appendChild(node);
			}
		};

		var initialToasts = mainContent.querySelectorAll(':scope > .alert-message.fade-in');
		for (var tIdx = 0; tIdx < initialToasts.length; tIdx++) {
			hoistToast(initialToasts[tIdx]);
		}

		var toastMo = new MutationObserver(function(mutations) {
			for (var m = 0; m < mutations.length; m++) {
				var added = mutations[m].addedNodes;
				for (var a = 0; a < added.length; a++) {
					hoistToast(added[a]);
				}
			}
		});
		toastMo.observe(mainContent, { childList: true });
	}

	if (typeof MutationObserver !== 'undefined') {
		var wasSpinning = false;
		var attachModalObserver = function(overlay) {
			if (!overlay || overlay.dataset.nbObserved) return;
			overlay.dataset.nbObserved = '1';
			var modalMo = new MutationObserver(function() {
				var dlg = overlay.firstElementChild;
				if (!dlg) return;
				var isAlert = dlg.classList.contains('alert-message');
				var isSpinning = dlg.classList.contains('spinning');
				if (isAlert && wasSpinning && !isSpinning) {
					dlg.classList.remove('nb-applied-burst');
					requestAnimationFrame(function() {
						dlg.classList.add('nb-applied-burst');
					});
				}
				wasSpinning = isAlert && isSpinning;
			});
			modalMo.observe(overlay, { subtree: true, attributes: true, attributeFilter: ['class'] });
		};

		var existingOverlay = document.getElementById('modal_overlay');
		if (existingOverlay) {
			attachModalObserver(existingOverlay);
		} else if (document.body) {
			var bodyMo = new MutationObserver(function() {
				var ov = document.getElementById('modal_overlay');
				if (ov) {
					attachModalObserver(ov);
					bodyMo.disconnect();
				}
			});
			bodyMo.observe(document.body, { childList: true });
		}
	}

	/* Canvas 1: Console Ambient Data Rain + Floating Cyber Nodes */
	var bgCanvas = document.getElementById('nb-bg-canvas');
	var bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
	var RAIN_TOKENS = ['0x7F', 'SYN', 'TUN0', '198.18', 'AGH', 'OK', 'XPAN', '0xFF', 'NAT', 'UDP'];
	var rainCols = [];
	var bgNodes = [];

	function resizeBgCanvas() {
		if (!bgCanvas) return;
		bgCanvas.width = window.innerWidth;
		bgCanvas.height = window.innerHeight;
		var colCount = Math.max(10, Math.floor(bgCanvas.width / 82));
		rainCols = [];
		for (var i = 0; i < colCount; i++) {
			rainCols.push({
				x: i * 82 + 24,
				y: Math.random() * bgCanvas.height,
				speed: 0.55 + Math.random() * 0.85,
				tokenIdx: Math.floor(Math.random() * RAIN_TOKENS.length)
			});
		}
		bgNodes = [];
		for (var k = 0; k < 20; k++) {
			bgNodes.push({
				x: Math.random() * bgCanvas.width,
				y: Math.random() * bgCanvas.height,
				vx: (Math.random() - 0.5) * 0.35,
				vy: (Math.random() - 0.5) * 0.35
			});
		}
	}

	/* Canvas 2: Login Page Interactive Particle Topology + Radar Rings */
	var loginCanvas = document.getElementById('nb-login-canvas');
	var lCtx = loginCanvas ? loginCanvas.getContext('2d') : null;
	var loginParticles = [];
	var mouse = { x: -999, y: -999 };
	var radarR = 0;

	function resizeLoginCanvas() {
		if (!loginCanvas) return;
		loginCanvas.width = window.innerWidth;
		loginCanvas.height = window.innerHeight;
		var count = Math.min(72, Math.floor((loginCanvas.width * loginCanvas.height) / 15000));
		loginParticles = [];
		for (var i = 0; i < count; i++) {
			loginParticles.push({
				x: Math.random() * loginCanvas.width,
				y: Math.random() * loginCanvas.height,
				vx: (Math.random() - 0.5) * 0.72,
				vy: (Math.random() - 0.5) * 0.72,
				r: Math.random() * 1.9 + 1.1,
				alt: Math.random() > 0.72
			});
		}
	}

	if (loginCanvas) {
		window.addEventListener('mousemove', function(e) { mouse.x = e.clientX; mouse.y = e.clientY; });
		window.addEventListener('mouseleave', function() { mouse.x = -999; mouse.y = -999; });
	}

	window.addEventListener('resize', function() {
		resizeBgCanvas();
		resizeLoginCanvas();
	});

	function tick() {
		if (!document.hidden) {
			var pal = PALETTES[currentAccent] || PALETTES.cyber;
			var c1 = pal.c1;
			var c2 = pal.c2;

			if (bgCtx && currentFx !== 'stealth') {
				bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
				bgCtx.font = '10px Consolas, monospace';
				var mult = (currentFx === 'overdrive') ? 1 : 0.55;
				for (var i = 0; i < rainCols.length; i++) {
					var col = rainCols[i];
					col.y += col.speed * mult;
					if (col.y > bgCanvas.height + 20) {
						col.y = -12;
						col.tokenIdx = (col.tokenIdx + 1) % RAIN_TOKENS.length;
					}
					var rgb = (i % 4 === 0) ? c2 : c1;
					bgCtx.fillStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.13)';
					bgCtx.fillText(RAIN_TOKENS[col.tokenIdx], col.x, col.y);
				}

				for (var k = 0; k < bgNodes.length; k++) {
					var n = bgNodes[k];
					n.x += n.vx; n.y += n.vy;
					if (n.x < 0 || n.x > bgCanvas.width) n.vx *= -1;
					if (n.y < 0 || n.y > bgCanvas.height) n.vy *= -1;
					bgCtx.beginPath();
					bgCtx.arc(n.x, n.y, 1.4, 0, Math.PI * 2);
					bgCtx.fillStyle = 'rgba(' + c1[0] + ',' + c1[1] + ',' + c1[2] + ',0.28)';
					bgCtx.fill();
				}
			} else if (bgCtx) {
				bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
			}

			if (lCtx) {
				lCtx.clearRect(0, 0, loginCanvas.width, loginCanvas.height);

				if (currentFx !== 'stealth') {
					radarR = (radarR + 1.1) % (Math.max(loginCanvas.width, loginCanvas.height) * 0.55);
					lCtx.beginPath();
					lCtx.arc(loginCanvas.width / 2, loginCanvas.height / 2, radarR, 0, Math.PI * 2);
					lCtx.strokeStyle = 'rgba(' + c1[0] + ',' + c1[1] + ',' + c1[2] + ',' + Math.max(0, 0.22 - radarR / 2400) + ')';
					lCtx.lineWidth = 1.2;
					lCtx.stroke();
				}

				for (var pIdx = 0; pIdx < loginParticles.length; pIdx++) {
					var p = loginParticles[pIdx];
					p.x += p.vx; p.y += p.vy;
					if (p.x < 0 || p.x > loginCanvas.width) p.vx *= -1;
					if (p.y < 0 || p.y > loginCanvas.height) p.vy *= -1;
					var pRgb = p.alt ? c2 : c1;
					lCtx.beginPath();
					lCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
					lCtx.fillStyle = 'rgba(' + pRgb[0] + ',' + pRgb[1] + ',' + pRgb[2] + ',0.85)';
					lCtx.fill();

					for (var qIdx = pIdx + 1; qIdx < loginParticles.length; qIdx++) {
						var q = loginParticles[qIdx];
						var dist = Math.hypot(p.x - q.x, p.y - q.y);
						if (dist < 135) {
							lCtx.beginPath();
							lCtx.moveTo(p.x, p.y);
							lCtx.lineTo(q.x, q.y);
							lCtx.strokeStyle = 'rgba(' + pRgb[0] + ',' + pRgb[1] + ',' + pRgb[2] + ',' + ((1 - dist / 135) * 0.34) + ')';
							lCtx.lineWidth = 1;
							lCtx.stroke();
						}
					}

					var md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
					if (md < 170) {
						lCtx.beginPath();
						lCtx.moveTo(p.x, p.y);
						lCtx.lineTo(mouse.x, mouse.y);
						lCtx.strokeStyle = 'rgba(' + c2[0] + ',' + c2[1] + ',' + c2[2] + ',' + ((1 - md / 170) * 0.7) + ')';
						lCtx.lineWidth = 1.3;
						lCtx.stroke();
					}
				}
			}
		}

		if (bgCtx || lCtx) {
			requestAnimationFrame(tick);
		}
	}

	resizeBgCanvas();
	resizeLoginCanvas();
	if (bgCtx || lCtx) {
		requestAnimationFrame(tick);
	}
})();
