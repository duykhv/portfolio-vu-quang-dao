(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const ANH = (n, s, r = 1) => `<img src="assets/img/${n}.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2 * r}px 0 0 ${-s / 2}px">`, MQ = ['#b8382f', '#c9a24f', '#6f9c97', '#d9bf8f'], CH = s => `<b style="display:block;width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;background:${MQ[Math.random() * 4 | 0]}"></b>`, GIAY = s => `<b style="display:block;width:${s}px;height:${s * .7}px;margin:${-s * .35}px ${-s / 2}px;background:#f3ead6;box-shadow:0 1px 4px #0004"></b>`, SOI = (l, d = 3) => `<b style="display:block;width:${l}px;height:${d}px;margin-top:${-d / 2}px;border-radius:9px;background:#b8382f"></b>`;
/* chuột kéo theo một đoạn chỉ đỏ */
let cx = 0, cy = 0; const vet = (x, y) => { const d = Math.hypot(x - cx, y - cy), g = Math.atan2(y - cy, x - cx) * 57.3; if (d < 160) ban(`<div style="transform-origin:0 0;rotate:${g}deg;width:0">${SOI(d, 2)}</div>`, cx, cy, [{ transform: 'translate(0,0)', opacity: .8 }, { transform: 'translateY(10px)', opacity: 0 }], 900, 'ease-in'); cx = x; cy = y; };
/* mảnh giấy ghi chú và đầu ghim tung nhẹ */
const toe = (x, y, n = 14, k = 1) => { for (let i = 0; i < n; i++) { const g = i / n * 6.28 + ng(-.2, .2), r = ng(50, 130) * k; ban(i % 3 ? CH(ng(5, 9) * k) : GIAY(ng(14, 24) * k), x, y, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r - 26 * k}px) rotate(${ng(-60, 60)}deg)`, opacity: 1, offset: .4, easing: 'ease-in' }, { transform: `translate(${Math.cos(g) * r * 1.2}px,${Math.sin(g) * r + 100 * k}px) rotate(${ng(-160, 160)}deg)`, opacity: 0 }], ng(950, 1500), 'cubic-bezier(.2,.7,.5,1)'); } };
const VONG = s => `<b style="display:block;width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;border:3px solid #c9a24f"></b>`;
const no = (x, y) => { ban(VONG(100), x, y, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: .8, offset: .6 }, { transform: 'scale(1.2)', opacity: 0 }], 650); toe(x, y, 8, .7); };
$$('.tranh').forEach(t => nghieng(t, $('.mon', t), 4));
const giua = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };

/* kính lúp đi theo sợi chỉ, soi lần lượt sáu hồ sơ; bấm vào thì sợi chỉ nối lại từ đầu */
{
  const c = $('.tham-tu'), d = $('.day-do path'), T = $$('.the'), thu = [0, 1, 2, 5, 4, 3]; let k = 0, giu = 0;
  const toi = i => { const t = T[i]; c.style.setProperty('--x', (parseFloat(t.style.left) + 9).toFixed(1)); c.style.setProperty('--y', (parseFloat(t.style.top) * 11.5 / 12 + 8.5).toFixed(1)); T.forEach(x => x.classList.toggle('soi', x === t)); };
  T.forEach((t, i) => { t.addEventListener('pointerenter', () => { giu = 1; k = thu.indexOf(i); toi(i); }); t.addEventListener('pointerleave', () => { giu = 0; }); });
  c.addEventListener('click', () => { const [x, y] = giua(c); toe(x, y, 10); d.style.animation = 'none'; d.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 2200, easing: 'ease-in-out' }); thu.forEach((i, j) => T[i].animate([{ translate: '0 0' }, { translate: '0 -5%' }, { translate: '0 0' }], { duration: 500, delay: j * 330, easing: 'ease-out' })); });
  toi(0); setInterval(() => { if (!giu && $('#dau').classList.contains('song') && !document.hidden) toi(thu[k = (k + 1) % 6]); }, 2600);
}
$$('.st-hinh').forEach(b => b.addEventListener('click', () => { b.animate([{ transform: 'none' }, { transform: 'translateY(-12px) scale(1.05)' }, { transform: 'none' }], { duration: 600, easing: 'ease-in-out' }); const [x, y] = giua(b); toe(x, y, 14); }));

/* phòng tối: đèn pin soi manh mối */
{
  const S = $('#tim'), p = $('.pt'), M = $$('.mm'), tin = $('.tc-tin'); let cam = 0, dem = 0, x = 30, y = 50, tx = 30, ty = 50;
  const dat = () => { p.style.setProperty('--x', x.toFixed(2) + '%'); p.style.setProperty('--y', y.toFixed(2) + '%'); };
  const theo = e => { const r = p.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100; cam = performance.now(); };
  p.addEventListener('pointermove', theo); p.addEventListener('pointerdown', theo);
  const nhip = t => { requestAnimationFrame(nhip); if (!S.classList.contains('song') || p.classList.contains('sang')) return; if (t - cam > 2600) { tx = 50 + 40 * Math.sin(t / 1500); ty = 52 + 34 * Math.sin(t / 940 + 1); } const dx = (tx - x) * .16, dy = (ty - y) * .16; if (Math.abs(dx) + Math.abs(dy) < .01) return; x += dx; y += dy; dat(); }; requestAnimationFrame(nhip);
  M.forEach(m => { m.addEventListener('focus', () => { tx = parseFloat(m.style.left); ty = parseFloat(m.style.top); cam = performance.now() + 4000; }); m.addEventListener('click', () => { if (m.classList.contains('thay')) return; m.classList.add('thay'); $(`.mm-ds [data-d="${m.dataset.m}"]`).classList.add('co'); const [a, b] = giua(m); toe(a, b, 12); if (++dem < 6) tin.textContent = `Đã tìm được ${dem} trên 6.`; else { tin.textContent = 'Đủ sáu manh mối. Hồ sơ khép lại.'; setTimeout(() => { p.classList.add('sang'); const [c, d] = giua(p); toe(c, d, 24, 1.7); }, 500); } }); });
  $('#ptMoi').addEventListener('click', () => { dem = 0; p.classList.remove('sang'); M.forEach(m => m.classList.remove('thay')); $$('.mm-ds li').forEach(l => l.classList.remove('co')); tin.textContent = 'Đã tìm được 0 trên 6.'; }); dat();
}
const CA_TU = false, LINH_VAT = '<img src="assets/img/lv.webp" alt="">';
/* phần nào hiện lần đầu thì sợi chỉ đỏ căng ngang qua các ghim, hoặc vệt đèn pin quét qua */
let lanG = 0; const GIO = () => { const w = innerWidth, H = innerHeight, k = lanG++, d = k % 4 < 2 ? 1 : -1;
  if (k % 2) { const s = kep(w * .3, 220, 620); ban(`<b style="display:block;width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;background:radial-gradient(circle,#ffdf9a99 0 30%,#ffdf9a40 58%,#ffdf9a00 70%)"></b>`, d > 0 ? -s : w + s, H * .5, [{ transform: 'translate(0,0)' }, { transform: `translate(${d * (w * .35 + s)}px,${-H * .22}px)`, offset: .35 }, { transform: `translate(${d * (w * .7 + s)}px,${H * .2}px)`, offset: .68 }, { transform: `translate(${d * (w + 2 * s)}px,${-H * .1}px)` }], 2300, 'ease-in-out'); return; }
  const n = 6, P = Array.from({ length: n + 1 }, (_, i) => [d > 0 ? w * i / n : w - w * i / n, H * (i % 2 ? ng(.2, .4) : ng(.6, .84))]);
  P.forEach(([x, y], i) => { const t = i * 170; if (i < n && i) setTimeout(() => ban(ANH('ghim', 34), x, y, [{ transform: 'translateY(-60px) scale(1.4)', opacity: 0 }, { transform: 'translate(0,0)', opacity: 1, offset: .15 }, { transform: 'translate(0,0)', opacity: 1, offset: .75 }, { transform: 'translate(0,0)', opacity: 0 }], 1700), t); if (i < n) { const [a, b] = P[i + 1], l = Math.hypot(a - x, b - y), g = Math.atan2(b - y, a - x) * 57.3; setTimeout(() => ban(`<div style="width:0;transform-origin:0 0;rotate:${g}deg"><div style="width:${l}px;transform-origin:0 0;animation:cang .22s linear both">${SOI(l)}</div></div>`, x, y, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(0,0)', opacity: 1, offset: .75 }, { transform: 'translateY(16px)', opacity: 0 }], 1600, 'linear'), t); } }); };
{
  const san = $('#ket'), troi = $('.troi-dem'), G = []; let h = 0;
  /* mỗi lần chạm là một ghim mới, nối với ghim trước bằng chỉ đỏ */
  const cham = (x, y) => { const p = document.createElement('i'), truoc = G[G.length - 1]; p.className = 'g-troi'; p.style.cssText = `left:${x}px;top:${y}px`; p.innerHTML = ANH('ghim', 34); let s; if (truoc) { const l = Math.hypot(x - truoc.x, y - truoc.y); s = document.createElement('i'); s.className = 's-troi'; s.style.cssText = `left:${truoc.x}px;top:${truoc.y}px;width:${l}px;rotate:${Math.atan2(y - truoc.y, x - truoc.x)}rad`; troi.append(s); s.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out', fill: 'both' }); } troi.append(p); p.animate([{ transform: 'translateY(-70px) scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: truoc ? 360 : 0, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'both' }).onfinish = () => { if (++h % 2) phaoHoa(troi, x, y, ['#c9a24f', '#eadcb8', '#b8382f', '#ffffff'], 'tron', kep(innerWidth * .06, 50, 140)); }; G.push({ x, y, p, s }); if (G.length > 7) { const c = G.shift(); [c.p, c.s, G[0].s].forEach(e => e && (e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'both' }).onfinish = () => e.remove())); G[0].s = null; } };
  san.addEventListener('click', e => { if (e.target.closest('a')) return; const r = san.getBoundingClientRect(); cham(e.clientX, kep(e.clientY - r.top, r.height * .08, r.height * .6)); });
  addEventListener('resize', () => { G.splice(0).forEach(g => { g.p.remove(); g.s && g.s.remove(); }); });
  let ben = 0; const hoi = () => { if (san.classList.contains('song') && !document.hidden && !$('dialog[open]') && san.getBoundingClientRect().top < innerHeight * .5) { const v = [[.07, .5], [.16, .2], [.3, .44], [.5, .45], [.7, .43], [.84, .18], [.93, .48], [.76, .1], [.5, .1], [.24, .1]][ben++ % 10]; cham((v[0] + ng(-.02, .02)) * innerWidth, (v[1] + ng(-.02, .02)) * san.offsetHeight); } setTimeout(hoi, ng(1500, 2300)); }; hoi();
}
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('h1'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
