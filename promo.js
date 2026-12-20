/* =========================================================
   Smiley Coffee — โปรโมชั่นที่ใช้ร่วมกันทุกหน้า
   1) แถบโปรวิ่งด้านบนทุกหน้า
   2) ป๊อปอัปโปรของวันนี้ (เฉพาะหน้าแรก วันละครั้ง)
   3) คำนวณส่วนลดในตะกร้า: SmileyPromo.calc(cart)
   ข้อมูลโปรอยู่ใน promo-data.js (ต้องโหลดก่อนไฟล์นี้)
   ========================================================= */
(function () {
  const DAILY = window.DAILY || null, PROMOS = window.PROMOS || [];
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const DAYN = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const thNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
  const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const thDate = s => { const d = day(s); return `${d.getDate()} ${TH_M[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`; };
  const inRange = (now, a, b) => { const e = day(b); e.setHours(23, 59, 59); return now >= day(a) && now <= e; };
  const todayKey = () => { const d = thNow(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

  // ---------- โปรที่ใช้ได้ตอนนี้ ----------
  function active(now = thNow()) {
    const out = [];
    if (DAILY && DAILY.items && inRange(now, DAILY.start, DAILY.end)) {
      DAILY.items.filter(i => i.days.includes(now.getDay())).forEach(i => out.push({ ...i, daily: true, where: 'shop' }));
    }
    PROMOS.filter(p => inRange(now, p.start, p.end)).forEach(p => out.push({ ...p, daily: false }));
    return out;
  }
  const upcoming = (now = thNow()) => PROMOS.filter(p => day(p.start) > now).sort((a, b) => day(a.start) - day(b.start));
  const todayDaily = (now = thNow()) => active(now).find(p => p.daily) || null;

  // ---------- คำนวณส่วนลด (ราคาหน้าร้าน) ----------
  const norm = t => (t || '').replace(/\s+/g, '').trim();
  const catOf = name => {
    const a = (window.MENU_ALIAS || {})[(name || '').trim()] || name;
    const m = (window.MENU || []).find(x => norm(x.name) === norm(a));
    return m ? m.cat : '';
  };
  const TOPS = () => window.TOPPINGS || [];

  function calc(cart) {
    // แตกเป็นรายแก้ว
    const cups = [];
    (cart || []).forEach(l => {
      if (l.shop === null || l.shop === undefined) return;
      const tops = (l.tops || []).map(id => TOPS().find(t => t.id === id)).filter(Boolean);
      for (let k = 0; k < l.qty; k++) cups.push({ name: l.name, v: l.v, cat: catOf(l.name), base: l.shop, tops });
    });
    const sub = cups.reduce((s, c) => s + c.base + c.tops.reduce((a, t) => a + t.shop, 0), 0);
    const res = { sub, off: 0, best: null, hints: [] };
    if (!cups.length) return res;

    const tries = [];
    active().filter(p => p.rule && (p.where === 'shop' || p.where === 'both')).forEach(p => {
      const r = p.rule, name = p.daily ? `โปรวัน${DAYN[thNow().getDay()]}: ${p.title}` : p.title;
      const ok = c => (!r.cats || r.cats.includes(c.cat)) && (!r.v || c.v === r.v);
      let off = 0, hint = '', gain = 0;   // gain = ส่วนลดที่จะได้ถ้าทำตามคำแนะนำ
      if (r.type === 'pair') {
        const q = cups.filter(ok).map(c => c.base).sort((a, b) => b - a);
        for (let i = 0; i + 1 < q.length; i += 2) off += Math.max(0, q[i] + q[i + 1] - r.price);
        if (q.length % 2 === 1) { hint = `เพิ่มอีก 1 แก้ว (ชา-กาแฟ-นมเย็น) ได้ราคา 2 แก้ว ${r.price}.-`; gain = off + Math.max(0, q[q.length - 1] + 25 - r.price); }
      } else if (r.type === 'freeTop') {
        cups.forEach(c => { const f = c.tops.filter(t => t.shop <= r.max).map(t => t.shop); if (f.length) off += Math.max(...f); });
        const noTop = cups.filter(c => !c.tops.some(t => t.shop <= r.max)).length;
        if (noTop) { hint = `วันนี้ท็อปปิ้งฟรี 1 อย่างทุกแก้ว! ยังเพิ่มได้อีก ${noTop} แก้ว`; gain = off + noTop * r.max; }
      } else if (r.type === 'nth') {
        const q = cups.filter(ok).map(c => c.base).sort((a, b) => b - a);
        for (let i = r.n - 1; i < q.length; i += r.n) off += Math.min(r.off, q[i]);
        if (q.length % r.n === r.n - 1) { hint = `เพิ่มเมนู${r.v === 'f' ? 'ปั่น' : ''}อีก 1 แก้ว ลดทันที ${r.off}.-`; gain = off + r.off; }
      } else if (r.type === 'buyGet') {
        const q = cups.filter(c => ok(c) && c.base <= r.price).map(c => c.base).sort((a, b) => a - b);
        const free = Math.min(Math.floor(cups.length / (r.buy + 1)), q.length);
        for (let i = 0; i < free; i++) off += q[i];
        if (cups.length % (r.buy + 1) === r.buy) { hint = `ครบ ${r.buy} แก้วแล้ว! เพิ่มเครื่องดื่มเย็น ${r.price}.- อีก 1 แก้ว ฟรี`; gain = off + r.price; }
      } else if (r.type === 'minTotal') {
        if (sub >= r.min) off = r.off;
        else if (r.min - sub <= 40) { hint = `ซื้อเพิ่มอีก ${r.min - sub}.- รับส่วนลด ${r.off}.-`; gain = r.off; }
      }
      off = Math.min(off, sub);
      tries.push({ title: name, off, hint, gain, emoji: p.emoji || '🎁' });
    });
    tries.sort((a, b) => b.off - a.off);
    if (tries.length && tries[0].off > 0) { res.best = tries[0]; res.off = tries[0].off; }
    // คำแนะนำ: เฉพาะที่ทำแล้วได้ส่วนลดมากกว่าตอนนี้ (ใช้ได้ 1 โปร)
    res.hints = tries.filter(t => t.hint && t.gain > res.off).sort((a, b) => b.gain - a.gain).map(t => `${t.emoji} ${t.hint}`).slice(0, 2);
    return res;
  }

  window.SmileyPromo = { active, upcoming, todayDaily, calc, thDate };

  // ---------- สไตล์ ----------
  const css = `
  .spt { position: relative; z-index: 101; background: linear-gradient(90deg, #e94b7a, #f39c12, #e94b7a); background-size: 200% 100%; animation: sptBg 8s linear infinite; color: #fff; font-family: 'Kanit', sans-serif; font-size: .88rem; height: 34px; overflow: hidden; display: flex; align-items: center; }
  @keyframes sptBg { to { background-position: -200% 0; } }
  .spt-track { display: flex; white-space: nowrap; animation: sptRun var(--dur, 30s) linear infinite; will-change: transform; }
  .spt:hover .spt-track { animation-play-state: paused; }
  .spt-track a { color: #fff; text-decoration: none; padding: 0 28px; font-weight: 500; }
  .spt-track a b { background: #fff; color: #c2185b; border-radius: 999px; padding: 1px 9px; margin-right: 6px; font-size: .78rem; }
  .spt-track a::after { content: "✦"; margin-left: 56px; opacity: .7; }
  @keyframes sptRun { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .spt-x { position: absolute; right: 0; top: 0; bottom: 0; width: 34px; border: 0; background: linear-gradient(90deg, transparent, rgba(0,0,0,.25) 40%); color: #fff; font-size: 1rem; cursor: pointer; }
  .spp { position: fixed; inset: 0; z-index: 400; display: grid; place-items: center; padding: 18px; background: rgba(30,14,10,.6); backdrop-filter: blur(4px); animation: sppFade .3s both; font-family: 'Kanit', sans-serif; }
  .spp[hidden] { display: none; }
  @keyframes sppFade { from { opacity: 0; } }
  .spp-box { position: relative; width: min(400px, 100%); max-height: 92vh; overflow: auto; background: #fff; border-radius: 26px; box-shadow: 0 30px 70px rgba(0,0,0,.4); animation: sppPop .55s cubic-bezier(.2,1.4,.4,1) both; text-align: center; }
  @keyframes sppPop { from { opacity: 0; transform: scale(.6) translateY(40px) rotate(-4deg); } }
  .spp-img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 26px 26px 0 0; }
  .spp-head { padding: 34px 20px 10px; color: #fff; border-radius: 26px 26px 0 0; font-size: 4rem; line-height: 1; }
  .spp-body { padding: 16px 22px 22px; }
  .spp-kick { display: inline-block; background: #fde3ec; color: #c2185b; font-weight: 600; font-size: .8rem; padding: 2px 12px; border-radius: 999px; }
  .spp-body h3 { margin: 8px 0 4px; color: #3b1f17; font-size: 1.3rem; line-height: 1.3; }
  .spp-body p { margin: 0; color: #6d5650; font-size: .9rem; }
  .spp-more { margin-top: 10px; font-size: .85rem; color: #6d5650; background: #fff7f0; border-radius: 14px; padding: 8px 12px; }
  .spp-act { display: flex; gap: 8px; justify-content: center; margin-top: 14px; flex-wrap: wrap; }
  .spp-act a { text-decoration: none; font-weight: 600; font-size: .92rem; padding: 10px 18px; border-radius: 999px; }
  .spp-act .a1 { background: #e94b7a; color: #fff; }
  .spp-act .a2 { background: #fff; color: #3b1f17; border: 2px solid #f1d6cc; }
  .spp-x { position: absolute; top: 10px; right: 10px; z-index: 2; width: 38px; height: 38px; border-radius: 50%; border: 0; background: rgba(255,255,255,.95); color: #3b1f17; font-size: 1.1rem; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,.2); }
  .spp-skip { display: block; margin: 12px auto 0; background: none; border: 0; color: #a08a83; font: inherit; font-size: .8rem; cursor: pointer; text-decoration: underline; }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- 1) แถบโปรวิ่ง ----------
  function ticker() {
    try { if (sessionStorage.getItem('smiley-ticker-off')) return; } catch (e) {}
    const now = thNow(), items = [];
    const d = todayDaily(now);
    if (d) items.push(`<b>🔥 วันนี้</b>${esc(d.emoji)} ${esc(d.title)}`);
    active(now).filter(p => !p.daily).forEach(p => items.push(`<b>${p.where === 'app' ? 'LINE MAN' : 'โปร'}</b>${esc(p.emoji || '🎁')} ${esc(p.title)} · ถึง ${thDate(p.end)}`));
    upcoming(now).slice(0, 2).forEach(p => items.push(`<b>เร็ว ๆ นี้</b>${esc(p.emoji || '🎁')} ${esc(p.title)} · เริ่ม ${thDate(p.start)}`));
    if (!d && DAILY && DAILY.items && day(DAILY.start) > now) items.unshift(`<b>เร็ว ๆ นี้</b>🗓️ โปรประจำวัน เริ่ม ${thDate(DAILY.start)}`);
    if (!items.length) return;
    const bar = document.createElement('div');
    bar.className = 'spt'; bar.setAttribute('role', 'marquee'); bar.setAttribute('aria-label', 'โปรโมชั่น');
    const one = items.map(t => `<a href="promotion.html">${t}</a>`).join('');
    bar.innerHTML = `<div class="spt-track">${one}${one}</div><button class="spt-x" type="button" aria-label="ปิดแถบโปร">✕</button>`;
    bar.querySelector('.spt-track').style.setProperty('--dur', Math.max(18, items.length * 9) + 's');
    bar.querySelector('.spt-x').onclick = () => { bar.remove(); try { sessionStorage.setItem('smiley-ticker-off', '1'); } catch (e) {} };
    const header = document.querySelector('header');
    if (header && header.parentNode) header.parentNode.insertBefore(bar, header); else document.body.prepend(bar);
  }

  // ---------- 2) ป๊อปอัปหน้าแรก (วันละครั้ง) ----------
  function popup() {
    const home = /(^|\/)(index\.html)?$/.test(location.pathname);
    if (!home) return;
    const KEY = 'smiley-popup-day';
    try { if (localStorage.getItem(KEY) === todayKey()) return; } catch (e) {}
    const now = thNow(), d = todayDaily(now);
    const others = active(now).filter(p => !p.daily && p.where !== 'app');
    const main = d || others[0] || null;
    const soon = !main ? (upcoming(now)[0] || null) : null;
    const show = main || soon;
    if (!show) return;
    const img = show.poster || show.img || '';
    const color = show.color || '#e94b7a';
    const kick = d ? `🔥 โปรวัน${DAYN[now.getDay()]}นี้` : main ? '🎁 โปรตอนนี้' : `🔜 เริ่ม ${thDate(show.start)}`;
    const extra = (d ? others : others.slice(1)).slice(0, 2).map(p => `${esc(p.emoji || '🎁')} ${esc(p.title)}`).join('<br>');
    const box = document.createElement('div');
    box.className = 'spp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'โปรโมชั่นวันนี้');
    box.innerHTML = `<div class="spp-box">
        <button class="spp-x" type="button" aria-label="ปิด">✕</button>
        <div class="spp-head" style="background:linear-gradient(135deg, ${esc(color)}, ${esc(color)}bb)">${esc(show.emoji || '🎉')}</div>
        <div class="spp-body">
          <span class="spp-kick">${kick}</span>
          <h3>${esc(show.title)}</h3>
          <p>${esc(show.detail || '')}</p>
          ${extra ? `<div class="spp-more">และยังมีอีก<br>${extra}</div>` : ''}
          <div class="spp-act"><a class="a1" href="menu.html">🛒 สั่งเลย</a><a class="a2" href="promotion.html">ดูโปรทั้งหมด</a></div>
          <button class="spp-skip" type="button">วันนี้ไม่ต้องแสดงอีก</button>
        </div></div>`;
    if (img) {
      const im = new Image();
      im.className = 'spp-img'; im.alt = show.title;
      im.onload = () => box.querySelector('.spp-head').replaceWith(im);
      im.src = img;
    }
    const close = () => { box.remove(); document.removeEventListener('keydown', onKey); try { localStorage.setItem(KEY, todayKey()); } catch (e) {} };
    const onKey = e => { if (e.key === 'Escape') close(); };
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('.spp-x, .spp-skip')) close(); });
    box.querySelectorAll('.spp-act a').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem(KEY, todayKey()); } catch (e) {} }));
    document.addEventListener('keydown', onKey);
    setTimeout(() => document.body.appendChild(box), 1200);   // ให้หน้าเว็บโหลดก่อนแล้วค่อยเด้ง
  }

  // ---------- ปิดดรอปดาวน์ "สำหรับผู้ดูแลระบบ" เมื่อกดที่อื่น หรือกด Esc ----------
  const closeAdmin = except => document.querySelectorAll('.nav-admin.open').forEach(n => {
    if (n === except) return; n.classList.remove('open'); const b = n.querySelector('button'); if (b) { b.setAttribute('aria-expanded', 'false'); b.blur(); }
  });
  document.addEventListener('click', e => closeAdmin(e.target.closest && e.target.closest('.nav-admin')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAdmin(null); });
  // ไม่ได้เข้าระบบ = ปุ่มกลับเป็นปกติเอง
  //  - เอาเมาส์ออกจากเมนู (คอม) → ปิดภายใน 0.4 วินาที
  //  - เปิดค้างไว้เฉย ๆ 6 วินาที → ปิดเอง
  //  - กดเข้า Admin / POS แล้วกด "ย้อนกลับ" มาหน้านี้ → ปิดไว้แล้ว
  document.querySelectorAll('.nav-admin').forEach(n => {
    let t = 0;
    const later = ms => { clearTimeout(t); t = setTimeout(() => { if (n.classList.contains('open')) closeAdmin(null); n.querySelector('button')?.blur(); }, ms); };
    n.addEventListener('click', () => later(6000));
    n.addEventListener('mouseenter', () => clearTimeout(t));
    n.addEventListener('mouseleave', () => { if (matchMedia('(hover: hover) and (min-width: 901px)').matches) later(400); });
    n.querySelectorAll('.nav-admin-sub a').forEach(a => a.addEventListener('click', () => closeAdmin(null)));
  });
  // กดเมนูไหนก็ได้ในแถบเมนู → ปิดดรอปดาวน์ และพับเมนูมือถือ (☰) ให้ด้วย
  document.querySelectorAll('header .menu a').forEach(a => a.addEventListener('click', () => {
    closeAdmin(null);
    a.blur();                                   // ไม่ให้ปุ่มที่กดค้างสถานะไว้
    document.querySelector('header .menu')?.classList.remove('open');
  }));
  addEventListener('hashchange', () => closeAdmin(null));
  addEventListener('pageshow', () => { closeAdmin(null); document.activeElement?.closest?.('.nav-admin') && document.activeElement.blur(); });

  const go = () => { ticker(); popup(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
