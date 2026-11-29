// Life Beyond Code: playful interactions
// cooking steam, dotted globe, time batteries, hexagon wall
document.addEventListener('DOMContentLoaded', function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(pointer: fine)').matches;
    var palette = ['#5271ff', '#ff6b6b', '#ffb547', '#2ec4a6', '#9b7bff']; // How I Spend My Time layers
    var confettiColors = ['#5271ff', '#ff6b6b', '#b39ddb', '#2c3e50', '#e8ecff'];

    /* ---------- Cooking: steam over the desserts ---------- */
    document.querySelectorAll('.recipe-page').forEach(function (page) {
        var s = document.createElement('span');
        s.className = 'steam';
        s.setAttribute('aria-hidden', 'true');
        s.innerHTML = '<i></i><i></i><i></i>';
        page.appendChild(s);
    });

    /* ---------- Travel: dotted globe with a plane circling it (drag to spin) ---------- */
    var globeContainer = document.querySelector('.globe-container');
    if (globeContainer) {
        var wrap = document.createElement('div');
        wrap.className = 'fun-globe-wrap';
        wrap.innerHTML = '<canvas class="fun-globe" role="img" aria-label="Spinning globe with pins on places I have been"></canvas>' +
            '<div class="globe-hint">places I\'ve been</div>';
        globeContainer.appendChild(wrap);
        var places = [
            { name: 'USA', lat: 39.5, lng: -98.4 },
            { name: 'Hawaii', lat: 20.8, lng: -156.3 },
            { name: 'El Salvador', lat: 13.8, lng: -88.9 },
            { name: 'Iceland', lat: 64.9, lng: -19.0 },
            { name: 'London', lat: 51.5, lng: -0.1 },
            { name: 'Dubai', lat: 25.2, lng: 55.3 },
            { name: 'India', lat: 17.7, lng: 83.2 }
        ];

        var canvas = wrap.querySelector('canvas');
        var ctx = canvas.getContext('2d');
        var D = Math.PI / 180;
        var rotLng = -40, tilt = 18, dragging = false, lastX = 0, size = 0, dpr = 1, planeA = 0.6;

        var dots = [];
        var N = 900;
        for (var k = 0; k < N; k++) {
            var y = 1 - (k / (N - 1)) * 2;
            var rad = Math.sqrt(1 - y * y);
            var th = k * Math.PI * (3 - Math.sqrt(5));
            dots.push({ lat: Math.asin(y) / D, lng: Math.atan2(Math.sin(th) * rad, Math.cos(th) * rad) / D });
        }
        function project(lat, lng) {
            var phi = lat * D, lam = (lng + rotLng) * D, t = tilt * D;
            return {
                x: Math.cos(phi) * Math.sin(lam),
                y: Math.cos(t) * Math.sin(phi) - Math.sin(t) * Math.cos(phi) * Math.cos(lam),
                z: Math.sin(t) * Math.sin(phi) + Math.cos(t) * Math.cos(phi) * Math.cos(lam)
            };
        }
        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            size = canvas.clientWidth;
            canvas.width = size * dpr;
            canvas.height = size * dpr;
        }
        // orbit: a tilted ellipse around the globe
        var orbitTilt = -14 * D;
        function orbitPoint(a, cx, cy, R) {
            var ox = Math.cos(a) * R * 1.32, oy = Math.sin(a) * R * 0.38;
            return {
                x: cx + ox * Math.cos(orbitTilt) - oy * Math.sin(orbitTilt),
                y: cy + ox * Math.sin(orbitTilt) + oy * Math.cos(orbitTilt),
                front: Math.sin(a) > 0
            };
        }
        function drawTrail(cx, cy, R, front) {
            ctx.save();
            ctx.setLineDash([2, 7]);
            ctx.lineCap = 'round';
            ctx.lineWidth = 2;
            for (var i = 1; i <= 46; i++) {
                var a1 = planeA - i * 0.045, a0 = a1 + 0.045;
                var p0 = orbitPoint(a0, cx, cy, R), p1 = orbitPoint(a1, cx, cy, R);
                if (p1.front !== front) continue;
                ctx.strokeStyle = 'rgba(82,113,255,' + (0.55 * (1 - i / 46)).toFixed(3) + ')';
                ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
            }
            ctx.restore();
        }
        function drawPlane(cx, cy, R) {
            var p = orbitPoint(planeA, cx, cy, R);
            var q = orbitPoint(planeA + 0.02, cx, cy, R);
            var ang = Math.atan2(q.y - p.y, q.x - p.x);
            var scale = p.front ? 1 : 0.78;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(ang);
            ctx.globalAlpha = p.front ? 1 : 0.45;
            ctx.font = '900 ' + Math.round(20 * scale) + 'px "Font Awesome 6 Free"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ff6b6b';
            ctx.fillText('', 0, 0); // fa-plane
            ctx.restore();
        }
        function draw() {
            if (!size) resize();
            if (!size) { requestAnimationFrame(draw); return; }
            var R = size * 0.34, cx = size / 2, cy = size / 2;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, size, size);
            var planeFront = orbitPoint(planeA, cx, cy, R).front;
            // behind the globe
            drawTrail(cx, cy, R, false);
            if (!planeFront) drawPlane(cx, cy, R);
            // globe
            var g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(1, '#e8ecff');
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
            ctx.strokeStyle = 'rgba(82,113,255,0.18)'; ctx.lineWidth = 1; ctx.stroke();
            for (var i = 0; i < dots.length; i++) {
                var p = project(dots[i].lat, dots[i].lng);
                if (p.z <= 0) continue;
                ctx.fillStyle = 'rgba(82,113,255,' + (0.12 + p.z * 0.45).toFixed(3) + ')';
                ctx.beginPath(); ctx.arc(cx + p.x * R, cy - p.y * R, 0.8 + p.z * 1.1, 0, Math.PI * 2); ctx.fill();
            }
            // pins (places I've been)
            var pulse = (Math.sin(performance.now() / 450) + 1) / 2;
            places.forEach(function (pl) {
                var p = project(pl.lat, pl.lng);
                if (p.z <= 0.05) return;
                var x = cx + p.x * R, y = cy - p.y * R, a = Math.min(1, p.z * 2.2);
                ctx.beginPath(); ctx.arc(x, y, 6 + pulse * 5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,107,107,' + (0.18 * a).toFixed(3) + ')'; ctx.fill();
                ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
                ctx.globalAlpha = a; ctx.fillStyle = '#ff6b6b'; ctx.fill();
                ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.globalAlpha = 1;
            });
            // in front of the globe
            drawTrail(cx, cy, R, true);
            if (planeFront) drawPlane(cx, cy, R);
            if (!dragging && !reduceMotion) rotLng += 0.12;
            if (!reduceMotion) planeA += 0.012;
            requestAnimationFrame(draw);
        }
        canvas.addEventListener('pointerdown', function (e) {
            dragging = true; lastX = e.clientX; canvas.classList.add('dragging');
            canvas.setPointerCapture(e.pointerId);
        });
        canvas.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            rotLng += (e.clientX - lastX) * 0.4; lastX = e.clientX;
        });
        canvas.addEventListener('pointerup', function () { dragging = false; canvas.classList.remove('dragging'); });
        window.addEventListener('resize', function () { size = 0; });
        requestAnimationFrame(draw);
    }

    /* ---------- Giving Back: hours ring + small stats ---------- */
    var community = document.getElementById('community');
    if (community) {
        var visuals = community.querySelector('.hobby-visuals');
        var hoursText = (community.querySelector('.hours-value') || {}).textContent || '120+';
        var cards = community.querySelectorAll('.initiative-card');
        var menteeMatch = (community.textContent.match(/(\d+\+?)\s+aspiring developers/) || [])[1];
        var ringWrap = document.createElement('div');
        ringWrap.className = 'giving-visual';
        var C = 2 * Math.PI * 88;
        ringWrap.innerHTML =
            '<div class="hours-ring">' +
                '<svg viewBox="0 0 200 200" aria-hidden="true">' +
                    '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5271ff"/><stop offset="1" stop-color="#b39ddb"/></linearGradient></defs>' +
                    '<circle cx="100" cy="100" r="88" class="ring-bg"/>' +
                    '<circle cx="100" cy="100" r="88" class="ring-fg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/>' +
                '</svg>' +
                '<div class="ring-center"><i class="fas fa-hands-helping" aria-hidden="true"></i><div class="ring-num"></div><div class="ring-label">volunteer hours a year</div></div>' +
            '</div>' +
            '<div class="giving-stats">' +
                (menteeMatch ? '<div class="giving-stat"><strong>' + menteeMatch + '</strong><span>mentees a year</span></div>' : '') +
                '<div class="giving-stat"><strong>' + cards.length + '</strong><span>initiatives</span></div>' +
            '</div>';
        ringWrap.querySelector('.ring-num').textContent = hoursText.trim();
        visuals.innerHTML = '';
        visuals.appendChild(ringWrap);
        var fg = ringWrap.querySelector('.ring-fg');
        function fillRing() { fg.style.strokeDashoffset = (C * 0.2).toFixed(1); }
        function resetRing() { fg.style.transition = 'none'; fg.style.strokeDashoffset = C.toFixed(1); void fg.getBoundingClientRect(); fg.style.transition = ''; }
        var tab = document.querySelector('.tab[data-tab="community"]');
        if (tab) tab.addEventListener('click', function () { resetRing(); setTimeout(fillRing, 150); });
        var gio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { if (en.isIntersecting && community.classList.contains('active')) fillRing(); });
        }, { threshold: 0.4 });
        gio.observe(ringWrap);
        // tint each initiative icon
        var tints = [['#e8ecff', '#5271ff'], ['#ffe6e6', '#ff6b6b'], ['#eee8ff', '#8466e8']];
        cards.forEach(function (c, i) {
            var ic = c.querySelector('.initiative-icon');
            if (ic) { ic.style.background = tints[i % 3][0]; ic.style.color = tints[i % 3][1]; }
        });
    }

    /* ---------- How I Spend My Time: batteries that charge up ---------- */
    var wheelBox = document.querySelector('.balance-wheel-container');
    var segs = Array.prototype.slice.call(document.querySelectorAll('.wheel-segment'));
    if (wheelBox && segs.length) {
        var legendItems = Array.prototype.slice.call(document.querySelectorAll('.legend-item'));
        var iconFor = { Coding: 'fa-laptop-code', Adventures: 'fa-compass', Cooking: 'fa-utensils', Learning: 'fa-book-open', Creating: 'fa-palette' };
        var data = segs.map(function (s, i) {
            var name = s.dataset.category;
            var full = legendItems[i] ? legendItems[i].querySelector('.legend-text').textContent.trim() : name;
            return { name: name, full: full, pct: parseFloat(s.style.getPropertyValue('--percentage')), color: palette[i % palette.length], icon: iconFor[name] || 'fa-star' };
        });
        var maxPct = Math.max.apply(null, data.map(function (d) { return d.pct; }));
        var box = document.createElement('div');
        box.className = 'battery-list';
        data.forEach(function (d, i) {
            var row = document.createElement('div');
            row.className = 'battery-row';
            row.style.setProperty('--c', d.color);
            row.style.setProperty('--fill', (d.pct / maxPct * 92).toFixed(1) + '%');
            row.style.setProperty('--delay', (i * 0.25) + 's');
            row.innerHTML =
                '<div class="battery-label"><span class="battery-icon"><i class="fas ' + d.icon + '" aria-hidden="true"></i></span><span class="battery-name"></span></div>' +
                '<div class="battery" aria-hidden="true"><div class="battery-fill"></div><i class="fas fa-bolt battery-bolt"></i></div>' +
                '<div class="battery-pct"><span class="num">0</span>%</div>';
            row.querySelector('.battery-name').textContent = d.full;
            row.setAttribute('aria-label', d.full + ': ' + d.pct + '%');
            row.setAttribute('role', 'img');
            box.appendChild(row);
        });
        wheelBox.appendChild(box);
        var rows = Array.prototype.slice.call(box.querySelectorAll('.battery-row'));
        var charged = false;
        var bio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting || charged) return;
                charged = true;
                box.classList.add('charging');
                rows.forEach(function (row, i) {
                    var num = row.querySelector('.num'), target = data[i].pct;
                    var start = null, delay = reduceMotion ? 0 : i * 250, dur = reduceMotion ? 1 : 1400;
                    setTimeout(function () {
                        row.classList.add('on');
                        (function step(t) {
                            if (start === null) start = t;
                            var k = Math.min(1, (t - start) / dur);
                            num.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
                            if (k < 1) requestAnimationFrame(step); else row.classList.add('done');
                        })(performance.now());
                    }, delay);
                });
            });
        }, { threshold: 0.35 });
        bio.observe(box);
    }

    /* ---------- I Also Love: honeycomb (tap for confetti, roulette "surprise me") ---------- */
    var wall = document.querySelector('.love-wall');
    var loveItems = Array.prototype.slice.call(document.querySelectorAll('.love-item'));
    function burst(el) {
        if (reduceMotion || !el.animate) return;
        var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (var i = 0; i < 18; i++) {
            var bit = document.createElement('span');
            bit.className = 'confetti-bit';
            bit.style.left = cx + 'px'; bit.style.top = cy + 'px';
            bit.style.background = confettiColors[i % confettiColors.length];
            if (i % 3 === 0) bit.style.borderRadius = '50%';
            document.body.appendChild(bit);
            var ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.4, dist = 50 + Math.random() * 60;
            bit.animate([
                { transform: 'translate(-50%, -50%) rotate(0deg)', opacity: 1 },
                { transform: 'translate(calc(-50% + ' + Math.cos(ang) * dist + 'px), calc(-50% + ' + (Math.sin(ang) * dist + 34) + 'px)) rotate(' + (Math.random() * 360) + 'deg)', opacity: 0 }
            ], { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }).onfinish = (function (n) { return function () { n.remove(); }; })(bit);
        }
    }
    loveItems.forEach(function (li) { li.addEventListener('click', function () { burst(li); }); });
    if (wall && loveItems.length) {
        var grid = wall.querySelector('.love-wall-grid');
        // soft tints of the battery colours, icon in the stronger shade
        var hexTints = [
            ['#e8ecff', '#5271ff'], ['#ffe6e6', '#ff6b6b'], ['#fff1dc', '#e8962a'],
            ['#dff6f0', '#21a88a'], ['#eee8ff', '#8466e8']
        ];
        loveItems.forEach(function (li, i) {
            var t = hexTints[i % hexTints.length];
            li.style.setProperty('--bg', t[0]);
            li.style.setProperty('--fg', t[1]);
        });
        var layout = '';
        function buildRows() {
            var n = loveItems.length;
            var pattern = window.innerWidth >= 700 ? (n === 12 ? [5, 4, 3] : [3, 4, 3]) : (n === 12 ? [2, 3, 2, 3, 2] : [2, 3, 2, 3]);
            var key = pattern.join('');
            if (key === layout) return;
            layout = key;
            grid.querySelectorAll('.hex-row').forEach(function (r) { r.remove(); });
            var idx = 0;
            while (idx < loveItems.length) {
                pattern.forEach(function (n) {
                    if (idx >= loveItems.length) return;
                    var row = document.createElement('div');
                    row.className = 'hex-row';
                    for (var k = 0; k < n && idx < loveItems.length; k++) row.appendChild(loveItems[idx++]);
                    grid.appendChild(row);
                });
            }
        }
        buildRows();
        window.addEventListener('resize', buildRows);

        var hint = document.createElement('span');
        hint.className = 'love-hint';
        hint.textContent = 'tap a hexagon, or let the dice decide';
        wall.insertBefore(hint, grid);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'surprise-btn';
        btn.innerHTML = '<i class="fas fa-dice" aria-hidden="true"></i> Surprise me';
        wall.appendChild(btn);
        var spinning = false;
        btn.addEventListener('click', function () {
            if (spinning) return;
            spinning = true;
            btn.classList.remove('rolling'); void btn.offsetWidth; btn.classList.add('rolling');
            loveItems.forEach(function (l) { l.classList.remove('picked', 'lit'); });
            var steps = reduceMotion ? 1 : 16, delay = 55, prev = -1, step = 0;
            (function tick() {
                var i; do { i = Math.floor(Math.random() * loveItems.length); } while (i === prev && loveItems.length > 1);
                if (prev >= 0) loveItems[prev].classList.remove('lit');
                prev = i;
                step++;
                if (step < steps) {
                    loveItems[i].classList.add('lit');
                    delay *= 1.17;
                    setTimeout(tick, delay);
                } else {
                    var pick = loveItems[i];
                    pick.classList.add('picked');
                    burst(pick);
                    setTimeout(function () { pick.classList.remove('picked'); spinning = false; }, 2200);
                }
            })();
        });
    }
});
