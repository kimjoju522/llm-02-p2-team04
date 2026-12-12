/* 공명 사용자 웹. 서버 없이 도는 정적 화면. 화면 주소는 #/ 뒤에 붙는다. */
(function () {
  'use strict';
  const D = window.DATA;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const item = (id) => D.items.find((x) => x.id === id);
  const day = (s) => { const [, m, d] = s.split('-').map(Number); return m + '월 ' + d + '일'; };

  const store = {
    get(k, f) { try { return JSON.parse(localStorage.getItem('gm_user_' + k)) ?? f; } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem('gm_user_' + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } }
  };

  let toastTimer;
  function toast(m) {
    const t = $('#toast');
    t.textContent = m;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
  }

  /* 종목마다: 한자, 흑백 전시 사진, 선 무늬. 사진은 대구 공명인의 작품이 아니라 같은 종류의 '유형 예시'(e뮤지엄, 공공누리 제1유형) */
  const ART = {
    jogakjang: { img: 'jogak', hj: '彫刻匠', work: '청동 은입사 봉황문 향합', from: '국립중앙박물관', line: '<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="24"/><path d="M50 12v14M50 74v14M12 50h14M74 50h14M23 23l10 10M67 67l10 10M77 23L67 33M33 67L23 77"/>' },
    somokjang: { img: 'somok', hj: '小木匠', work: '반닫이', from: '국립중앙박물관', line: '<path d="M12 30h46v18h30v40H42V70H12z"/><path d="M58 30v18M42 70V48h16"/>' },
    changhojang: { img: 'changho', hj: '窓戶匠', work: '함남고원 양천사 대웅전 꽃살문', from: '국립중앙박물관', line: '<rect x="14" y="8" width="72" height="84"/><path d="M38 8v84M62 8v84M14 30h72M14 50h72M14 70h72"/>' },
    dancheongjang: { img: 'dancheong', hj: '丹靑匠', work: '서까래 단청문양', from: '국립민속박물관', line: '<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="27"/><circle cx="50" cy="50" r="13"/><path d="M50 10v80M10 50h80M22 22l56 56M78 22L22 78"/>' },
    daegojang: { img: 'daego', hj: '大鼓匠', work: '개량용고', from: '국립국악원', line: '<ellipse cx="50" cy="24" rx="36" ry="12"/><path d="M14 24v52c0 7 16 12 36 12s36-5 36-12V24"/><path d="M26 40v40M38 44v42M50 45v43M62 44v42M74 40v40"/>' },
    mopiljang: { img: 'mopil', hj: '毛筆匠', work: '붓', from: '울주민속박물관', line: '<path d="M50 6v52"/><path d="M43 58h14l-2 12c-1 10-3 18-5 24c-2-6-4-14-5-24z"/><path d="M44 12h12"/>' },
    hahyangju: { img: 'hahyang', hj: '荷香酒', work: '술춘 (술 담는 그릇)', from: '울주민속박물관', line: '<path d="M40 8h20v10c16 8 24 22 24 38c0 22-14 36-34 36S16 78 16 56c0-16 8-30 24-38z"/><path d="M40 18h20M22 48h56"/>' }
  };
  const photo = (h) => `design/${ART[h.id].img}.webp`;
  const credit = (h) => `유형 예시 · ${ART[h.id].work} · ${ART[h.id].from} 소장 · 공공누리 제1유형`;
  const motif = (id) => `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${(ART[id] || {}).line || ''}</svg>`;
  const glyph = (h, big) => `<span class="glyph${big ? ' big' : ''}" aria-hidden="true">${h.glyph}</span>`;
  const head = (title, sub) => `<div class="svc-head"><h2>${title}${sub ? `<small>${sub}</small>` : ''}</h2></div>`;
  const won = (n) => n.toLocaleString('ko-KR') + '원';

  const isPast = (c) => c.startsAt && new Date(c.startsAt) < new Date();
  const seoul = (v, o) => new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', ...o });
  const when = (v) => seoul(v, { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const classRow = (c) => {
    const h = item(c.item);
    const tag = c.example ? '예시' : isPast(c) ? '지난 회차' : '모집';
    const dt = c.startsAt
      ? `${seoul(c.startsAt, { month: 'numeric', day: 'numeric', weekday: 'short' })}<small>${seoul(c.startsAt, { hour: 'numeric', minute: '2-digit' })}</small>`
      : esc(h.name);
    return `<li><a href="#/classes/${esc(c.id)}"${c.startsAt ? '' : ' class="soon"'}><span class="dt">${dt}</span>
      <span class="nm"><b>${esc(c.name)}</b><span>${esc(h.one)}</span></span><span class="pl">${esc(c.place || '')}</span>
      <span class="seat">${c.capacity ? '정원 ' + c.capacity + '명' : ''}</span><span class="pr">${c.price != null ? won(c.price) : ''}</span><span class="go${tag === '모집' ? '' : ' off'}">${tag}</span></a></li>`;
  };
  const classList = (list) => `<ul class="cls">${list.map(classRow).join('')}</ul>`;
  /* 굿즈 한 칸. 사진이 없으면 종목의 선 무늬를 그린다 */
  const shopItem = (o) => `<a href="${o.href}"><div class="pic">${o.img ? `<img src="${o.img}" alt="${o.alt}">` : motif(o.id)}</div><p class="n">${o.tag ? `<span class="tag">${o.tag}</span>` : ''}${o.kicker}</p><h3>${o.name}</h3><p class="p">${o.price}</p></a>`;
  const goodsCard = (p) => shopItem({ href: `#/goods/${p.id}`, img: p.images[0], alt: esc(p.name), id: p.item, tag: '', kicker: `${esc(item(p.item).name)} 굿즈`, name: esc(p.name), price: '가격 미정' });
  const back = (href, label) => `<a class="back" href="${href}">‹ ${label}</a>`;
  /* 출처 글은 사진 상자 아래에 둔다 (좁은 화면에서 사진에 겹치지 않게) */
  const figure = (h) => `<figure class="dt-fig"><div class="dt-ph"><img src="${photo(h)}" alt="${esc(h.name)} 유형 예시 — ${esc(ART[h.id].work)}"></div><figcaption>${credit(h)}</figcaption></figure>`;

  /* 홍보물이 아직 없을 때 '인스타 모아 보기' 자리를 잡아 두는 예시 (v48 그대로) */
  const INSTA = [
    ['#/items/changhojang', '살을 짜 맞춰 만드는 한 뼘 창살', '창호장 · 클래스 홍보', 'changhojang'],
    ['#/items/dancheongjang', '다섯 색 단청을 책상 위에', '단청장 · 굿즈 홍보', 'dancheongjang'],
    ['#/items/mopiljang', '털을 골라 매는 내 붓 한 자루', '모필장 · 클래스 홍보', 'mopiljang'],
    ['past-life/', '나와 닮은 무형유산은?', '전생 테스트 홍보', 'jogakjang'],
    ['#/items/daegojang', '북통에 가죽을 메우는 두 시간', '대고장 · 클래스 홍보', 'daegojang'],
    ['#/items/somokjang', '못 없이 짜 맞춘 펜꽂이', '소목장 · 굿즈 홍보', 'somokjang']
  ];

  const pages = {
    /* v48 처음 화면: 소개 · 일곱 종목 · 인스타 모아 보기 */
    home() {
      const tiles = (window.GM.instaTiles && window.GM.instaTiles()) || INSTA.map(([href, t, m, id]) => `<a href="${href}">${motif(id)}<span class="t">${t}</span><span class="m">${m}</span></a>`).join('');
      return `<section class="home-sec about" aria-labelledby="about-h">
        <div><h2 id="about-h">장인은 가까이 있고,<br>만날 길이 여기 있습니다</h2></div>
        <div class="tx">
          <p>공명은 대구에서 무형유산을 이어가는 사람, 공명인의 공방으로 가는 길입니다. 전수교육관에서 이미 열리는 체험을 날짜와 남은 자리까지 한눈에 보고, 그 자리에서 신청합니다.</p>
          <p>공명인의 무늬와 솜씨를 옮긴 굿즈도 함께 둡니다. 둘러보는 데는 가입이 필요 없습니다. 로그인은 신청하거나 주문할 때만 합니다.</p>
          <p>다루는 종목은 조각장·소목장(국가무형유산), 창호장·단청장·대고장·모필장·하향주(대구광역시 무형유산) 일곱 가지입니다.</p>
        </div></section>
      <section class="home-sec" aria-labelledby="h7-h"><h2 id="h7-h">일곱 종목</h2><p class="sub">종목을 누르면 사진과 설명, 열리는 클래스와 굿즈를 볼 수 있습니다.</p>
        <div class="h7">${D.items.map((h) => { const c = D.classes.find((x) => x.item === h.id && x.startsAt); return `<button type="button" data-act="go" data-to="#/items/${h.id}" aria-label="${esc(h.name)} 소개 보기"><span class="hj" aria-hidden="true">${ART[h.id].hj}</span><span class="hp"><img src="${photo(h)}" alt="" loading="lazy"></span><b>${esc(h.name)}</b><small>${c ? seoul(c.startsAt, { month: 'numeric', day: 'numeric', weekday: 'short' }) + ' 클래스' : '클래스 날짜 미정'}</small></button>`; }).join('')}</div></section>
      <section class="home-sec" aria-labelledby="insta-h"><h2 id="insta-h">인스타 모아 보기</h2><p class="sub">매니저가 공명인에게 확인하고 올린 홍보물이 이곳에 모입니다.${window.GM.instaTiles && window.GM.instaTiles() ? '' : ' 지금 보이는 것은 자리를 잡아 둔 예시입니다.'}</p>
        <div class="insta">${tiles}</div></section>`;
    },

    items(id) {
      const h = item(id);
      if (!h) return pages.missing();
      const past = D.past.filter((p) => p.item === id);
      return `<figure class="room-ph"><img src="${photo(h)}" alt="${esc(h.name)} 유형 예시 — ${esc(ART[h.id].work)}"><figcaption>${credit(h)}</figcaption></figure>
      <div class="room-body"><article>
        ${back('#/', '처음으로')}<p class="lead">대구 무형유산</p><div class="room-head"><h2>${esc(h.name)}</h2><span class="hj">${ART[h.id].hj}</span></div><p class="room-k">${esc(h.one)}</p>
        <p class="desc">${esc(h.desc)}</p>
        ${makeAndKeep(h)}
        ${past.length ? `<section class="dt-sec"><h3>2026년에 열린 체험</h3><p>${past.map((p) => `${day(p.date)} 대구무형유산전수교육관 토요 무료 체험 (2026년)`).join('<br>')}<br><a href="${D.pastSource}" target="_blank" rel="noopener"><u>출처 보기</u></a></p></section>` : ''}
      </article><aside class="room-class"><a class="room-go" href="past-life/">전생 테스트 해 보기</a>
        ${h.alcohol ? '<p class="fine">술이라서 휴대폰 본인인증으로 19세 이상임을 확인한 분만 살 수 있어요.</p>' : ''}</aside></div>`;
    },

    classes(id) {
      if (id) {
        const c = D.classes.find((x) => x.id === id);
        if (!c) return pages.missing();
        const h = item(c.item);
        const facts = [['일정', c.startsAt && when(c.startsAt)], ['장소', c.place], ['걸리는 시간', c.minutes && c.minutes + '분'], ['정원', c.capacity && c.capacity + '명'], ['남은 자리', c.left != null && !isPast(c) && c.left + '명'], ['가격', c.price != null && won(c.price)], ['가져가는 것', c.takeaway]].filter((f) => f[1]);
        return `<div class="svc"><div class="dt-wrap"><article>
          ${back('#/classes', '원데이 클래스')}<p class="dt-k">${c.example ? '예시 클래스' : isPast(c) ? '지난 회차' : '모집'}</p>
          <h2>${esc(h.name)}의 솜씨,<br>내 손으로 만들기</h2><p class="dt-lede"><b>${esc(c.name)}</b></p><p class="dt-lede">${esc(c.intro)}</p>
          ${figure(h)}
          ${c.points.length ? `<section class="dt-sec"><h3>이런 점이 좋아요</h3><ol class="dt-steps">${c.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ol></section>` : ''}
        </article><aside class="panel">${c.example ? '<p class="plain">일정·장소·정원·가격은 아직 정해지지 않았어요.</p>' : `<dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`}
          <div class="btns">${c.example ? '<button class="cta" disabled>곧 열려요 · 신청 준비 중</button>' : isPast(c) ? '<button class="cta" disabled>지난 회차예요</button>' : c.left === 0 ? '<button class="cta" disabled>자리가 다 찼어요</button>' : `<a class="cta" href="#/apply/${esc(c.id)}">신청하기</a>`}<a class="cta line" href="#/ask/class/${esc(c.id)}">이 클래스 문의하기</a><a class="cta line" href="#/items/${h.id}">${esc(h.name)} 알아보기</a></div></aside></div></div>`;
      }
      return `<div class="svc">${head('원데이 클래스', `두 시간, 공명인의 공방에서 직접 만들고 들고 갑니다. 날짜와 남은 자리를 보고 고르세요. ${D.classes.some((c) => !c.example) ? '‘예시’ 표시는 화면을 보여 주는 보기예요.' : '아래는 화면을 보여 주는 예시예요.'}`)}<hr class="rule">
      <div class="topline">${classList(D.classes)}</div>
      <section class="dt-sec"><h3>2026년에 실제로 열린 체험</h3><p>대구무형유산전수교육관 토요 무료 체험이에요. 올해 일정은 끝났어요.</p>
      <p>${D.past.map((p) => `<a href="#/items/${p.item}">${day(p.date)} · <b>${esc(item(p.item).name)}</b></a>`).join('<br>')}<br><a href="${D.pastSource}" target="_blank" rel="noopener"><u>출처 보기</u></a></p></section></div>`;
    },

    /* live 는 shop.js 가 넘기는 DB 상품 카드, opt.ids 는 그 상품 번호(같은 상품 시안 카드는 빼려고), opt.sample 은 모두 기획 예시인지 */
    goods(id, live, opt = {}) {
      if (id) {
        const p = D.products.find((x) => x.id === id);
        if (!p) return pages.missing();
        if (window.GOODS_DETAIL && window.GOODS_DETAIL[id]) return detailPage(p, window.GOODS_DETAIL[id]);
        const h = item(p.item), liked = store.get('likes', []).includes(p.id);
        const cls = D.classes.find((c) => c.item === h.id);
        return `<div class="svc"><div class="dt-wrap"><article>${back('#/goods', '굿즈샵')}<div class="gallery">${p.images.map((src, i) => `<img src="${src}" alt="${esc(p.name)} 사진 ${i + 1}">`).join('')}</div></article>
        <aside class="panel"><p class="plain"><b>${esc(h.name)} 굿즈</b></p><h2 class="pname">${esc(p.name)}</h2><p class="plain"><b>${esc(p.hook)}</b><br>${esc(p.desc)}</p>
        <p class="plain boxed"><b>가격 미정</b><br>실제 상품과 모습이 다를 수 있어요.<br>결제를 열면 이렇게 낼 수 있게 할 예정이에요.<br>네이버페이 · 토스페이 · 카카오페이 · 카드</p>
        <div class="btns"><button class="cta" data-act="like" data-id="${p.id}" aria-pressed="${liked}">${liked ? '♥ 찜했어요' : '♡ 찜하기'}</button>
        <button class="cta" disabled>구매 준비 중</button>${cls ? `<a class="cta line" href="#/classes/${esc(cls.id)}">직접 만들어 보기</a>` : ''}<a class="cta line" href="#/ask/product/${p.id}">이 상품 문의하기</a></div></aside></div></div>`;
      }
      const rest = D.products.filter((p) => !(opt.ids || []).includes(p.id));
      const lead = '공명인의 무늬와 솜씨를 일상 물건으로 옮겼습니다.';
      return `${live ? `<div class="svc">${head('굿즈샵', lead + (opt.sample ? ' 아직은 기획 예시라 팔지 않아요.' : ''))}<div class="shop">${live}</div></div>` : ''}${rest.length ? `<div class="svc">${live ? '<h3 class="part">준비 중인 굿즈</h3>' : head('굿즈샵', lead + ' 아직은 기획 예시라 팔지 않아요.')}<div class="shop">${rest.map(goodsCard).join('')}</div>
      <p class="svc-note">다른 종목의 굿즈도 준비하고 있어요.</p></div>` : ''}`;
    },

    login() {
      return `<div class="svc narrow">${head('로그인 · 회원가입', '전생 테스트와 둘러보기는 그냥 할 수 있어요. 로그인은 신청·구매·문의할 때만 하면 돼요.')}
      <div class="panel"><div class="btns"><button class="cta line" disabled>카카오로 시작하기</button><button class="cta line" disabled>네이버로 시작하기</button><button class="cta line" disabled>이메일로 가입하기</button></div>
      <p class="fine">아직 연결 전이에요. 다음 단계에서 열려요.</p></div></div>`;
    },

    /* 전생 테스트는 past-life/ (오민주 테스트, 문항·결과는 Supabase quiz_types·quiz_questions). 예전 #/test 주소로 오면 그리로 보낸다 */
    test(step, code) {
      location.replace('past-life/' + (step === 'result' && item(code) ? '#' + code : ''));
      return '';
    },

    signup() { return pages.login(); },
    forgot() { return pages.login(); },
    reset() { return pages.login(); },
    welcome() { return pages.login(); },
    profile() { return pages.login(); },

    missing() {
      return `<div class="svc narrow">${head('없는 화면이에요')}<div class="stack"><a class="cta line" href="#/">처음으로</a></div></div>`;
    }
  };

  /* ── 굿즈 판매 페이지 ── 예진님 JSON(goods/detail.js)을 위에서 아래로 그대로 그린다.
     기획 예시 문구·보유자 사진 출처·19세 표시·과음 경고는 JSON에 있는 그대로 보인다(빼지 않는다). */
  const br = (s) => esc(s).replace(/\n/g, '<br>');
  function block(b) {
    if (b.type === 'heading') return `<h${Math.min(6, b.level + 2)} class="gd-h">${br(b.text)}</h${Math.min(6, b.level + 2)}>`;
    if (b.type === 'image') return `<figure class="gd-img"><img src="${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy"></figure>`;
    if (b.type === 'caption') return `<p class="gd-cap">${br(b.text)}</p>`;
    if (b.type === 'spec') return `<div class="gd-spec"><span>${br(b.label)}</span><b>${br(b.value)}</b></div>`;
    if (b.type === 'list') { const tag = b.ordered ? 'ol' : 'ul'; return `<${tag} class="gd-list">${b.items.map((i) => `<li>${br(i)}</li>`).join('')}</${tag}>`; }
    if (b.type === 'table') return `<table class="gd-table"><tbody>${b.rows.map((r) => Array.isArray(r)
      ? `<tr>${r.map((c) => `<td>${br(c)}</td>`).join('')}</tr>`
      : `<tr><th scope="row">${br(r.label)}</th><td>${br(r.value)}</td></tr>`).join('')}</tbody></table>`;
    const s = String(b.text || '');
    if (/^19\n/.test(s)) return `<p class="gd-adult"><span class="gd-19" aria-label="19세 이상">19</span>${br(s.slice(3))}</p>`;
    if (/^※ ?경고/.test(s)) return `<p class="gd-warn">${br(s)}</p>`;
    if (/기획 예시/.test(s)) return `<p class="gd-note">${br(s)}</p>`;
    return `<p>${br(s)}</p>`;
  }
  const blocks = (list) => (list || []).map(block).join('');
  function detailPage(p, d) {
    const h = item(p.item);
    const cls = D.classes.find((c) => c.item === h.id);
    const parts = Object.keys(d).filter((k) => !['id', 'page_title', 'product_name', 'source_html', 'header'].includes(k)).map((k) => {
      const s = d[k];
      if (Array.isArray(s)) return `<section class="gd-sec gd-foot">${blocks(s)}</section>`;
      return `<section class="gd-sec"><h3 class="gd-t">${br(s.title || '')}</h3>${blocks(s.content || s.sections)}</section>`;
    }).join('');
    return `<div class="svc"><div class="dt-wrap"><article>${back('#/goods', '굿즈샵')}
      <div class="gd">${`<header class="gd-top">${blocks(d.header)}</header>`}${parts}</div></article>
      <aside class="panel"><p class="dt-k">${esc(h.name)} · 굿즈</p><h2 class="pname">${esc(d.product_name)}</h2><p class="plain">${esc(p.hook)}</p>
      ${p.adult ? `<p class="gd-adult small"><span class="gd-19" aria-label="19세 이상">19</span>${window.GM.adultOk && window.GM.adultOk() ? '성인 인증을 마쳤어요.' : '성인 인증 후 구매할 수 있어요. 19세 미만에게는 팔지 않아요.'}</p>` : ''}
      <p class="plain boxed">이 페이지는 공명 프로젝트의 기획 예시이며, 실제 판매 상품이 아닙니다.</p>
      <div class="btns">${p.adult && !(window.GM.adultOk && window.GM.adultOk()) ? `<a class="cta" href="#/adult/${esc(p.id)}">성인 인증하고 구매하기</a>` : '<button class="cta" disabled>구매 준비 중</button>'}${cls ? `<a class="cta line" href="#/classes/${esc(cls.id)}">직접 만들어 보기</a>` : ''}<a class="cta line" href="#/ask/product/${esc(p.id)}">이 상품 문의하기</a></div></aside></div></div>`;
  }

  /* 종목 하나에 직접 만들어 보는 클래스와 곁에 두는 굿즈를 붙인다 */
  function makeAndKeep(h) {
    const classes = D.classes.filter((c) => c.item === h.id);
    /* DB를 읽었으면 DB 상품 카드만(shop.js, 없으면 '준비하고 있어요'), DB를 못 읽었을 때만 data.js 시안 카드 */
    const live = window.GM.goodsCards ? window.GM.goodsCards(h.id) : null;
    const cards = live != null ? live : D.products.filter((p) => p.item === h.id).map(goodsCard).join('');
    return `<section class="dt-sec" id="make"><h3>직접 만들어 보기 · 원데이 클래스</h3>${classes.length ? classList(classes) : '<p>클래스를 준비하고 있어요.</p>'}</section>
    <section class="dt-sec" id="keep"><h3>곁에 두기 · 굿즈</h3>${cards ? `<div class="shop">${cards}</div>` : `<div class="dt-wait"><b>${esc(h.keep)}</b>준비하고 있어요.</div>`}</section>`;
  }

  const actions = {
    go(el) { location.hash = el.dataset.to; },
    like(el) {
      const set = new Set(store.get('likes', []));
      set.has(el.dataset.id) ? set.delete(el.dataset.id) : set.add(el.dataset.id);
      store.set('likes', [...set]);
      render(false);
    }
  };

  /* 상단 '처음으로 / …' 줄에 쓰는 이름. 둘째 값은 상세 화면 이름 */
  const CRUMB = { classes: ['원데이 클래스', '클래스 상세'], goods: ['굿즈샵', '상품 상세'], items: ['일곱 종목'], order: ['주문서'], done: ['주문 완료'], orders: ['마이'], login: ['로그인'], signup: ['회원가입'], forgot: ['비밀번호 찾기'], reset: ['새 비밀번호'], welcome: ['가입 마무리'], profile: ['내 정보'], ask: ['문의하기'], adult: ['성인 인증'], news: ['인스타 모아 보기'], apply: ['클래스 신청'] };
  function render(moved) {
    const [page = '', a, b] = location.hash.replace(/^#\/?/, '').split('/');
    const name = page || 'home';
    const view = $('#view');
    view.innerHTML = (Object.hasOwn(pages, name) ? pages[name] : pages.missing)(a, b);
    /* 한옥 그림은 처음 화면에서만 보인다 */
    document.body.dataset.view = name;
    const crumb = CRUMB[name] && (a && CRUMB[name][1] ? `<a href="#/${name}">${CRUMB[name][0]}</a><span aria-hidden="true"> / </span>${CRUMB[name][1]}` : CRUMB[name][0]);
    $('#crumb-t').innerHTML = crumb || '';
    document.title = (crumb ? (a && CRUMB[name][1] ? CRUMB[name][1] : CRUMB[name][0]) : '사라지기 전에, 알려지게') + ' — 공명:共鳴';
    document.querySelectorAll('.menu a').forEach((t) => (t.dataset.tab === name ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')));
    if (moved) { window.scrollTo({ top: 0, behavior: 'instant' }); view.focus({ preventScroll: true }); }
    window.GM.after.forEach((f) => f(name, a, b));
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
  });
  window.addEventListener('hashchange', () => render(true));
  /* shop.js 가 화면과 동작을 더한다 */
  window.GM = { pages, actions, render, esc, item, glyph, motif, head, shopItem, back, toast, store, after: [] };
  if (!/^#\/goods/.test(location.hash)) render(false);   /* 굿즈 화면은 shop.js 가 바로 이어서 그린다 (시안 화면이 잠깐 보이지 않게) */
})();
