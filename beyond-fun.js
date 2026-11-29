// Life Beyond Code: playful interactions
// hero photo collage + ribbon, cooking steam, dotted globe, layered time jar, sticker sheet
document.addEventListener('DOMContentLoaded', function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(pointer: fine)').matches;
    var palette = ['#5271ff', '#ff6b6b', '#ffb547', '#2ec4a6', '#9b7bff'];

    /* ---------- Hero: polaroid collage of her own photos + ribbon ---------- */
    var hero = document.querySelector('.beyond-code-hero');
    if (hero) {
        var artImg = document.querySelector('#art .canvas img');
        var recipePhotos = Array.prototype.slice.call(document.querySelectorAll('#cooking .recipe-page')).map(function (p) {
            var bg = p.querySelector('.recipe-img').style.backgroundImage;
            return { src: bg.replace(/^url\(["']?/, '').replace(/["']?\)$/, ''), cap: p.querySelector('h4').textContent.trim() };
        });
        var photos = [];
        if (recipePhotos[0]) photos.push([recipePhotos[0], 7, 16, -9, 1.4, 170, 'rgba(255,180,168,0.8)', '']);
        if (artImg) photos.push([{ src: artImg.getAttribute('src'), cap: 'Art & Gifts' }, 80, 12, 7, 1.1, 190, 'rgba(155,123,255,0.6)', '']);
        if (recipePhotos[2]) photos.push([recipePhotos[2], 10, 58, 6, 0.9, 150, 'rgba(46,196,166,0.55)', 'hide-sm']);
        if (recipePhotos[1]) photos.push([recipePhotos[1], 79, 56, -6, 1.3, 160, 'rgba(255,214,120,0.75)', 'hide-sm']);
        var layer = document.createElement('div');
        layer.className = 'hero-photos';
        layer.setAttribute('aria-hidden', 'true');
        photos.forEach(function (d, i) {
            var el = document.createElement('div');
            el.className = 'hero-photo ' + d[7];
            el.style.left = d[1] + '%';
            el.style.top = d[2] + '%';
            el.style.setProperty('--rot', d[3] + 'deg');
            el.style.setProperty('--depth', d[4]);
            el.style.setProperty('--w', d[5] + 'px');
            el.style.setProperty('--tape', d[6]);
            el.style.setProperty('--in', (0.25 + i * 0.15) + 's');
            el.innerHTML = '<div class="ph" style="background-image:url(\'' + d[0].src + '\')"></div><div class="cap"></div>';
            el.querySelector('.cap').textContent = d[0].cap;
            layer.appendChild(el);
        });
        hero.appendChild(layer);
        // keep the right-hand photos inside the viewport on narrow screens
        function placePhotos() {
            layer.querySelectorAll('.hero-photo').forEach(function (el) {
                var left = parseFloat(el.style.left);
                if (left > 50) el.style.left = 'calc(' + left + '% - ' + (window.innerWidth < 769 ? 40 : 0) + 'px)';
            });
        }
        placePhotos();

        var words = ['Cooking', 'Art & Gifts', 'Giving Back', 'Travel'];
        document.querySelectorAll('.love-text').forEach(function (t) { words.push(t.textContent.trim()); });
        var ribbon = document.createElement('div');
        ribbon.className = 'hero-ribbon';
        ribbon.setAttribute('aria-hidden', 'true');
        var html = '';
        words.forEach(function (w, i) {
            var span = document.createElement('span');
            if (i % 4 === 3) { var em = document.createElement('em'); em.textContent = w; span.appendChild(em); }
            else span.textContent = w;
            span.insertAdjacentHTML('beforeend', '<i class="fas fa-star"></i>');
            html += span.outerHTML;
        });
        ribbon.innerHTML = '<div class="track">' + html + html + '</div>';
        hero.appendChild(ribbon);

        if (!reduceMotion && finePointer) {
            hero.addEventListener('mousemove', function (e) {
                var r = hero.getBoundingClientRect();
                layer.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5) * -22);
                layer.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5) * -22);
            });
            hero.addEventListener('mouseleave', function () {
                layer.style.setProperty('--px', 0);
                layer.style.setProperty('--py', 0);
            });
        }
    }

    /* ---------- Cooking: steam over the desserts ---------- */
    document.querySelectorAll('.recipe-page').forEach(function (page) {
        var s = document.createElement('span');
        s.className = 'steam';
        s.setAttribute('aria-hidden', 'true');
        s.innerHTML = '<i></i><i></i><i></i>';
        page.appendChild(s);
    });

    /* ---------- Travel: dotted globe (drag to spin, click a pin) ---------- */
    var globeContainer = document.querySelector('.globe-container');
    var markers = Array.prototype.slice.call(document.querySelectorAll('.location-marker'));
    if (globeContainer && markers.length) {
        var places = markers.map(function (m) {
            return {
                name: m.dataset.location,
                desc: m.dataset.description,
                lat: parseFloat(m.style.getPropertyValue('--lat')),
                lng: parseFloat(m.style.getPropertyValue('--lng'))
            };
        });
        var wrap = document.createElement('div');
        wrap.className = 'fun-globe-wrap';
        wrap.innerHTML = '<canvas class="fun-globe" role="img" aria-label="Spinning globe with pins on places"></canvas>' +
            '<div class="globe-hint">Drag to spin. Tap a pin or a place below.</div>' +
            '<div class="globe-caption" aria-live="polite"><strong></strong><span></span></div>' +
            '<div class="globe-chips"></div>';
        globeContainer.appendChild(wrap);
        var canvas = wrap.querySelector('canvas');
        var ctx = canvas.getContext('2d');
        var cap = wrap.querySelector('.globe-caption');
        var chipsBox = wrap.querySelector('.globe-chips');
        var D = Math.PI / 180;
        var rotLng = -40, tilt = 18, targetLng = null, selected = 0, dragging = false, lastX = 0, size = 0, dpr = 1;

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
        function select(i, spin) {
            selected = i;
            cap.querySelector('strong').textContent = places[i].name;
            cap.querySelector('span').textContent = places[i].desc;
            chipsBox.querySelectorAll('.globe-chip').forEach(function (c, j) { c.classList.toggle('active', j === i); });
            if (spin) targetLng = -places[i].lng;
        }
        places.forEach(function (p, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'globe-chip';
            b.textContent = p.name;
            b.addEventListener('click', function () { select(i, true); });
            chipsBox.appendChild(b);
        });
        var pinScreen = [];
        var t0 = performance.now();
        function draw(now) {
            if (!size) resize();
            if (!size) { requestAnimationFrame(draw); return; }
            var R = size * 0.42, cx = size / 2, cy = size / 2;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, size, size);
            var g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(1, '#e3e8ff');
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
            ctx.strokeStyle = 'rgba(82,113,255,0.18)'; ctx.lineWidth = 1; ctx.stroke();
            for (var i = 0; i < dots.length; i++) {
                var p = project(dots[i].lat, dots[i].lng);
                if (p.z <= 0) continue;
                ctx.fillStyle = 'rgba(82,113,255,' + (0.12 + p.z * 0.45).toFixed(3) + ')';
                ctx.beginPath(); ctx.arc(cx + p.x * R, cy - p.y * R, 0.8 + p.z * 1.1, 0, Math.PI * 2); ctx.fill();
            }
            pinScreen = [];
            var pulse = (Math.sin((now - t0) / 400) + 1) / 2;
            places.forEach(function (pl, i) {
                var p = project(pl.lat, pl.lng);
                if (p.z <= 0.05) return;
                var x = cx + p.x * R, y = cy - p.y * R;
                pinScreen.push({ i: i, x: x, y: y });
                var on = i === selected;
                ctx.beginPath(); ctx.arc(x, y, (on ? 9 : 6) + pulse * 5, 0, Math.PI * 2);
                ctx.fillStyle = on ? 'rgba(255,107,107,0.18)' : 'rgba(82,113,255,0.12)'; ctx.fill();
                ctx.beginPath(); ctx.arc(x, y, on ? 6 : 4.5, 0, Math.PI * 2);
                ctx.fillStyle = on ? '#ff6b6b' : '#5271ff'; ctx.fill();
                ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
                if (on) {
                    ctx.font = '600 12px Poppins, sans-serif';
                    var w = ctx.measureText(pl.name).width + 14;
                    var lx = Math.min(Math.max(x - w / 2, 4), size - w - 4), ly = y - 30;
                    ctx.fillStyle = 'rgba(44,62,80,0.88)';
                    ctx.beginPath();
                    if (ctx.roundRect) ctx.roundRect(lx, ly, w, 20, 10); else ctx.rect(lx, ly, w, 20);
                    ctx.fill();
                    ctx.fillStyle = '#fff'; ctx.fillText(pl.name, lx + 7, ly + 14);
                }
            });
            if (!dragging) {
                if (targetLng !== null) {
                    var diff = ((targetLng - rotLng + 540) % 360) - 180;
                    rotLng += diff * 0.08;
                    if (Math.abs(diff) < 0.2) targetLng = null;
                } else if (!reduceMotion) {
                    rotLng += 0.12;
                }
            }
            requestAnimationFrame(draw);
        }
        canvas.addEventListener('pointerdown', function (e) {
            dragging = true; lastX = e.clientX; canvas.classList.add('dragging');
            canvas.setPointerCapture(e.pointerId); targetLng = null;
            canvas._downX = e.clientX; canvas._downY = e.clientY;
        });
        canvas.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            rotLng += (e.clientX - lastX) * 0.4; lastX = e.clientX;
        });
        canvas.addEventListener('pointerup', function (e) {
            dragging = false; canvas.classList.remove('dragging');
            if (Math.abs(e.clientX - canvas._downX) < 5 && Math.abs(e.clientY - canvas._downY) < 5) {
                var r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, best = null, bd = 400;
                pinScreen.forEach(function (p) { var d = (p.x - mx) * (p.x - mx) + (p.y - my) * (p.y - my); if (d < bd) { bd = d; best = p; } });
                if (best) select(best.i, false);
            }
        });
        window.addEventListener('resize', function () { size = 0; });
        select(0, false);
        requestAnimationFrame(draw);
    }

    /* ---------- How I Spend My Time: a jar that fills in layers ---------- */
    var wheelBox = document.querySelector('.balance-wheel-container');
    var segs = Array.prototype.slice.call(document.querySelectorAll('.wheel-segment'));
    if (wheelBox && segs.length) {
        var legendItems = Array.prototype.slice.call(document.querySelectorAll('.legend-item'));
        var data = segs.map(function (s, i) {
            return { name: s.dataset.category, pct: parseFloat(s.style.getPropertyValue('--percentage')), color: palette[i % palette.length] };
        });
        legendItems.forEach(function (li, i) { var c = li.querySelector('.legend-color'); if (c && data[i]) c.style.background = data[i].color; });
        var jarWrap = document.createElement('div');
        jarWrap.className = 'time-jar-wrap';
        var layersHtml = '';
        data.forEach(function (d, i) {
            layersHtml += '<div class="jar-layer" data-i="' + i + '" style="--c:' + d.color + '"><span class="jl">' + d.pct + '%<small></small></span></div>';
        });
        var bubbles = '';
        for (var b = 0; b < 7; b++) {
            var sz = 6 + (b * 5) % 12;
            bubbles += '<span class="bubble" style="left:' + (14 + b * 11) + '%;width:' + sz + 'px;height:' + sz + 'px;--d:' + (4 + b % 3) + 's;--dl:' + (-b * 0.9) + 's;--sx:' + (b % 2 ? 10 : -8) + 'px"></span>';
        }
        jarWrap.innerHTML = '<div class="jar-lid"></div><div class="jar-neck"></div>' +
            '<div class="time-jar" role="img" aria-label="Jar of how I spend my time"><div class="jar-fill">' + layersHtml + '</div>' + bubbles + '</div>' +
            '<div class="jar-caption">one jar, one balanced week</div>';
        wheelBox.appendChild(jarWrap);
        var jar = jarWrap.querySelector('.time-jar');
        var layers = Array.prototype.slice.call(jarWrap.querySelectorAll('.jar-layer'));
        layers.forEach(function (l, i) { l.querySelector('small').textContent = data[i].name; });
        function focus(i) {
            jar.classList.toggle('dim', i !== null);
            layers.forEach(function (l, j) { l.classList.toggle('on', j === i); });
            legendItems.forEach(function (l, j) { l.classList.toggle('on', j === i); });
        }
        layers.forEach(function (l, i) {
            l.addEventListener('mouseenter', function () { focus(i); });
            l.addEventListener('mouseleave', function () { focus(null); });
            l.addEventListener('click', function () { focus(l.classList.contains('on') ? null : i); });
        });
        legendItems.forEach(function (l, i) {
            l.addEventListener('mouseenter', function () { focus(i); });
            l.addEventListener('mouseleave', function () { focus(null); });
            l.addEventListener('click', function () { focus(l.classList.contains('on') ? null : i); });
        });
        var poured = false;
        var jio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting && !poured) {
                    poured = true;
                    layers.forEach(function (l, i) {
                        setTimeout(function () { l.style.height = data[i].pct + '%'; l.classList.add('filled'); }, reduceMotion ? 0 : 200 + i * 450);
                    });
                }
            });
        }, { threshold: 0.35 });
        jio.observe(jar);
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
            bit.style.background = palette[i % palette.length];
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
        var layout = '';
        // lock each sticker's colours to the item (nth-child would change once grouped into rows)
        loveItems.forEach(function (li) {
            var cs = getComputedStyle(li);
            li.style.setProperty('--bg', cs.getPropertyValue('--bg').trim());
            li.style.setProperty('--fg', cs.getPropertyValue('--fg').trim());
        });
        function buildRows() {
            var pattern = window.innerWidth >= 700 ? [3, 4, 3] : [2, 3, 2, 3];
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
