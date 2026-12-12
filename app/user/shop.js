/* 공명 사용자 웹: 굿즈 주문·로그인·문의(Supabase).
   api/config 가 값을 줄 때만 켜진다. 서버 없이 파일만 열면 app.js 의 둘러보기만 된다. */
(function () {
  'use strict';
  const G = window.GM, D = window.DATA, { esc, item, glyph, back, toast, store } = G;
  const $ = (s) => document.querySelector(s);
  const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
  const STATUS = { ordered: '주문 접수', paid: '결제 확인', preparing: '배송 준비', shipped: '발송', delivered: '배송 완료', canceled: '취소', refunded: '환불' };
  let cfg = { url: '', key: '', ai: false }, external = {}, products = [], dbOk = false, myOrders = null, myApps = null, myReviews = [], myProfile;   /* myProfile: undefined=아직 안 읽음, null=가입 마무리 전 */
  const APPLY = { applied: '신청 접수', contacted: '연락드림', confirmed: '확정', attended: '참여 완료', canceled: '취소' };
  const ACTIVE_APP = ['applied', 'contacted', 'confirmed'];          // 아직 다녀오지 않은 신청
  const ACTIVE_ORDER = ['ordered', 'paid', 'preparing', 'shipped'];  // 아직 받지 않은 주문

  const session = {
    get: () => store.get('session', null),
    set: (v) => { store.set('session', v); header(); }
  };

  async function api(path, { method = 'GET', body, auth = false, headers = {}, retry = true } = {}) {
    const s = session.get();
    const res = await fetch(cfg.url + path, {
      method,
      headers: { apikey: cfg.key, Authorization: 'Bearer ' + (auth && s ? s.access : cfg.key), 'Content-Type': 'application/json', ...headers },
      body: body && JSON.stringify(body)
    });
    if (res.status === 401 && auth && s && retry) {
      try { await token('refresh_token', { refresh_token: s.refresh }); } catch (e) { session.set(null); throw new Error('다시 로그인해 주세요'); }
      return api(path, { method, body, auth, headers, retry: false });
    }
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error((data && (data.message || data.msg || data.error_description)) || '요청이 실패했어요');
    return data;
  }

  function keep(data) {
    session.set({ access: data.access_token, refresh: data.refresh_token, id: data.user && data.user.id, email: data.user && data.user.email });
  }
  async function token(grant, body) {
    keep(await api('/auth/v1/token?grant_type=' + grant, { method: 'POST', body }));
  }

  const here = () => location.origin + location.pathname;

  function header() {
    /* 오른쪽 위: 로그인 전엔 로그인·회원가입, 뒤엔 '마이'. 숫자는 진행 중인 신청과 주문 수 */
    const n = $('#my-n');
    const on = !!session.get();
    const count = on ? (myApps || []).filter((a) => ACTIVE_APP.includes(a.status)).length + (myOrders || []).filter((o) => ACTIVE_ORDER.includes(o.status)).length : 0;
    $('#auth-out').hidden = on;
    $('#my-btn').hidden = !on;
    n.textContent = count;
    n.toggleAttribute('data-zero', count === 0);
  }

  /* ── 굿즈 ── */
  const tx = (v) => esc(v == null ? '' : String(v)).replace(/\n/g, '<br>');
  const isLiquor = (p) => p.product_type === '술' || p.item_id === 'hahyangju';
  const priceText = (p) => (p.is_sample ? (p.price ? '예정가 ' + won(p.price) : '판매 준비 중') : p.price ? won(p.price) : '가격 미정');
  const card = (p) => G.shopItem({ href: `#/goods/${esc(p.id)}`, img: p.images && p.images[0] ? esc(p.images[0]) : '', alt: esc(p.title), id: p.item_id, tag: p.is_sample ? '' : '판매 중', kicker: `${esc(item(p.item_id).name)} 굿즈`, name: esc(p.title), price: esc(priceText(p)) });

  /* 종목 화면 '곁에 두기'에 쓰는 DB 상품 카드 */
  /* 종목 화면·전생 결과의 굿즈 카드. DB를 읽었으면 DB에 게시된 것만 (내린 상품은 예전 시안 카드로도 안 보인다).
     읽는 중이면 '불러오는 중', DB를 못 읽었을 때만 null 을 돌려 app.js 가 시안 카드를 쓴다 */
  G.goodsCards = (itemId) => {
    if (!goodsReady) return ulimiAlley.html('상품을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp');
    return dbOk ? products.filter((p) => p.item_id === itemId).map(card).join('') : null;
  };

  /* 상세페이지: DB 칸(Minji 설계, data/goods/README.md 2장 순서)을 그대로 그린다. 빈 칸은 건너뛴다 */
  const rowsOf = (v) => (Array.isArray(v) ? v : []).filter((r) => r && typeof r === 'object');
  const sec = (title, body) => (body ? `<section class="gd-sec">${title ? `<h3 class="gd-t">${tx(title)}</h3>` : ''}${body}</section>` : '');
  const para = (v) => (v ? `<p>${tx(v)}</p>` : '');
  const table = (pairs) => {
    const rows = pairs.filter(([, v]) => v != null && v !== '');
    return rows.length ? `<table class="gd-table"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${tx(k)}</th><td>${tx(v)}</td></tr>`).join('')}</tbody></table>` : '';
  };
  const weight = (g) => (g ? (g >= 1000 ? `약 ${(g / 1000).toLocaleString('ko-KR')}kg` : `약 ${g}g`) : '');
  const shipLine = (p) => [p.ship_fee === 0 ? '무료 배송' : p.ship_fee ? `배송비 ${won(p.ship_fee)}` : '',
    p.lead_days ? (p.ship_type === '주문 제작' ? `주문 제작 · 주문 후 약 ${p.lead_days}일 안에 출고` : `결제 후 ${p.lead_days}일 안에 출고`) : p.ship_type || ''].filter(Boolean).join(' · ');
  const noticeLine = (s) => (/^※ ?경고/.test(s) ? `<p class="gd-warn">${tx(s)}</p>`
    : /^19세 미만/.test(s) ? `<p class="gd-adult"><span class="gd-19" aria-label="19세 이상">19</span>${tx(s)}</p>` : `<p>${tx(s)}</p>`);

  /* 고를 수 있는 구성(예: 새김의 '이름 각인 +10,000원'). 고른 값은 상품마다 기억해서 상세 → 주문하기로 이어 간다.
     금액은 화면에 보여 주기만 하고, 실제 합계는 DB(fill_order)가 상품의 options 에서 다시 계산한다. */
  const optList = (p) => rowsOf(p.options).filter((o) => o['이름']).map((o) => ({ ...o, extra: Number(o['추가 금액']) || 0 }));
  const optPick = (p) => {
    const list = optList(p), saved = store.get('opt_' + p.id, {});
    const o = list.find((x) => x['이름'] === saved.label) || null;
    return { o, text: o && o['입력'] ? saved.text || '' : '', agreed: !!(o && o['입력'] && saved.agreed) };
  };
  function optionBox(p) {
    const list = optList(p);
    if (!list.length) return '';
    const { o: on, text, agreed } = optPick(p);
    const need = !!(on && on['입력']);
    const inOpt = list.find((o) => o['입력']);
    return `<fieldset class="optbox" data-id="${esc(p.id)}"><legend>구성</legend>
      <select name="option_label" class="opt-sel" aria-label="구성 선택"><option value="">구성 선택</option>${list.map((o) => `<option value="${esc(o['이름'])}" data-extra="${o.extra}" data-need="${o['입력'] ? 1 : 0}"${on && o['이름'] === on['이름'] ? ' selected' : ''}>${esc(o['이름'])}${o.extra ? ` (+${won(o.extra)})` : ''}</option>`).join('')}</select>
      <p class="opt-desc">${on && on['설명'] ? tx(on['설명']) : ''}</p>
      ${inOpt ? `<div class="opt-in"${need ? '' : ' hidden'}>
        <label class="opt-t"><span>${tx(inOpt['입력'])} <small>(8자까지)</small></span><input name="engrave_text" maxlength="8" placeholder="예: 김공명" autocomplete="off" value="${esc(text)}"${need ? ' required' : ''}></label>
        ${inOpt['안내'] ? `<p class="opt-warn">${tx(inOpt['안내'])}</p><label class="check"><input type="checkbox" name="option_agreed"${agreed ? ' checked' : ''}${need ? ' required' : ''}> 위 안내를 확인했어요</label>` : ''}</div>` : ''}
    </fieldset>`;
  }
  /* 구성을 바꾸거나 이름을 적으면 설명·입력칸·담긴 상품을 바로 고치고 기억한다 */
  function optSync(box) {
    const sel = box.querySelector('select[name="option_label"]');
    if (!sel) return;
    const r = sel.selectedOptions[0], picked = !!(r && r.value);
    const need = picked && r.dataset.need === '1', inBox = box.querySelector('.opt-in');
    if (inBox) {
      inBox.hidden = !need;
      inBox.querySelectorAll('input').forEach((i) => { i.required = need; });
    }
    const p = products.find((x) => x.id === box.dataset.id), o = p && optList(p).find((x) => picked && x['이름'] === r.value);
    box.querySelector('.opt-desc').innerHTML = o && o['설명'] ? tx(o['설명']) : '';
    document.querySelectorAll('.bs-msg').forEach((m) => { m.textContent = ''; });
    const t = box.querySelector('input[name="engrave_text"]'), c = box.querySelector('input[name="option_agreed"]');
    store.set('opt_' + box.dataset.id, { ...store.get('opt_' + box.dataset.id, {}), label: picked ? r.value : '', text: t ? t.value : '', agreed: c ? c.checked : false });
    buySync(box.dataset.id);
  }
  ['change', 'input'].forEach((ev) => document.addEventListener(ev, (e) => {
    const box = e.target.closest && e.target.closest('.optbox');
    if (box) optSync(box);
  }));

  /* 고른 상품 줄(구성 · 새길 이름 · 수량 −/+ · 금액)과 총 금액. 네이버 쇼핑처럼 상세에서 다 고르고 주문서로 간다.
     수량도 구성과 같이 상품마다 기억한다(1~10개, DB 규칙과 같음). */
  const pick = (p) => ({ ...optPick(p), qty: Math.min(10, Math.max(1, Number(store.get('opt_' + p.id, {}).qty) || 1)) });
  const lineSum = (p, o, qty) => ((Number(p.price) || 0) + (o ? o.extra : 0)) * qty;
  const pickName = (o, text) => (o ? esc(o['이름']) + (o['입력'] && text ? ` · ${esc(text)}` : '') : '');
  function buyInner(p) {
    const { o, text, qty } = pick(p), hasOpt = optList(p).length > 0;
    const label = p.is_sample ? '총 예정 금액' : '총 상품 금액';
    if (hasOpt && !o) return `<p class="buy-empty">구성을 선택하면 여기에 담겨요</p><p class="buy-total"><span>${label}</span><b>0원</b></p>`;
    const sum = won(lineSum(p, o, qty));
    return `<div class="buy-line"><div class="buy-top"><p class="buy-name">${pickName(o, text) || tx(p.title)}</p>${hasOpt ? '<button type="button" class="buy-x" data-unpick aria-label="담은 구성 빼기">✕</button>' : ''}</div>
      <div class="buy-row"><span class="qty" role="group" aria-label="수량"><button type="button" data-q="-1" aria-label="하나 빼기"${qty <= 1 ? ' disabled' : ''}>−</button><output aria-live="polite">${qty}</output><button type="button" data-q="1" aria-label="하나 더하기"${qty >= 10 ? ' disabled' : ''}>+</button></span><b class="buy-sum">${sum}</b></div></div>
      <p class="buy-total"><span>${label}</span><b>${sum}</b></p>`;
  }
  const buyBox = (p) => (p.price ? `<div class="buybox" data-id="${esc(p.id)}">${buyInner(p)}</div>` : '');
  function buySync(id) {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    document.querySelectorAll(`.buybox[data-id="${CSS.escape(id)}"]`).forEach((b) => { b.innerHTML = buyInner(p); });
  }
  /* 구매하기 전에 새길 이름과 안내 확인을 먼저 챙긴다 (DB도 다시 막는다) */
  function buyReady(id) {
    const box = document.querySelector(`.optbox[data-id="${CSS.escape(id)}"]`);
    if (!box) return true;
    const sel = box.querySelector('select[name="option_label"]'), r = sel.selectedOptions[0];
    const need = r && r.value && r.dataset.need === '1';
    const t = box.querySelector('input[name="engrave_text"]'), c = box.querySelector('input[name="option_agreed"]');
    const miss = !sel.value ? [sel, '구성을 선택해 주세요'] : need && t && !t.value.trim() ? [t, '새길 이름을 적어 주세요'] : need && c && !c.checked ? [c, '각인 안내를 확인해 주세요'] : null;
    if (!miss) return true;
    const sheet = document.querySelector('.buysheet[open]');
    if (sheet) sheet.querySelector('.bs-msg').textContent = miss[1]; else toast(miss[1]);
    miss[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
    miss[0].focus({ preventScroll: true });
    return false;
  }
  document.addEventListener('close', (e) => {
    if (!e.target.matches || !e.target.matches('.buysheet')) return;
    e.target.querySelectorAll('.bs-body>*').forEach((n) => { if (n.__home && n.__home.isConnected) n.__home.replaceWith(n); });
  }, true);
  document.addEventListener('click', (e) => {
    const q = e.target.closest('.buybox [data-q]');
    if (q) {
      const id = q.closest('.buybox').dataset.id, saved = store.get('opt_' + id, {});
      store.set('opt_' + id, { ...saved, qty: Math.min(10, Math.max(1, (Number(saved.qty) || 1) + Number(q.dataset.q))) });
      buySync(id);
      return;
    }
    if (e.target.closest('[data-unpick]')) {
      const id = e.target.closest('.buybox').dataset.id, sel = document.querySelector(`.optbox[data-id="${CSS.escape(id)}"] select`);
      store.set('opt_' + id, { ...store.get('opt_' + id, {}), label: '', qty: 1 });
      if (sel) { sel.value = ''; optSync(sel.closest('.optbox')); } else buySync(id);
      return;
    }
    const go = e.target.closest('[data-buy]');
    if (go && !buyReady(go.dataset.buy)) { e.preventDefault(); return; }
    /* 휴대폰 아래 막대: 네이버 쇼핑처럼 아래에서 구성 고르기 창이 올라온다.
       같은 칸을 두 번 그리지 않도록, 오른쪽 상자의 구성·수량 칸을 창으로 옮겼다가 닫으면 제자리로 돌린다 */
    if (e.target.closest('[data-buyto]')) {
      const d = document.querySelector('.buysheet'), panel = document.querySelector('.dt-wrap>.panel');
      if (!d || !panel) return;
      d.querySelector('.bs-msg').textContent = '';
      [panel.querySelector('.optbox'), panel.querySelector('.buybox')].filter(Boolean).forEach((n) => {
        n.__home = document.createComment('buy');
        n.before(n.__home);
        d.querySelector('.bs-body').append(n);
      });
      d.showModal();
      return;
    }
    if (e.target.closest('[data-bsclose]') || (e.target.matches && e.target.matches('.buysheet'))) { e.target.closest('.buysheet').close(); return; }
    if (e.target.closest('[data-mytab]')) mpTab = e.target.closest('[data-mytab]').dataset.mytab;
    const tab = e.target.closest('[data-pane]');
    if (tab) {
      const el = document.getElementById(tab.dataset.pane);
      if (!el) return;
      /* 내려가는 동안 위쪽 사진이 늦게 뜨면 자리가 밀려서, 다 내려간 뒤 한 번 더 맞춘다 */
      [...document.querySelectorAll('.gd img[loading="lazy"]')].forEach((i) => { i.loading = 'eager'; });
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => el.scrollIntoView({ block: 'start' }), 900);
    }
  });
  /* 상세 탭: 지금 읽는 칸의 탭에 밑줄. 사진 넘김: 아래 점 */
  addEventListener('scroll', () => {
    const tabs = document.querySelectorAll('.gd-tabs [data-pane]');
    if (!tabs.length) return;
    const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0) + 80;
    let now = tabs[0].dataset.pane;
    tabs.forEach((b) => { const el = document.getElementById(b.dataset.pane); if (el && el.getBoundingClientRect().top <= line) now = b.dataset.pane; });
    /* 맨 아래까지 내려 마지막 칸이 위에 닿지 못해도, 화면에 보이면 그 탭에 밑줄 */
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) tabs.forEach((b) => { const el = document.getElementById(b.dataset.pane); if (el && el.getBoundingClientRect().top < innerHeight * 0.6) now = b.dataset.pane; });
    tabs.forEach((b) => b.setAttribute('aria-current', String(b.dataset.pane === now)));
  }, { passive: true });
  document.addEventListener('scroll', (e) => {
    const g = e.target.classList && e.target.classList.contains('gallery') ? e.target : null;
    if (!g) return;
    const i = Math.round(g.scrollLeft / Math.max(1, g.firstElementChild.getBoundingClientRect().width + 12));
    g.parentElement.querySelectorAll('.g-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  }, true);
  /* 탭이 머리줄 바로 밑에 붙도록 머리줄 높이를 잰다 */
  G.after.push((name) => {
    if (name !== 'goods') return;
    const t = document.querySelector('.topbar');
    document.documentElement.style.setProperty('--hdr', (t ? t.offsetHeight : 0) + 'px');
  });

  function goodsDetail(p) {
    const h = item(p.item_id), cls = D.classes.find((c) => c.item === p.item_id);
    const liked = store.get('likes', []).includes(p.id);
    const adult = isLiquor(p), ok = adult && G.adultOk && G.adultOk();
    const can = !p.is_sample && p.price && (!adult || ok);
    const steps = (list, head, body) => (list.length ? `<ol class="gd-steps">${list.map((r) => `<li>${head && r[head] ? `<b>${tx(r[head])}</b>` : ''}${body && r[body] ? `<span>${tx(r[body])}</span>` : ''}</li>`).join('')}</ol>` : '');
    const usage = rowsOf(p.install_steps);
    /* 위 사진 묶음과 별개로, 내려 읽는 동안 둘째 사진부터 하나씩 글 사이에 넣는다 */
    const pics = (p.images || []).slice(1);
    const figure = (src) => `<figure class="gd-img gd-pic"><img src="${esc(src)}" alt="${esc(p.title)} 사진" loading="lazy"></figure>`;
    const pic = () => (pics.length ? figure(pics.shift()) : '');
    const off = p.list_price && p.price && p.list_price > p.price ? Math.round((1 - p.price / p.list_price) * 100) : 0;
    const imgs = p.images || [];
    const parts = [
      imgs.length ? `<div class="g-wrap"><div class="gallery">${imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(p.title)} 사진 ${i + 1}">`).join('')}</div>${imgs.length > 1 ? `<p class="g-dots" aria-hidden="true">${imgs.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</p>` : ''}</div>` : '',
      `<div class="gd-sum"><p class="gd-store">${esc(h.name)} × 공명</p><h2 class="gd-sum-t">${tx(p.title)}</h2>${p.subtitle ? `<p class="gd-sum-s">${tx(p.subtitle)}</p>` : ''}
        <p class="gd-price">${off ? `<s>${won(p.list_price)}</s><span class="gd-off">${off}%</span>` : ''}<b>${esc(priceText(p))}</b></p>
        ${shipLine(p) ? `<p class="gd-ship">${tx(shipLine(p))}</p>` : ''}${p.is_sample ? '<p class="gd-ship">기획 예시라 아직 팔지 않아요.</p>' : ''}</div>`,
      `<nav class="gd-tabs" aria-label="상품 안내"><button type="button" data-pane="gd-info" aria-current="true">상세정보</button><button type="button" data-pane="gd-spec">상품정보</button><button type="button" data-pane="gd-qna">문의</button><button type="button" data-pane="gd-ship">배송/교환</button></nav>`,
      '<div class="gd-pane" id="gd-info">',
      `<header class="gd-top"><p>${esc(h.name)} × 공명</p><h2 class="gd-h">${tx(p.title)}</h2>${para(p.subtitle)}${p.hook ? `<p><b>${tx(p.hook)}</b></p>` : ''}</header>`,
      sec('', para(p.intro_scene) || para(p.description)), pic(),
      sec('전통의 의미', para(p.story_tradition) + rowsOf(p.motifs).map((m) => `<div class="gd-motif"><h4>${tx(m['문양'])}</h4>${para(m['뜻'])}${m['바람'] ? `<p class="gd-wish">${tx(m['바람'])} 바라는 마음</p>` : ''}</div>`).join('')), pic(),
      sec('이 물건만의 이야기', rowsOf(p.selling_points).map((r, i) => `<div class="gd-point"><p class="gd-k">POINT ${String(i + 1).padStart(2, '0')}</p><h4>${tx(r['제목'])}</h4>${para(r['설명'])}</div>`).join('')), pic(),
      sec('만든 사람', (p.maker_photo ? `<figure class="gd-img"><img src="${esc(p.maker_photo)}" alt="${esc(h.name)} 보유자의 작업 모습" loading="lazy">${p.maker_photo_credit ? `<figcaption class="gd-cap">${tx(p.maker_photo_credit)}</figcaption>` : ''}</figure>` : '') + para(p.story_maker)),
      sec('만드는 과정', steps(rowsOf(p.process_steps), '단계', '설명')),
      sec('이럴 때 곁에', steps(rowsOf(p.use_scenes), '', '장면')), pic(),
      sec('이런 분께 권해요', steps(rowsOf(p.recommend_for), '', '내용')),
      sec('고를 수 있는 구성', table(rowsOf(p.options).map((o) => [o['이름'] || o['순서'] || '', [o['추가 금액'] != null ? (Number(o['추가 금액']) ? '+' + won(o['추가 금액']) : '추가 금액 없음') : '',
        ...Object.entries(o).filter(([k]) => !['순서', '이름', '추가 금액', '입력', '안내'].includes(k)).map(([k, v]) => (k === '설명' ? v : `${k}: ${v}`)), o['안내'] || ''].filter(Boolean).join(' · ')]))),
      sec('크기와 쓰는 법', (p.size_image ? `<div class="gd-img"><img src="${esc(p.size_image)}" alt="${esc(p.title)} 크기" loading="lazy"></div>` : '') + table(rowsOf(p.product_details).map((r) => [r['부분'], r['설명']]))),
      pics.splice(0).map(figure).join(''),
      '</div><div class="gd-pane" id="gd-spec">',
      sec('제품 정보', table([['크기', p.size], ['무게', weight(p.weight_g)], ['소재', p.materials],
        ['구성', (p.package_items || []).join(', ')], ['만든 곳', p.maker], ['제조국', p.origin_country], ['품질 보증', p.warranty],
        ...Object.entries(p.specs && typeof p.specs === 'object' ? p.specs : {})])
        + (usage.length ? `<h4 class="gd-sub">사용 방법</h4><ol class="gd-steps">${usage.filter((r) => r['순서'] !== '-').map((r) => `<li><span>${tx(r['방법'])}</span></li>`).join('')}</ol>${usage.filter((r) => r['순서'] === '-').map((r) => `<p class="gd-note">${tx(r['방법'])}</p>`).join('')}` : '')
        + (p.care ? `<h4 class="gd-sub">관리법</h4>${para(p.care)}` : '')),
      sec('알아 두세요', (p.notice || []).map(noticeLine).join('')),
      '</div><div class="gd-pane" id="gd-qna">',
      sec('자주 묻는 질문', rowsOf(p.faq).map((r) => `<details class="gd-faq"><summary>${tx(r['질문'])}</summary>${para(r['답'])}</details>`).join('')),
      `<a class="cta line gd-ask" href="#/ask/product/${esc(p.id)}">이 상품 문의하기</a>`,
      '</div><div class="gd-pane" id="gd-ship">',
      sec('배송·교환', (shipLine(p) ? `<p><b>${tx(shipLine(p))}</b></p>` : '') + para(p.shipping_info) + (p.warranty ? `<h4 class="gd-sub">교환·환불·A/S</h4>${para(p.warranty)}` : '')),
      '</div>',
      p.is_sample ? '<p class="gd-note">이 페이지는 공명 프로젝트의 기획 예시이며, 실제 판매 상품이 아닙니다.</p>' : '',
    ].join('');
    const buy = adult && !ok ? `<a class="cta" href="#/adult/${esc(p.id)}">성인 인증하고 구매하기</a>`
      : can ? `<a class="cta" href="#/order/${esc(p.id)}" data-buy="${esc(p.id)}">구매하기</a>` : '<button class="cta" disabled>구매 준비 중</button>';
    return `<div class="svc"><div class="dt-wrap"><article>${back('#/goods', '굿즈샵')}<div class="gd">${parts}</div></article>
      <aside class="panel"><p class="dt-k">${esc(h.name)} · 굿즈</p><h2 class="pname">${tx(p.title)}</h2>${p.hook ? `<p class="plain">${tx(p.hook)}</p>` : ''}
      <p class="plain boxed">${off ? `<span class="gd-off">${off}%</span> ` : ''}<b>${esc(priceText(p))}</b>${off ? ` <s>${won(p.list_price)}</s>` : ''}${shipLine(p) ? `<br>${tx(shipLine(p))}` : ''}${p.is_sample ? '<br>기획 예시라 아직 팔지 않아요.' : ''}</p>
      ${optionBox(p)}${buyBox(p)}
      ${adult ? `<p class="gd-adult small"><span class="gd-19" aria-label="19세 이상">19</span>${ok ? '성인 인증을 마쳤어요.' : '성인 인증 후 구매할 수 있어요. 19세 미만에게는 팔지 않아요.'}</p>` : ''}
      <div class="buy-btns"><button class="cta line like" data-act="like" data-id="${esc(p.id)}" aria-pressed="${liked}" aria-label="${liked ? '찜 풀기' : '찜하기'}">${liked ? '♥' : '♡'}</button>${buy}</div>
      <div class="btns">${cls ? `<a class="cta line" href="#/classes/${esc(cls.id)}">직접 만들어 보기</a>` : ''}<a class="cta line" href="#/ask/product/${esc(p.id)}">이 상품 문의하기</a></div></aside></div>
      ${p.price ? `<div class="buybar"><button type="button" class="bb-like" data-act="like" data-id="${esc(p.id)}" aria-pressed="${liked}" aria-label="${liked ? '찜 풀기' : '찜하기'}">${liked ? '♥' : '♡'}<small>찜</small></button><button type="button" class="cta" data-buyto>${can || (adult && !ok) ? '구매하기' : '구매 준비 중'}</button></div>
      <dialog class="buysheet" aria-label="구성 선택"><div class="bs-head"><b>구성 선택</b><button type="button" class="bs-x" data-bsclose aria-label="닫기">✕</button></div>
        <div class="bs-body"></div><div class="bs-foot"><p class="bs-msg" role="alert"></p>${buy}</div></dialog>` : ''}</div>`;
  }

  const base = { goods: G.pages.goods, login: G.pages.login, home: G.pages.home, classes: G.pages.classes };

  /* 처음 화면 '인스타 모아 보기'에 매니저가 게시한 홍보물을 채운다. 없으면 app.js 의 예시가 남는다 */
  G.instaTiles = () => posts.slice(0, 6).map(newsTile).join('');
  G.pages.classes = (id) => base.classes(id) + (id ? related(id) : '');
  G.pages.news = (id) => {
    const p = posts.find((x) => x.id === id);
    if (!p) return `<div class="svc">${G.head('새 소식')}${posts.length ? `<div class="insta">${posts.map(newsTile).join('')}</div>` : '<p class="empty">아직 올라온 소식이 없어요.</p>'}</div>`;
    return `<div class="svc narrow">${back('#/', '홈')}${G.head(esc((p.body || {}).title))}${postHtml(p)}</div>`;
  };

  /* DB를 다 읽기 전에는 예전 시안 화면을 잠깐 보였다가 바꾸지 않고, 불러오는 중이라고만 보인다 */
  let goodsReady = false;
  G.pages.goods = (id) => {
    if (!goodsReady) return `<div class="svc">${id ? back('#/goods', '굿즈샵') : G.head('굿즈샵')}${ulimiAlley.html('상품을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp')}</div>`;
    const p = products.find((x) => x.id === id);
    if (p) return goodsDetail(p);
    if (id) return dbOk ? G.pages.missing() : base.goods(id);   /* DB에서 내린 상품은 예전 시안 상세로도 열리지 않게 */
    const ids = products.map((x) => x.id).concat(dbOk ? D.products.map((x) => x.id) : []);   /* DB를 읽었으면 시안 카드는 하나도 안 붙인다 */
    return base.goods(undefined, products.map(card).join(''), { ids, sample: products.length > 0 && products.every((x) => x.is_sample) });
  };

  const goodsPage = G.pages.goods;
  G.pages.goods = (id) => goodsPage(id) + (id ? related(id) : '');

  const MEMO = ['문 앞에 놓아 주세요', '경비실에 맡겨 주세요', '택배함에 넣어 주세요', '배송 전에 연락 주세요'];
  G.pages.order = (id) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.is_sample || !p.price) return G.pages.missing();
    if (!session.get()) {
      store.set('after', '#/order/' + id);
      return `<div class="svc narrow">${G.head('로그인하면 주문할 수 있어요')}<div class="stack"><a class="cta" href="#/login">로그인 · 회원가입</a></div></div>`;
    }
    const pf = myProfile || {}, { o, text, qty } = pick(p), need = !!(o && o['입력']);
    if (optList(p).length && !o) return `<div class="svc narrow">${back('#/goods/' + esc(id), '상품')}${G.head('구성을 먼저 골라 주세요', '상품 페이지에서 구성을 선택한 뒤 구매하기를 눌러 주세요.')}<div class="stack"><a class="cta" href="#/goods/${esc(id)}">상품으로 돌아가기</a></div></div>`;
    if (need && !text) return `<div class="svc narrow">${back('#/goods/' + esc(id), '상품')}${G.head('새길 이름을 먼저 적어 주세요', '상품 페이지에서 구성과 새길 이름을 고른 뒤 구매하기를 눌러 주세요.')}<div class="stack"><a class="cta" href="#/goods/${esc(id)}">상품으로 돌아가기</a></div></div>`;
    const itemSum = (Number(p.price) || 0) * qty, extra = (o ? o.extra : 0) * qty, ship = Number(p.ship_fee) || 0, total = itemSum + extra + ship;
    const hasAddr = /^[0-9]{5}$/.test(pf.zipcode || '') && (pf.address || '').length >= 5;
    const row = (k, v, cls) => `<p class="o-row${cls ? ' ' + cls : ''}"><span>${k}</span><b>${v}</b></p>`;
    return `<div class="svc">${back('#/goods/' + esc(id), '상품')}${G.head('주문서', '받는 곳과 금액을 확인하고 주문해 주세요.')}
    <form id="orderForm" class="form order" data-id="${esc(p.id)}">
      <input type="hidden" name="qty" value="${qty}">
      ${o ? `<input type="hidden" name="option_label" value="${esc(o['이름'])}">${need ? `<input type="hidden" name="engrave_text" value="${esc(text)}">` : ''}` : ''}
      <div class="o-main">
        <section class="obox"><h3>배송지</h3>
          <label>받는 분<input name="receiver" maxlength="40" autocomplete="name" value="${esc(pf.nickname || '')}" required></label>
          <label>연락처<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc(pf.phone || '')}" required></label>
          ${hasAddr ? `<div class="addr-card"><p><small>내 정보에 저장한 주소</small>[${esc(pf.zipcode)}] ${esc(pf.address)}${pf.address_detail ? ' ' + esc(pf.address_detail) : ''}</p><button type="button" class="cta line" data-addr>변경</button></div>
          <div class="addr-in" hidden>${addrFields(pf, true)}</div>` : addrFields(pf, true)}
          <label>배송 요청사항<select name="memo_pick"><option value="">선택 안 함</option>${MEMO.map((m) => `<option>${m}</option>`).join('')}<option value="direct">직접 적기</option></select></label>
          <label class="memo-in" hidden>요청사항 직접 적기<input name="memo" maxlength="200"></label>
        </section>
        <section class="obox"><h3>주문 상품</h3>
          <div class="o-item">${p.images && p.images[0] ? `<img src="${esc(p.images[0])}" alt="" loading="lazy">` : '<span class="o-thumb" aria-hidden="true"></span>'}
            <div><b>${tx(p.title)}</b><p>${o ? pickName(o, text) + ' / ' : ''}${qty}개</p></div><b class="o-sum">${won(itemSum + extra)}</b></div>
          <a class="o-change" href="#/goods/${esc(id)}">구성·수량 바꾸기</a>
        </section>
      </div>
      <div class="o-side">
        <section class="obox"><h3>결제 금액</h3>
          ${row('상품 금액', won(itemSum))}${extra ? row(esc(o['이름']), '+' + won(extra)) : ''}${row('배송비', ship ? won(ship) : p.ship_fee === 0 ? '무료' : '별도 안내')}
          ${row('최종 금액', won(total), 'o-total')}
        </section>
        <section class="obox o-pay"><h3>결제 수단</h3>
          <label class="check"><input type="radio" name="pay" value="bank" checked> 계좌이체 <small>주문을 접수하면 담당자가 입금 계좌를 안내해요</small></label>
          <label class="check off"><input type="radio" name="pay" disabled> 카드 · 간편결제 <small>준비 중</small></label>
        </section>
        <section class="obox o-agree">
          <label class="check all"><input type="checkbox" data-agall> 전체 동의</label>
          <label class="check"><input type="checkbox" data-ag required> 주문 상품과 금액을 확인했어요 (필수)</label>
          <label class="check"><input type="checkbox" data-ag required> 개인정보 수집·이용 (필수)</label>
          <p class="sub">주문 처리와 배송을 위해 받는 분·연락처·주소를 저장하고, 담당 직원만 봐요.</p>
          ${need && o['안내'] ? `<label class="check"><input type="checkbox" name="option_agreed" data-ag required> 각인 상품 환불 안내 (필수)</label><p class="sub">${tx(o['안내'])}</p>` : ''}
        </section>
        <button class="cta o-go">${won(total)} 주문하기</button>
      </div>
    </form></div>`;
  };
  /* 주문서: 주소 '변경', 요청사항 '직접 적기', 전체 동의 */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-addr]');
    if (!b) return;
    const box = b.closest('.obox').querySelector('.addr-in');
    box.hidden = false;
    b.closest('.addr-card').remove();
    box.querySelector('input[name="address_detail"]').focus();
  });
  document.addEventListener('change', (e) => {
    const f = e.target.form;
    if (!f || f.id !== 'orderForm') return;
    if (e.target.name === 'memo_pick') {
      const m = f.querySelector('.memo-in');
      m.hidden = e.target.value !== 'direct';
      if (!m.hidden) m.querySelector('input').focus();
    }
    const ags = [...f.querySelectorAll('[data-ag]')], all = f.querySelector('[data-agall]');
    if (e.target === all) ags.forEach((c) => { c.checked = all.checked; });
    else if (e.target.matches('[data-ag]')) all.checked = ags.every((c) => c.checked);
  });

  /* 주문 진행 단계. 손으로 만드는 물건은 '제작 중'으로 보인다 */
  const STEP = { ordered: 0, paid: 1, preparing: 1, shipped: 2, delivered: 3 };
  function flowBar(o) {
    if (!(o.status in STEP)) return '';
    const p = products.find((x) => x.id === o.product_id), at = STEP[o.status];
    return `<ol class="flow" aria-label="주문 진행">${['주문 접수', p && p.ship_type === '주문 제작' ? '제작 중' : '준비 중', '배송 중', '받음']
      .map((t, i) => `<li class="${i <= at ? 'on' : ''}"${i === at ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`;
  }
  const orderNo = (o) => 'GM-' + new Date(o.created_at).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }).replace(/-/g, '') + '-' + String(o.id).slice(0, 4).toUpperCase();

  /* 주문 완료: 주문번호, 금액, 구성, 받는 곳, 진행 단계 */
  let lastOrder = null, doneMiss = null;
  G.pages.done = (id) => {
    if (!session.get()) return G.pages.login();
    const o = lastOrder && lastOrder.id === id ? lastOrder : (myOrders || []).find((x) => x.id === id);
    if (!o) {
      if (doneMiss === id) return G.pages.missing();
      api('/rest/v1/orders?select=*,products(title)&id=eq.' + encodeURIComponent(id), { auth: true })
        .then((r) => { if (r && r[0]) lastOrder = r[0]; else doneMiss = id; })
        .catch(() => { doneMiss = id; })
        .then(() => { if (location.hash === '#/done/' + id) G.render(false); });
      return '<div class="svc narrow">' + ulimiAlley.html('주문 내역을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp') + '</div>';
    }
    const p = products.find((x) => x.id === o.product_id), title = (o.products && o.products.title) || (p && p.title) || '굿즈';
    const row = (k, v) => `<p class="o-row"><span>${k}</span><b>${v}</b></p>`;
    return `<div class="svc narrow"><div class="done">
      <p class="done-ic" aria-hidden="true">✓</p><h2>주문이 접수됐어요</h2><p class="sub">주문번호 ${esc(orderNo(o))}</p>
      <section class="obox">${row('상품', tx(title) + ` · ${o.qty}개`)}${o.option_label ? row('구성', esc(o.option_label) + (o.engrave_text ? ` · ${esc(o.engrave_text)}` : '')) : ''}${row('주문 금액', won(o.amount))}${row('받는 곳', esc(o.address))}</section>
      <section class="obox"><h3>주문 진행</h3>${flowBar(o)}<p class="sub">담당자가 결제 방법을 안내드려요.${p && p.ship_type === '주문 제작' ? ' 장인이 만드는 동안 ‘제작 중’으로 보여요.' : ''}</p></section>
      <div class="stack"><a class="cta" href="#/orders" data-mytab="order">내 주문 보기</a><a class="cta line" href="#/goods">굿즈 더 둘러보기</a></div>
    </div></div>`;
  };

  /* 예전 '#/orders' 주소(로그인 뒤, 주문·신청 뒤)로 오면 처음 화면 위에 마이페이지 서랍을 연다 */
  G.pages.orders = () => {
    if (!session.get()) return G.pages.login();
    setTimeout(() => { location.replace(location.pathname + location.search + '#/'); openMy(); }, 0);
    return '';
  };

  /* 간편 로그인. 카카오·구글은 Supabase 기본 제공, 네이버는 Supabase 의 사용자 지정 공급자(custom:naver).
     카카오·구글은 Supabase 설정에서 켜면 버튼이 저절로 살아난다. 네이버는 설정 목록에 안 보여서 NAVER_ON 으로 켠다. */
  const NAVER_ON = false;
  const SOCIAL = [['kakao', '카카오'], ['custom:naver', '네이버'], ['google', '구글']];
  const isOn = (id) => (id === 'custom:naver' ? NAVER_ON : !!external[id]);

  /* 로그인과 회원가입은 같은 칸을 쓰고, 어느 쪽으로 왔느냐에 따라 앞 버튼만 바뀐다 */
  const authPage = (join) => {
    if (!cfg.url) return base.login();
    if (session.get()) return G.pages.orders();
    const social = SOCIAL.map(([id, name]) => {
      const on = isOn(id);
      return `<button type="button" class="cta line sns sns-${id.replace('custom:', '')}" data-act="oauth" data-provider="${id}" ${on ? '' : 'disabled'}>${name}로 ${join ? '가입하기' : '로그인'}${on ? '' : ' (준비 중)'}</button>`;
    }).join('');
    return `<div class="svc narrow">${G.head(join ? '회원가입' : '로그인', '둘러보기와 전생 테스트는 그냥 할 수 있어요. 로그인은 살 때와 문의할 때만 하면 돼요.')}
    <div class="panel"><div class="btns">${social}</div><p class="or"><span>또는 이메일로</span></p>
    <form id="loginForm" class="form">
      <label>이메일<input name="email" type="email" autocomplete="${join ? 'email' : 'username'}" required></label>
      <label>비밀번호 (8자 이상)<input name="password" type="password" minlength="8" autocomplete="${join ? 'new-password' : 'current-password'}" required></label>
      ${join ? '<label>비밀번호 확인<input name="again" type="password" minlength="8" autocomplete="new-password" required></label>' : ''}
      ${join ? '<button class="cta" name="mode" value="signup">이메일로 가입하기</button>' : '<button class="cta" name="mode" value="login">로그인</button>'}
    </form>
    <p class="fine">${join ? '이미 가입했다면 <a href="#/login">로그인</a>' : '처음이라면 <a href="#/signup">회원가입</a> · <a href="#/forgot">비밀번호를 잊었어요</a>'}</p></div></div>`;
  };

  /* ── 비밀번호 찾기 ── 메일로 받은 링크를 누르면 #/reset 에서 새 비밀번호를 정한다 */
  G.pages.forgot = () => {
    if (!cfg.url) return base.login();
    return `<div class="svc narrow">${back('#/login', '로그인')}${G.head('비밀번호 찾기', '가입한 이메일을 적으면 비밀번호를 새로 정하는 링크를 보내 드려요.')}
    <div class="panel"><form id="forgotForm" class="form">
      <label>이메일<input name="email" type="email" autocomplete="email" required></label>
      <button class="cta">링크 받기</button>
    </form><p class="fine">메일이 안 보이면 스팸함도 확인해 주세요. 링크는 한 번만, 1시간 안에 쓸 수 있어요.</p></div></div>`;
  };
  G.pages.reset = () => {
    if (!cfg.url) return base.login();
    if (!session.get()) return `<div class="svc narrow">${G.head('링크가 만료됐어요', '비밀번호 찾기를 다시 해 주세요.')}<div class="stack"><a class="cta" href="#/forgot">비밀번호 찾기</a></div></div>`;
    return `<div class="svc narrow">${G.head('새 비밀번호 정하기', esc(session.get().email || ''))}
    <div class="panel"><form id="resetForm" class="form">
      <label>새 비밀번호 (8자 이상)<input name="password" type="password" minlength="8" autocomplete="new-password" required></label>
      <label>한 번 더<input name="again" type="password" minlength="8" autocomplete="new-password" required></label>
      <button class="cta">비밀번호 바꾸기</button>
    </form></div></div>`;
  };
  G.pages.login = () => authPage(false);
  G.pages.signup = () => authPage(true);

  /* ── 가입 마무리 · 내 정보 ── 처음 로그인하면(이메일 인증 버튼, 간편 로그인) 닉네임과 연락처·주소를 받는다.
     연락처·주소는 고르기: 적어 두면 주문서와 클래스 신청서에 미리 채워진다. 우편번호는 다음(카카오) 우편번호 검색. */
  function addrFields(pf, need) {
    const r = need ? ' required' : '', opt = need ? '' : ' (선택)';
    return `<label>우편번호${opt}<span class="zip"><input name="zipcode" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" value="${esc(pf.zipcode || '')}"${r}><button type="button" class="cta line" data-act="findAddr">주소 찾기</button></span></label>
      <label>주소${opt}<input name="address" minlength="5" maxlength="200" autocomplete="address-line1" value="${esc(pf.address || '')}"${r}></label>
      <label>상세 주소${opt}<input name="address_detail" maxlength="100" autocomplete="address-line2" value="${esc(pf.address_detail || '')}"></label>`;
  }
  const profilePage = (first) => {
    if (!cfg.url) return base.login();
    if (!session.get()) return G.pages.login();
    if (myProfile === undefined) { loadProfile().then(() => G.render(false)); return '<div class="svc narrow">' + ulimiAlley.html('내 정보를 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp') + '</div>'; }
    const pf = myProfile || {};
    return `<div class="svc narrow">${first ? '' : back('#/', '처음')}${G.head(first ? '가입을 마무리해요' : '내 정보', first ? '이메일 인증이 끝났어요. 공명에서 쓸 닉네임을 정해 주세요.' : esc(session.get().email || ''))}
    <div class="panel"><form id="profileForm" class="form" data-first="${first ? 1 : ''}">
      <label>닉네임 (1~20자)<input name="nickname" maxlength="20" autocomplete="nickname" value="${esc(myProfile ? pf.nickname : '')}" required></label>
      <p class="sub">아래는 적지 않아도 돼요. 적어 두면 굿즈 주문서와 클래스 신청서에 미리 채워져요.</p>
      <label>연락처 (선택)<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc(pf.phone || '')}"></label>
      ${addrFields(pf, false)}
      <p class="sub">연락처·주소는 주문서·신청서를 미리 채우는 데만 쓰고, 나만 볼 수 있어요. '내 정보'에서 언제든 고치거나 지울 수 있어요.</p>
      <label class="check"><input type="checkbox" name="agree" ${pf.agreed_at ? 'checked' : ''}> 연락처·주소 저장에 동의해요 (적을 때만 필요해요)</label>
      <button class="cta">${first ? '가입 마치기' : '저장하기'}</button>
    </form></div></div>`;
  };
  G.pages.welcome = () => profilePage(true);
  G.pages.profile = () => profilePage(false);
  async function loadProfile() {
    if (!session.get()) { myProfile = undefined; return; }
    try {
      const rows = await api('/rest/v1/profiles?select=*&user_id=eq.' + encodeURIComponent(session.get().id), { auth: true });
      myProfile = rows[0] || null;
    } catch (e) { myProfile = undefined; }
  }
  /* 다음 우편번호 검색: 쓸 때만 불러온다 */
  function postcode() {
    if (window.daum && daum.Postcode) return Promise.resolve();
    return new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
      s.onload = ok; s.onerror = () => no(new Error('주소 검색을 불러오지 못했어요. 직접 적어 주세요'));
      document.head.appendChild(s);
    });
  }

  /* ── 문의 ── 답변은 직원이 inquiries.answer 에 적으면 '내 문의'에 보인다 */
  const ASK = { product: '상품', shipping: '배송', refund: '환불·취소', class: '원데이 클래스', etc: '기타' };
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

  /* 상품이나 클래스 화면에서 왔으면 이름을 내용 앞에 적어 준다 */
  function askAbout(cat, ref) {
    if (cat === 'product') {
      const p = products.find((x) => x.id === ref) || D.products.find((x) => x.id === ref);
      return p ? p.title || p.name : '';
    }
    if (cat === 'class') return (D.classes.find((x) => x.id === ref) || {}).name || '';
    return '';
  }

  G.pages.ask = (cat, ref) => {
    if (!cfg.url) return `<div class="svc narrow">${G.head('문의하기', '문의 접수를 준비하고 있어요. 곧 이 화면에서 남길 수 있어요.')}</div>`;
    if (!session.get()) {
      store.set('after', location.hash);
      return `<div class="svc narrow">${G.head('문의하기', '답변을 이 화면에서 보여 드리려고 로그인이 필요해요.')}<div class="stack"><a class="cta" href="#/login">로그인 · 회원가입</a></div></div>`;
    }
    const order = cat === 'shipping' && UUID.test(ref || '') ? ref : '';
    const about = askAbout(cat, ref);
    const prefix = about ? `[${about}] ` : '';
    return `<div class="svc narrow">${G.head('문의하기')}
    <div class="panel"><form id="askForm" class="form" data-order="${order}" data-prefix="${esc(prefix)}">
      <label>어떤 문의인가요?<select name="category" required><option value="">골라 주세요</option>${Object.entries(ASK).map(([k, v]) => `<option value="${k}"${k === cat ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      ${order ? '<p class="sub">주문 내역에서 연 문의예요. 어떤 주문인지 함께 전달돼요.</p>' : ''}
      <label>내용 (1,000자까지)<textarea name="body" rows="6" maxlength="1000" required>${esc(prefix)}</textarea></label>
      <p class="sub">남긴 내용은 저장되고 담당 직원이 봐요. 답변은 아래 '내 문의'에 보여요. 계좌·카드번호는 적지 마세요.</p>
      <button class="cta">문의 보내기</button>
    </form></div>
    <h3 class="part">내 문의</h3><div id="myAsks" class="recs"><p class="empty">불러오는 중이에요…</p></div></div>`;
  };

  /* 목록만 따로 채운다. 화면 전체를 다시 그리면 쓰던 글이 지워진다 */
  async function fillAsks() {
    const box = $('#myAsks');
    if (!box || !session.get()) return;
    let rows;
    try {
      /* 직원 계정은 모든 문의를 읽을 수 있어서 내 것만 고른다 */
      rows = await api('/rest/v1/inquiries?select=category,body,answer,created_at&user_id=eq.' + encodeURIComponent(session.get().id) + '&order=created_at.desc', { auth: true });
    } catch (e) { box.innerHTML = '<p class="empty">문의를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'; return; }
    box.innerHTML = rows.length ? rows.map((q) => `<div class="rec"><span class="k">${esc(String(q.created_at).slice(0, 10))}</span><span class="st${q.answer ? ' on' : ' off'}">${q.answer ? '답변 완료' : '답변 대기'}</span><h4>${esc(ASK[q.category] || q.category)}</h4><p class="pre">${esc(q.body)}</p>${q.answer ? `<p class="pre answer">${esc(q.answer)}</p>` : ''}</div>`).join('') : '<p class="empty">아직 남긴 문의가 없어요.</p>';
  }
  /* ── 성인 인증 ── 술(하향주)은 휴대폰 본인인증으로 19세 이상임을 확인한 회원만 산다.
     cfg.portone(상점 아이디·채널 키)이 있으면 PortOne 본인인증 창을 열고, 결과는 api/adult 가 PortOne 에 직접 물어 확인·저장한다.
     키가 아직 없으면 화면을 보여 주는 시연용(생년월일 입력)만 된다. 인증은 1년 동안 유지한다. */
  const ADULT_MS = 365 * 864e5;
  let adultAt = null;   /* 서버에 적힌 인증 시각(ms) */
  const demoKey = () => 'adult_demo_' + ((session.get() || {}).id || '');
  async function loadAdult() {
    adultAt = null;
    if (!cfg.url || !session.get()) return;
    try {
      const rows = await api('/rest/v1/adult_verifications?select=verified_at&user_id=eq.' + encodeURIComponent(session.get().id), { auth: true });
      if (rows && rows[0]) adultAt = Date.parse(rows[0].verified_at);
    } catch (e) { /* 표가 아직 없거나 못 읽으면 인증 전으로 본다 */ }
  }
  G.adultOk = () => {
    if (!session.get()) return false;
    if (adultAt && Date.now() - adultAt < ADULT_MS) return true;
    if (cfg.portone) return false;   /* 진짜 인증이 켜지면 시연용 기록은 쓰지 않는다 */
    const d = store.get(demoKey(), null);
    return !!d && Date.now() - d.at < ADULT_MS;
  };
  const backTo = (ref) => (ref ? '#/goods/' + ref : '#/goods');

  G.pages.adult = (ref) => {
    ref = ref && /^[a-z0-9-]+$/.test(ref) ? ref : '';
    if (!session.get()) {
      store.set('after', '#/adult/' + ref);
      return `<div class="svc narrow">${G.head('성인 인증', '술은 성인 인증을 마친 회원만 살 수 있어요. 먼저 로그인해 주세요.')}<div class="stack"><a class="cta" href="#/login">로그인</a><a class="cta line" href="#/signup">회원가입</a></div></div>`;
    }
    if (G.adultOk()) return `<div class="svc narrow">${G.head('성인 인증을 마쳤어요', '1년 동안 다시 인증하지 않아도 돼요.')}<div class="stack"><a class="cta" href="${backTo(ref)}">상품으로 돌아가기</a></div></div>`;
    const real = !!cfg.portone;
    return `<div class="svc narrow">${back(backTo(ref), '상품')}${G.head('성인 인증', '하향주는 술이라 19세 이상만 살 수 있어요. 한 번 인증하면 1년 동안 유지돼요.')}
    <div class="panel"><p class="gd-adult small"><span class="gd-19" aria-label="19세 이상">19</span>19세 미만 미성년자에게 판매할 수 없습니다.</p>
      <div class="btns"><button class="cta" data-act="adultPass" data-ref="${esc(ref)}" ${real ? '' : 'disabled'}>휴대폰 본인인증${real ? '하기' : ' · 연결 준비 중'}</button></div>
      ${real ? '<p class="fine">통신사 본인확인(PASS·문자)으로 생년월일만 확인해요. 이름·전화번호·생년월일은 저장하지 않고, 인증한 날짜만 남겨요.</p>' : `
      <p class="or"><span>시연용 확인</span></p>
      <form id="adultForm" class="form" data-ref="${esc(ref)}">
        <label>생년월일<input name="birth" type="date" min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" required></label>
        <label class="check"><input type="checkbox" required> 본인의 생년월일이 맞아요</label>
        <button class="cta">시연용으로 확인하기</button>
      </form>
      <p class="fine">휴대폰 본인인증을 연결하기 전이라 생년월일로만 확인하는 시연 화면이에요. 생년월일은 저장하지 않아요.</p>`}</div></div>`;
  };

  /* 시연용: 생년월일(청소년보호법 연 나이 기준) */
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.id !== 'adultForm' || cfg.portone) return;
    e.preventDefault();
    const y = Number(String(new FormData(f).get('birth')).slice(0, 4));
    if (!(y > 1900 && new Date().getFullYear() - y >= 19)) { toast('19세 미만은 살 수 없어요'); return; }
    store.set(demoKey(), { at: Date.now() });
    toast('성인 인증을 마쳤어요 (시연용)');
    location.hash = backTo(f.dataset.ref);
  });

  /* 진짜: PortOne 창을 열고, 끝나면 인증 번호만 api/adult 로 보낸다 */
  let sdk;
  const loadSdk = () => sdk || (sdk = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.portone.io/v2/browser-sdk.js';
    s.onload = () => ok(window.PortOne);
    s.onerror = () => { sdk = null; no(new Error('본인인증 창을 불러오지 못했어요')); };
    document.head.appendChild(s);
  }));
  async function finishAdult(id) {
    await api('/auth/v1/user', { auth: true });   /* 로그인 토큰이 낡았으면 여기서 새로 받는다 */
    const res = await fetch('api/adult', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.get().access }, body: JSON.stringify({ id }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || '성인 인증을 마치지 못했어요');
    await loadAdult();
    toast('성인 인증을 마쳤어요');
  }
  G.actions.adultPass = async (el) => {
    const ref = el.dataset.ref || '';
    el.disabled = true;
    try {
      const PortOne = await loadSdk();
      const id = 'iv-' + crypto.randomUUID();
      store.set('adult_back', ref);
      /* 휴대폰에서는 창 대신 페이지가 넘어갔다가 redirectUrl 로 돌아온다(start 에서 마무리) */
      const r = await PortOne.requestIdentityVerification({ storeId: cfg.portone.storeId, channelKey: cfg.portone.channelKey, identityVerificationId: id, redirectUrl: here(),
        bypass: { inicisUnified: { flgFixedUser: 'N' } } });   /* KG이니시스 통합인증은 이 값이 꼭 있어야 한다(N: 고객이 직접 입력) */
      if (!r || r.code) throw new Error((r && r.message) || '본인인증을 마치지 않았어요');
      await finishAdult(id);
      location.hash = backTo(ref);
    } catch (e) { toast(e.message); el.disabled = false; }
  };
  /* 휴대폰 본인인증에서 페이지째 돌아온 경우 */
  async function fromAdultRedirect() {
    const q = new URLSearchParams(location.search);
    const id = q.get('identityVerificationId');
    if (!id) return;
    history.replaceState(null, '', location.pathname + location.hash);
    const ref = store.get('adult_back', '');
    if (q.get('code')) { toast(q.get('message') || '본인인증을 마치지 않았어요'); location.hash = '#/adult/' + ref; return; }
    try { await finishAdult(id); location.hash = backTo(ref); } catch (e) { toast(e.message); location.hash = '#/adult/' + ref; }
  }

  G.after.push((name) => { if (name === 'ask') fillAsks(); });

  async function loadProducts() {
    try { products = await api('/rest/v1/products?status=eq.published&select=*&order=created_at.desc'); dbOk = true; } catch (e) { products = []; }
    /* 같은 때 올린 상품은 사용자 웹 시안 순서(data.js)대로, 새로 올린 상품은 맨 앞에 */
    const at = (p) => { const i = D.products.findIndex((x) => x.id === p.id); return i < 0 ? -1 : i; };
    products = products.map((p, i) => [p, i]).sort((a, b) => (a[0].created_at === b[0].created_at ? at(a[0]) - at(b[0]) : a[1] - b[1])).map(([p]) => p);
  }

  /* ── 클래스·홍보물 ── 운영 매니저 웹에서 게시한 것만 보여 준다(id가 gm- 로 시작) */
  let posts = [];
  const examples = D.classes;
  async function loadClasses() {
    let rows = [];
    const taken = {};
    try { rows = await api('/rest/v1/classes?status=eq.published&id=like.gm-*&select=*&order=starts_at'); } catch (e) { /* 못 받으면 예시만 */ }
    /* 남은 자리: 개인정보 없이 신청 인원 합계만 받는다 */
    try { (await api('/rest/v1/rpc/public_counts', { method: 'POST', body: {} })).forEach((r) => { if (r.kind === 'class') taken[r.id] = r.n; }); } catch (e) { /* 모르면 남은 자리를 안 보여 준다 */ }
    const real = rows.filter((r) => D.items.some((h) => h.id === r.item_id)).map((r) => ({
      id: r.id, item: r.item_id, name: r.title, intro: r.activity, points: String(r.note || '').split('\n').filter(Boolean),
      startsAt: r.starts_at, minutes: r.duration_min, place: r.place, price: r.price, capacity: r.capacity, takeaway: r.takeaway,
      left: r.capacity && r.id in taken ? Math.max(0, r.capacity - taken[r.id]) : null
    }));
    D.classes = real.concat(examples.filter((c) => !real.some((x) => x.item === c.item)));
  }
  async function loadPosts() {
    try { posts = await api('/rest/v1/rpc/published_posts', { method: 'POST', body: {} }); } catch (e) { posts = []; }
  }
  const postHtml = (p) => {
    const b = p.body || {};
    return `<div class="slides">${(b.slides || []).map((x) => `<div class="slide"><b>${esc(x.h)}</b><p class="pre">${esc(x.t)}</p></div>`).join('')}</div><p class="pre">${esc(b.post || '')}</p>`;
  };
  const newsTile = (p) => {
    const h = D.items.find((x) => x.id === (p.body || {}).item);
    return `<a href="#/news/${esc(p.id)}">${h ? G.motif(h.id) : ''}<span class="t">${esc((p.body || {}).title)}</span><span class="m">소식 · ${esc(String(p.created_at).slice(0, 10))}</span></a>`;
  };
  const related = (ref) => {
    const list = posts.filter((p) => (p.body || {}).ref === ref);
    return list.length ? `<div class="svc">${list.map((p) => `<h3 class="part">카드뉴스</h3>${postHtml(p)}`).join('')}</div>` : '';
  };

  G.pages.apply = (id) => {
    const c = D.classes.find((x) => x.id === id);
    if (!c || c.example || c.left === 0 || (c.startsAt && new Date(c.startsAt) < new Date())) return G.pages.missing();
    if (!session.get()) {
      store.set('after', '#/apply/' + id);
      return `<h1>로그인하면 신청할 수 있어요</h1><div class="stack"><a class="btn red wide" href="#/login">로그인 · 회원가입</a></div>`;
    }
    return `${back('#/classes/' + esc(id), '클래스')}<h1>클래스 신청</h1><div class="box"><b>${esc(c.name)}</b></div>
    <form id="applyForm" class="form" data-id="${esc(c.id)}">
      <label>인원<input name="people" type="number" min="1" max="${Math.min(10, c.left == null ? 10 : c.left)}" value="1" required></label>
      <label>이름<input name="name" maxlength="40" autocomplete="name" required></label>
      <label>연락처<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc((myProfile && myProfile.phone) || '')}" required></label>
      <label>남길 말 (선택)<input name="message" maxlength="500"></label>
      <p class="sub">클래스 안내와 연락을 위해 이름·연락처를 저장하고, 담당 직원만 봐요. 담당자가 연락해서 확정해요. 결제는 아직 받지 않아요.</p>
      <label class="check"><input type="checkbox" required> 위 내용에 동의해요</label>
      <button class="btn red wide">신청하기</button>
    </form>`;
  };
  /* ── 마이페이지 (v48 의 오른쪽 서랍) ── 신청한 클래스 · 들은 클래스 · 주문한 굿즈 */
  let mpTab = 'upcoming';
  const mp = () => $('#mypage');
  const md = (v) => esc(String(v).slice(5, 10).replace('-', '.'));
  const seoulWhen = (v) => new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const EMPTY = {
    upcoming: '아직 신청한 클래스가 없어요.<br><a href="#/classes">원데이 클래스 보러 가기</a>',
    attended: '다녀온 클래스가 여기에 쌓여요.<br>담당자가 참여 완료로 바꾸면 후기를 남길 수 있어요.',
    order: '아직 주문한 굿즈가 없어요.<br><a href="#/goods">굿즈샵 보러 가기</a>'
  };
  function appRec(a) {
    const c = a.classes || {}, gone = a.status === 'canceled', rv = myReviews.find((r) => r.application_id === a.id);
    let acts = '';
    if (ACTIVE_APP.includes(a.status)) acts = `<button type="button" data-mp="cancelApply" data-id="${esc(a.id)}">신청 취소</button><a href="#/ask/class/${esc(a.class_id)}">이 클래스 문의하기</a>`;
    if (a.status === 'attended' && !rv) acts = `<button type="button" data-mp="review" data-id="${esc(a.id)}">후기 남기기</button>`;
    return `<div class="rec${gone ? ' gone' : ''}" data-rid="${esc(a.id)}"><span class="k">원데이 클래스 · ${md(a.created_at)} 신청</span><span class="st${a.status === 'attended' ? ' on' : gone ? ' off' : ''}">${APPLY[a.status] || esc(a.status)}</span>
      <h4>${esc(c.title || '클래스')}</h4><p>${c.starts_at ? esc(seoulWhen(c.starts_at)) : '날짜 미정'} · ${a.people}명${c.place ? ' · ' + esc(c.place) : ''}${a.status === 'applied' ? ' · 담당자가 연락드려요' : ''}</p>
      ${rv ? `<blockquote>${esc(rv.body)}</blockquote>` : ''}${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
  }
  function orderRec(o) {
    const gone = ['canceled', 'refunded'].includes(o.status);
    return `<div class="rec${gone ? ' gone' : ''}"><span class="k">굿즈 · ${md(o.created_at)} 주문</span><span class="st${o.status === 'delivered' ? ' on' : gone ? ' off' : ''}">${STATUS[o.status] || esc(o.status)}</span>
      <h4>${esc((o.products && o.products.title) || '굿즈')}</h4><p>${o.option_label ? esc(o.option_label) + (o.engrave_text ? ` ‘${esc(o.engrave_text)}’` : '') + ' · ' : ''}${o.qty}개 · ${won(o.amount)}${o.tracking_no ? ' · ' + esc((o.courier || '') + ' ' + o.tracking_no) : ''}${o.status === 'ordered' ? ' · 담당자가 연락드려요' : ''}</p>${flowBar(o)}
      <div class="acts">${o.status === 'ordered' ? `<button type="button" data-mp="cancelOrder" data-id="${esc(o.id)}">주문 취소</button>` : ''}<a href="#/ask/shipping/${esc(o.id)}">이 주문 문의하기</a></div></div>`;
  }
  function paintMy() {
    const d = mp();
    if (!d) return;
    const apps = myApps || [], orders = myOrders || [];
    const c = { upcoming: apps.filter((a) => ACTIVE_APP.includes(a.status)).length, attended: apps.filter((a) => a.status === 'attended').length, order: orders.filter((o) => !['canceled', 'refunded'].includes(o.status)).length };
    Object.keys(c).forEach((k) => { $('#c-' + k).textContent = c[k]; });
    d.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === mpTab)));
    $('#mp-who').textContent = (myProfile && myProfile.nickname ? myProfile.nickname + ' · ' : '') + ((session.get() || {}).email || '');
    if (!myApps || !myOrders) { $('#mp-list').innerHTML = ulimiAlley.html('신청·주문 내역을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp'); return; }
    const list = mpTab === 'order' ? orders.map(orderRec) : apps.filter((a) => (mpTab === 'attended') === (a.status === 'attended')).map(appRec);
    $('#mp-list').innerHTML = list.length ? list.join('') : `<div class="mp-empty">${EMPTY[mpTab]}</div>`;
  }
  function openMy(tab) {
    if (!session.get()) { location.hash = '#/login'; return; }
    if (tab) mpTab = tab;
    paintMy();
    if (!mp().open) mp().showModal();
    loadMine();
  }
  async function loadMine() {
    if (!session.get()) return;
    /* 직원 계정은 모든 신청·주문을 읽을 수 있어서 내 것만 고른다 */
    const mine = 'user_id=eq.' + encodeURIComponent(session.get().id) + '&order=created_at.desc';
    const [apps, orders, reviews] = await Promise.all([
      api('/rest/v1/applications?select=id,class_id,people,status,created_at,classes(title,starts_at,place)&' + mine, { auth: true }).catch(() => []),
      api('/rest/v1/orders?select=*,products(title)&' + mine, { auth: true }).catch((e) => { toast(e.message); return []; }),
      api('/rest/v1/reviews?select=application_id,body&' + mine, { auth: true }).catch(() => [])
    ]);
    myApps = apps; myOrders = orders; myReviews = reviews;
    if (myProfile === undefined) await loadProfile();
    header();
    paintMy();
  }
  const mpBox = mp();
  if (mpBox) {
    $('#my-btn').addEventListener('click', () => openMy());
    mpBox.addEventListener('click', async (e) => {
      if (e.target === mpBox || e.target.closest('[data-mp-close]') || e.target.closest('a[href^="#/"]')) return mpBox.close();
      const tb = e.target.closest('[data-tab]');
      if (tb) { mpTab = tb.dataset.tab; return paintMy(); }
      const b = e.target.closest('[data-mp]');
      if (!b) return;
      const id = b.dataset.id, act = b.dataset.mp;
      if (act === 'logout') { mpBox.close(); return G.actions.logout(); }
      if (act === 'review') {
        const box = document.createElement('textarea');
        box.placeholder = '어땠나요? 한두 줄이면 충분해요';
        box.maxLength = 300;
        box.setAttribute('aria-label', '후기');
        const ok = document.createElement('button');
        ok.type = 'button'; ok.textContent = '후기 저장'; ok.dataset.mp = 'saveReview'; ok.dataset.id = id;
        b.parentElement.replaceChildren(ok);
        ok.parentElement.before(box);
        return box.focus();
      }
      b.disabled = true;
      try {
        if (act === 'cancelApply') {
          if (!window.confirm('클래스 신청을 취소할까요?')) { b.disabled = false; return; }
          await api('/rest/v1/applications?id=eq.' + encodeURIComponent(id), { method: 'PATCH', auth: true, headers: { Prefer: 'return=minimal' }, body: { status: 'canceled' } });
          toast('신청을 취소했어요');
          await loadClasses();
          G.render(false);
        }
        if (act === 'cancelOrder') {
          if (!window.confirm('주문을 취소할까요?')) { b.disabled = false; return; }
          await api('/rest/v1/rpc/cancel_order', { method: 'POST', auth: true, body: { p_id: id } });
          toast('주문을 취소했어요');
        }
        if (act === 'saveReview') {
          const body = (b.closest('.rec').querySelector('textarea').value || '').trim();
          if (!body) { toast('후기를 적어 주세요'); b.disabled = false; return; }
          await api('/rest/v1/reviews', { method: 'POST', auth: true, headers: { Prefer: 'return=minimal' }, body: { application_id: id, user_id: session.get().id, body } });
          toast('후기를 남겼어요');
        }
      } catch (err) { toast(err.message); b.disabled = false; return; }
      loadMine();
    });
  }

  async function enter() {
    myProfile = undefined;
    await loadProfile();
    /* 처음 로그인(가입 마무리 전)이면 가던 곳은 남겨 두고 먼저 '가입 마무리'로 */
    const next = myProfile === null ? '#/welcome' : store.get('after', '#/orders');
    if (myProfile !== null) store.set('after', '#/orders');
    loadMine();
    await loadAdult();
    if (location.hash === next) G.render(false); else location.hash = next;
  }

  Object.assign(G.actions, {
    async cancelApply(el) {
      if (!window.confirm('클래스 신청을 취소할까요?')) return;
      el.disabled = true;
      try {
        await api('/rest/v1/applications?id=eq.' + encodeURIComponent(el.dataset.id), { method: 'PATCH', auth: true, headers: { Prefer: 'return=minimal' }, body: { status: 'canceled' } });
        toast('신청을 취소했어요');
        await loadClasses();
      } catch (e) { toast(e.message); }
      loadMine();
      G.render(false);
    },
    oauth(el) {
      location.href = cfg.url + '/auth/v1/authorize?provider=' + encodeURIComponent(el.dataset.provider) + '&redirect_to=' + encodeURIComponent(here());
    },
    logout() { session.set(null); myOrders = null; myApps = null; myReviews = []; myProfile = undefined; adultAt = null; header(); location.hash = '#/'; },
    async findAddr(el) {
      const f = el.closest('form');
      try { await postcode(); } catch (e) { toast(e.message); return; }
      new daum.Postcode({
        oncomplete(d) {
          f.zipcode.value = d.zonecode;
          f.address.value = d.roadAddress || d.jibunAddress;
          f.address_detail.focus();
        }
      }).open();
    },
    async cancelOrder(el) {
      try { await api('/rest/v1/rpc/cancel_order', { method: 'POST', auth: true, body: { p_id: el.dataset.id } }); toast('주문을 취소했어요'); }
      catch (e) { toast(e.message); }
      loadMine();
    }
  });

  /* 내 주문은 열 때마다 새로 받는다 (매니저가 바꾼 상태가 보이게) */

  document.addEventListener('submit', async (e) => {
    const f = e.target;
    if (!['orderForm', 'loginForm', 'askForm', 'applyForm', 'forgotForm', 'resetForm', 'profileForm'].includes(f.id)) return;
    e.preventDefault();
    const fd = new FormData(f);
    const button = e.submitter || f.querySelector('button');
    button.disabled = true;
    try {
      if (f.id === 'loginForm') {
        const body = { email: String(fd.get('email')).trim(), password: String(fd.get('password')) };
        if (button.value === 'signup') {
          if (fd.get('password') !== fd.get('again')) { toast('두 비밀번호가 달라요'); button.disabled = false; return; }
          const data = await api('/auth/v1/signup?redirect_to=' + encodeURIComponent(here()), { method: 'POST', body });
          /* 이미 가입된 메일이면 Supabase 는 메일을 보내지 않고 빈 identities 를 돌려준다 */
          if (!data.access_token && Array.isArray(data.identities) && !data.identities.length) {
            toast('이미 가입된 메일이에요. 로그인하거나 비밀번호 찾기를 해 주세요');
            button.disabled = false;
            return;
          }
          if (!data.access_token) {
            f.outerHTML = `<p class="plain"><b>${esc(body.email)}</b> 로 인증 메일을 보냈어요.<br>메일의 <b>[이메일 인증하기]</b> 버튼을 누르면 가입을 마무리하는 화면으로 넘어가요.<br><small>메일이 안 보이면 스팸함도 확인해 주세요.</small></p>`;
            return;
          }
          keep(data);
        } else {
          await token('password', body);
        }
        enter();
      } else if (f.id === 'profileForm') {
        const v = (k) => String(fd.get(k) || '').trim() || null;
        const row = { nickname: v('nickname'), phone: v('phone'), zipcode: v('zipcode'), address: v('address'), address_detail: v('address_detail') };
        const personal = row.phone || row.zipcode || row.address || row.address_detail;
        if (!row.nickname) { toast('닉네임을 적어 주세요'); button.disabled = false; return; }
        if (personal && !fd.get('agree')) { toast('연락처·주소를 저장하려면 동의에 체크해 주세요'); button.disabled = false; return; }
        if ((row.zipcode || row.address) && !(row.zipcode && row.address)) { toast('우편번호와 주소를 같이 적어 주세요'); button.disabled = false; return; }
        row.agreed_at = personal ? (myProfile && myProfile.agreed_at) || new Date().toISOString() : null;
        row.updated_at = new Date().toISOString();
        const mine = 'user_id=eq.' + encodeURIComponent(session.get().id);
        const saved = myProfile
          ? await api('/rest/v1/profiles?' + mine, { method: 'PATCH', auth: true, headers: { Prefer: 'return=representation' }, body: row })
          : await api('/rest/v1/profiles', { method: 'POST', auth: true, headers: { Prefer: 'return=representation' }, body: { user_id: session.get().id, ...row } });
        myProfile = saved[0];
        if (f.dataset.first) {
          toast('가입을 마쳤어요. 반가워요, ' + myProfile.nickname + '님');
          const next = store.get('after', '#/orders');
          store.set('after', '#/orders');
          location.hash = next === '#/orders' ? '#/' : next;
        } else {
          toast('내 정보를 저장했어요');
          button.disabled = false;
        }
      } else if (f.id === 'forgotForm') {
        await api('/auth/v1/recover?redirect_to=' + encodeURIComponent(here()), { method: 'POST', body: { email: String(fd.get('email')).trim() } });
        f.outerHTML = '<p class="plain"><b>메일을 보냈어요.</b><br>메일함의 링크를 누르면 새 비밀번호를 정할 수 있어요.</p>';
      } else if (f.id === 'resetForm') {
        if (fd.get('password') !== fd.get('again')) { toast('두 비밀번호가 달라요'); button.disabled = false; return; }
        await api('/auth/v1/user', { method: 'PUT', auth: true, body: { password: String(fd.get('password')) } });
        toast('비밀번호를 바꿨어요');
        location.hash = '#/';
      } else if (f.id === 'applyForm') {
        await api('/rest/v1/applications', {
          method: 'POST', auth: true, headers: { Prefer: 'return=minimal' },
          body: {
            class_id: f.dataset.id, user_id: session.get().id, people: Number(fd.get('people')),
            name: String(fd.get('name')).trim(), phone: String(fd.get('phone')).trim(), message: String(fd.get('message')).trim() || null
          }
        });
        toast('신청했어요. 담당자가 연락드려요');
        await loadClasses();
        myOrders = null;
        location.hash = '#/orders';
      } else if (f.id === 'askForm') {
        const body = String(fd.get('body')).trim();
        if (!body || body === f.dataset.prefix.trim()) { toast('문의 내용을 적어 주세요'); button.disabled = false; return; }
        await api('/rest/v1/inquiries', {
          method: 'POST', auth: true, headers: { Prefer: 'return=minimal' },
          body: { user_id: session.get().id, category: fd.get('category'), body, order_id: f.dataset.order || null }
        });
        toast('문의를 보냈어요');
        f.reset();
        button.disabled = false;
        fillAsks();
      } else {
        const pickMemo = String(fd.get('memo_pick') || '');
        const made = await api('/rest/v1/orders?select=*,products(title)', {
          method: 'POST', auth: true, headers: { Prefer: 'return=representation' },
          body: {
            user_id: session.get().id, product_id: f.dataset.id, qty: Number(fd.get('qty')),
            receiver: String(fd.get('receiver')).trim(), phone: String(fd.get('phone')).trim(), zipcode: String(fd.get('zipcode')).trim(),
            address: [fd.get('address'), fd.get('address_detail')].map((x) => String(x || '').trim()).filter(Boolean).join(' '),
            memo: (pickMemo === 'direct' ? String(fd.get('memo') || '').trim() : pickMemo) || null,
            ...(fd.get('option_label') ? { option_label: String(fd.get('option_label')), engrave_text: String(fd.get('engrave_text') || '').trim() || null, option_agreed: !!fd.get('option_agreed') } : {})
          }
        });
        myOrders = null;
        lastOrder = Array.isArray(made) && made[0] ? made[0] : null;
        if (lastOrder) store.set('opt_' + f.dataset.id, {});   /* 다음 주문은 처음부터 고른다 */
        location.hash = lastOrder ? '#/done/' + lastOrder.id : '#/orders';
      }
    } catch (err) {
      toast(err.message);
      button.disabled = false;
    }
  });

  /* 카카오 로그인이나 메일 확인 뒤에 돌아오면 주소에 토큰이 붙어 온다 */
  async function fromRedirect() {
    /* 간편 로그인을 취소했거나 메일 인증 링크가 만료되면 #error=… 로 돌아온다 */
    if (/^#error/.test(location.hash) || /[?&]error=/.test(location.search)) {
      const q = new URLSearchParams(location.hash.slice(1) || location.search.slice(1));
      history.replaceState(null, '', location.pathname + '#/login');
      toast(/expired/.test(q.get('error_code') || q.get('error_description') || '') ? '인증 링크가 만료됐어요. 다시 가입하거나 로그인해 주세요' : '로그인하지 못했어요. 다시 해 주세요');
      return false;
    }
    if (!location.hash.startsWith('#access_token=')) return false;
    const q = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + '#/');
    session.set({ access: q.get('access_token'), refresh: q.get('refresh_token') });
    try {
      const user = await api('/auth/v1/user', { auth: true });
      session.set({ ...session.get(), id: user.id, email: user.email });
    } catch (e) { session.set(null); toast('로그인하지 못했어요'); return false; }
    if (q.get('type') === 'recovery') store.set('after', '#/reset');   /* 비밀번호 찾기 메일의 링크 */
    return true;
  }

  async function start() {
    header();   /* 저장된 로그인이 있으면 처음부터 '마이'를 보인다 */
    try {
      const res = await fetch('api/config');
      if (res.ok) cfg = { ...cfg, ...(await res.json()) };
    } catch (e) { /* 서버 함수가 없으면 둘러보기만 */ }
    if (cfg.url) {
      const back_ = await fromRedirect();
      try { external = (await api('/auth/v1/settings')).external || {}; } catch (e) { external = {}; }
      await Promise.all([loadProducts(), loadClasses(), loadPosts()]);
      goodsReady = true;
      header();
      if (back_) return enter();
      if (session.get()) {
        await loadProfile();
        if (myProfile === null && !['#/welcome', '#/reset'].includes(location.hash)) location.hash = '#/welcome';
      }
      loadMine();   /* 오른쪽 위 숫자 */
      await loadAdult();
      if (session.get()) await fromAdultRedirect();
    }
    goodsReady = true;   /* DB 주소가 없거나 못 읽었으면 예전 시안 화면으로 */
    G.render(false);
  }
  if (/^#\/(goods|items)/.test(location.hash)) G.render(false);   /* app.js 가 먼저 그린 시안 화면을 바로 '불러오는 중'으로 */
  start();
})();
