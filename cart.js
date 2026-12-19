/* =========================================================
   Smiley Coffee — ตะกร้าสินค้า (ใช้ร่วมกันทุกหน้า)
   - ปุ่ม "ใส่ตะกร้า" จะถูกเพิ่มให้การ์ดเมนูทุกใบอัตโนมัติ
   - ของในตะกร้าเก็บไว้ในเบราว์เซอร์ของลูกค้า ข้ามหน้าได้
   - ข้อมูลราคา / ความหวาน / ท็อปปิ้ง อยู่ในไฟล์ menu-data.js
   ========================================================= */
(function () {
  const KEY = 'smiley-cart-v1';
  const SHOP = window.SHOP || {};
  const SWEET = window.SWEET || ['ไม่หวาน (0%)', 'หวานน้อยมาก (25%)', 'หวานน้อย (50%)', 'หวานปกติ (100%)', 'เพิ่มหวาน'];
  const TOPS = window.TOPPINGS || [];
  const ALIAS = window.MENU_ALIAS || {};
  const VNAME = { c: 'เย็น', f: 'ปั่น' };

  const norm = t => (t || '').replace(/\s+/g, '').trim();
  const num = t => { const m = String(t || '').match(/(\d+)/); return m ? +m[1] : null; };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const findMenu = name => {
    if (!window.MENU) return null;
    const n = norm(ALIAS[(name || '').trim()] || name);
    return window.MENU.find(m => norm(m.name) === n) || null;
  };

  // ---------- เก็บ / อ่านตะกร้า ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const save = c => {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    updateFab(true);
    document.dispatchEvent(new CustomEvent('cart:change'));
  };
  const topsOf = ids => ids.map(id => TOPS.find(t => t.id === id)).filter(Boolean);
  const lineUnit = (l, kind) => {
    const base = kind === 'app' ? l.app : l.shop;
    if (base === null || base === undefined) return null;
    return base + topsOf(l.tops).reduce((s, t) => s + (kind === 'app' ? (t.app ?? t.shop) : t.shop), 0);
  };

  // ---------- อ่านข้อมูลเมนูจากการ์ด ----------
  function itemFromCard(card) {
    const name = (card.querySelector('h3')?.textContent || '').trim();
    const m = findMenu(name);
    const imgEl = card.querySelector('img');
    const it = {
      name,
      emoji: card.querySelector('[data-emoji]')?.dataset.emoji || m?.emoji || '🥤',
      img: m?.img || imgEl?.getAttribute('src') || '',
      imgF: m?.imgF || card.dataset.imgFrappe || '',
      shop: { c: null, f: null },
      app: m ? { ...m.app } : { c: null, f: null },
      start: 'c'
    };
    if (card.matches('.mp-card')) {                       // หน้า menu.html
      if (m) it.shop = { ...m.shop };
      const on = card.querySelector('.mp-var.on');
      if (on && on.classList.contains('f')) it.start = 'f';
    } else if (card.matches('.menu-item')) {              // เมนูยอดนิยม (index)
      it.img = imgEl?.getAttribute('src') || it.img;
      it.shop.c = num(card.querySelector('.pp.cold')?.lastChild?.textContent);
      it.shop.f = num(card.querySelector('.pp.frappe')?.lastChild?.textContent);
    } else {                                              // เมนูทั้งหมด (index)
      it.img = imgEl?.getAttribute('src') || it.img;
      const bc = card.querySelector('button.v-btn.cold'), bf = card.querySelector('button.v-btn.frappe');
      if (bc || bf) { it.shop.c = bc ? num(bc.dataset.price) : null; it.shop.f = bf ? num(bf.dataset.price) : null; }
      else {
        const price = num(card.querySelector('.price-big')?.textContent);
        if (card.querySelector('.v-btn.frappe')) it.shop.f = price; else it.shop.c = price;
      }
      const act = card.querySelector('.v-btn.active');
      if (act && act.classList.contains('frappe')) it.start = 'f';
    }
    if (it.shop.c === null && it.shop.f !== null) it.start = 'f';
    if (it.shop.c === null && it.shop.f === null) {      // ไม่มีราคาหน้าร้าน: ใช้ตัวเลือกตามแอป
      it.start = it.app.c !== null ? 'c' : 'f';
    }
    return it;
  }

  // ---------- หน้าต่างเลือกตัวเลือก ----------
  let modal, cur, st;
  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'scm';
    modal.innerHTML = `
      <div class="scm-box" role="dialog" aria-modal="true" aria-labelledby="scmName">
        <button type="button" class="scm-x" aria-label="ปิด">×</button>
        <div class="scm-pic"></div>
        <div class="scm-right">
          <div class="scm-body"></div>
          <div class="scm-foot"></div>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.scm-x')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  }
  function close() { modal.classList.remove('open'); document.body.classList.remove('scm-lock'); }

  function open(it) {
    if (!modal) buildModal();
    cur = it;
    st = { v: it.start, sweet: 3, tops: [], qty: 1, note: '' };
    const pic = modal.querySelector('.scm-pic');
    pic.dataset.emoji = it.emoji;
    pic.innerHTML = it.img ? `<img src="${esc(it.img)}" alt="${esc(it.name)}" onerror="this.remove()">` : '';
    const hasShop = it.shop.c !== null || it.shop.f !== null;
    const body = modal.querySelector('.scm-body'), foot = modal.querySelector('.scm-foot');
    if (!hasShop) {
      body.innerHTML = `<h3 class="scm-name" id="scmName">${esc(it.name)}</h3>
        <div class="scm-only-app">🛵 เมนูนี้สั่งได้ผ่านแอป LINE MAN (ราคาในแอป ${it.app.c ?? it.app.f}.-)<br>
        ถ้าอยากสั่งที่หน้าร้าน ทัก LINE สอบถามร้านได้เลย<br>
        <a href="${SHOP.lineman}" target="_blank" rel="noopener">สั่งผ่าน LINE MAN</a></div>`;
      foot.innerHTML = '';
    } else {
      const both = it.shop.c !== null && it.shop.f !== null;
      const vars = ['c', 'f'].filter(v => it.shop[v] !== null).map(v =>
        `<button type="button" class="scm-chip var-${v}" data-v="${v}">${v === 'c' ? '🧊 เย็น' : '🥤 ปั่น'} <span class="p">${it.shop[v]}.-</span></button>`).join('');
      body.innerHTML = `
        <h3 class="scm-name" id="scmName">${esc(it.name)}</h3>
        <div class="scm-base">ราคาหน้าร้าน · เลือกตัวเลือกได้ตามชอบ</div>
        <div class="scm-sec"><h4>แบบ ${both ? '<span class="req">เลือก 1</span>' : ''}</h4><div class="scm-chips" data-g="v">${vars}</div></div>
        <div class="scm-sec"><h4>ความหวาน <span class="req">เลือก 1</span></h4><div class="scm-chips" data-g="sweet">
          ${SWEET.map((s, i) => `<button type="button" class="scm-chip" data-i="${i}">${esc(s)}</button>`).join('')}</div></div>
        <div class="scm-sec"><h4>ท็อปปิ้ง <small>ไม่เลือกก็ได้ · เลือกได้หลายอย่าง</small></h4><div class="scm-chips" data-g="tops">
          ${TOPS.map(t => `<button type="button" class="scm-chip" data-id="${t.id}">${t.img ? `<img src="${esc(t.img)}" alt="" onerror="this.remove()">` : ''}${esc(t.name)} <span class="p">+${t.shop}.-</span></button>`).join('')}</div></div>
        <div class="scm-sec"><h4>หมายเหตุถึงร้าน <small>ไม่บังคับ</small></h4><input class="scm-note" maxlength="80" placeholder="เช่น น้ำแข็งน้อย, แยกน้ำแข็ง"></div>`;
      foot.innerHTML = `
        <div class="scm-qty"><button type="button" data-q="-1" aria-label="ลดจำนวน">−</button><span>1</span><button type="button" data-q="1" aria-label="เพิ่มจำนวน">+</button></div>
        <div class="scm-sum"><div class="shop">หน้าร้าน <b>0.-</b></div><div class="app"></div></div>
        <button type="button" class="scm-add">ใส่ตะกร้า</button>`;
      body.querySelectorAll('[data-g="v"] .scm-chip').forEach(b => b.onclick = () => { st.v = b.dataset.v; refresh(); });
      body.querySelectorAll('[data-g="sweet"] .scm-chip').forEach(b => b.onclick = () => { st.sweet = +b.dataset.i; refresh(); });
      body.querySelectorAll('[data-g="tops"] .scm-chip').forEach(b => b.onclick = () => {
        const id = b.dataset.id, t = TOPS.find(x => x.id === id);
        if (st.tops.includes(id)) st.tops = st.tops.filter(x => x !== id);
        else { if (t.group) st.tops = st.tops.filter(x => TOPS.find(y => y.id === x).group !== t.group); st.tops.push(id); }
        refresh();
      });
      body.querySelector('.scm-note').oninput = e => st.note = e.target.value;
      foot.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { st.qty = Math.max(1, Math.min(50, st.qty + +b.dataset.q)); refresh(); });
      foot.querySelector('.scm-add').onclick = add;
      refresh();
    }
    modal.classList.add('open');
    document.body.classList.add('scm-lock');
    setTimeout(() => modal.querySelector('.scm-x').focus(), 50);
  }

  function refresh() {
    const b = modal.querySelector('.scm-body'), f = modal.querySelector('.scm-foot');
    b.querySelectorAll('[data-g="v"] .scm-chip').forEach(x => x.classList.toggle('on', x.dataset.v === st.v));
    b.querySelectorAll('[data-g="sweet"] .scm-chip').forEach(x => x.classList.toggle('on', +x.dataset.i === st.sweet));
    b.querySelectorAll('[data-g="tops"] .scm-chip').forEach(x => x.classList.toggle('on', st.tops.includes(x.dataset.id)));
    const im = modal.querySelector('.scm-pic img');
    if (im && cur.imgF) im.src = st.v === 'f' ? cur.imgF : cur.img;
    const line = { shop: cur.shop[st.v], app: cur.app[st.v], tops: st.tops };
    const s = lineUnit(line, 'shop') * st.qty, a = lineUnit(line, 'app');
    f.querySelector('.scm-qty span').textContent = st.qty;
    f.querySelector('.scm-sum .shop b').textContent = s + '.-';
    const ap = f.querySelector('.scm-sum .app');
    ap.className = 'app' + (a === null ? ' none' : '');
    ap.textContent = a === null ? 'แบบนี้ไม่มีใน LINE MAN' : `≈ LINE MAN ${a * st.qty}.-`;
    f.querySelector('.scm-add').textContent = `ใส่ตะกร้า · ${s}.-`;
  }

  function add() {
    const cart = load();
    const line = {
      name: cur.name, emoji: cur.emoji, img: st.v === 'f' && cur.imgF ? cur.imgF : cur.img,
      v: st.v, sweet: st.sweet, tops: [...st.tops].sort(), note: st.note.trim(),
      shop: cur.shop[st.v], app: cur.app[st.v], qty: st.qty
    };
    const key = l => [l.name, l.v, l.sweet, l.tops.join(','), l.note].join('|');
    const same = cart.find(l => key(l) === key(line));
    if (same) same.qty = Math.min(99, same.qty + line.qty); else cart.push(line);
    save(cart);
    close();
    toast(`✓ ใส่ ${cur.name} ×${st.qty} แล้ว`);
  }

  // ---------- ปุ่มตะกร้าลอย + แจ้งเตือน ----------
  let fab, toastEl, toastT;
  function updateFab(bump) {
    if (document.body.dataset.page === 'order') return;
    if (!fab) {
      fab = document.createElement('a');
      fab.href = 'order.html'; fab.className = 'sc-fab';
      fab.innerHTML = '<span class="ic">🛒</span><span class="n">0</span><span class="t">ดูตะกร้า</span>';
      fab.setAttribute('aria-label', 'ไปหน้าสรุปออเดอร์');
      document.body.appendChild(fab);
    }
    const c = load(), n = c.reduce((s, l) => s + l.qty, 0);
    fab.querySelector('.n').textContent = n;
    fab.querySelector('.t').textContent = `ดูตะกร้า · ${c.reduce((s, l) => s + lineUnit(l, 'shop') * l.qty, 0)}.-`;
    fab.classList.toggle('show', n > 0);
    if (bump && n) { fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump'); }
  }
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'sc-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = `<span>${esc(msg)}</span><a href="order.html">ไปหน้าสรุป →</a>`;
    toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 3500);
  }

  // ---------- เพิ่มปุ่ม "ใส่ตะกร้า" ให้การ์ดเมนูทุกใบ ----------
  function attach() {
    document.querySelectorAll('.menu-card, .menu-item, .mp-card').forEach(card => {
      if (card.dataset.scBound) return;
      card.dataset.scBound = '1';
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'sc-add-btn'; btn.innerHTML = '🛒 ใส่ตะกร้า';
      btn.addEventListener('click', e => { e.stopPropagation(); open(itemFromCard(card)); });
      if (card.matches('.menu-item')) card.appendChild(btn);
      else { btn.classList.add('full'); (card.querySelector('.info, .mp-info') || card).appendChild(btn); }
      if (card.matches('.mp-card')) {
        const it = itemFromCard(card);
        if (it.shop.c === null && it.shop.f === null) btn.innerHTML = '🛵 สั่งใน LINE MAN';
      }
    });
  }

  // ---------- ให้หน้า order.html ใช้งาน ----------
  window.SmileyCart = { load, save, lineUnit, topsOf, SWEET, VNAME, TOPS, SHOP, esc };

  function init() {
    attach();
    updateFab(false);
    let t;
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(attach, 60); }).observe(document.body, { childList: true, subtree: true });
    addEventListener('storage', e => { if (e.key === KEY) { updateFab(false); document.dispatchEvent(new CustomEvent('cart:change')); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
