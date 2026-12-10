(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = 'https://wa.me/436608173307';

  // draft banner
  const draft = $('#draft');
  if (draft) {
    let gone = false;
    try { gone = sessionStorage.getItem('draft-off') === '1'; } catch (e) {}
    if (gone) draft.hidden = true;
    $('#draftx').addEventListener('click', () => {
      draft.hidden = true;
      try { sessionStorage.setItem('draft-off', '1'); } catch (e) {}
    });
  }

  // navigation
  const mb = $('.mb'), nav = $('#nav'), dd = $('.dd'), ddb = dd && $('button', dd);
  const setNav = o => { mb.setAttribute('aria-expanded', o); nav.classList.toggle('open', o); };
  const setDd = o => { dd.classList.toggle('open', o); ddb.setAttribute('aria-expanded', o); };
  mb.addEventListener('click', () => setNav(mb.getAttribute('aria-expanded') !== 'true'));
  ddb.addEventListener('click', () => setDd(!dd.classList.contains('open')));
  document.addEventListener('click', e => { if (!dd.contains(e.target)) setDd(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (dd.classList.contains('open')) { setDd(false); ddb.focus(); }
    else if (nav.classList.contains('open')) { setNav(false); mb.focus(); }
  });

  const hash = decodeURIComponent(location.hash.slice(1));

  // open a <details> addressed by the hash
  if (hash) { const d = document.getElementById(hash); if (d && d.tagName === 'DETAILS') d.open = true; }

  // price tabs
  const tabs = $$('[role=tab]');
  if (tabs.length) {
    const pick = (t, focus) => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        $('#' + x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', e => {
        const k = e.key; let n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % tabs.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); pick(tabs[n], true); }
      });
    });
    const t = hash && document.getElementById('tab-' + hash);
    if (t) pick(t);
  }

  // results filter
  const fb = $$('.flt button');
  if (fb.length) {
    const setF = f => {
      fb.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
      $$('[data-g]').forEach(g => { g.hidden = f !== 'all' && g.dataset.g !== f; });
    };
    fb.forEach(b => b.addEventListener('click', () => setF(b.dataset.f)));
    if (fb.some(b => b.dataset.f === hash)) setF(hash);
  }

  // lightbox
  const lb = $('#lb');
  if (lb && $('.zoom') && typeof lb.showModal === 'function') {
    const NOTES = {
      a: 'Клинические примеры из каталога AGNES Medical, не работы INNOMED. Результаты индивидуальны.',
      o: 'Работы INNOMED. Результаты индивидуальны и зависят от исходного состояния кожи.'
    };
    const lbb = $('#lbb'); let list = [], cur = 0, opener = null;
    const show = i => {
      cur = (i + list.length) % list.length;
      const z = list[cur];
      lbb.innerHTML = '';
      [...z.children].forEach(s => lbb.appendChild(s.cloneNode(true)));
      $$('img', lbb).forEach(im => { im.removeAttribute('loading'); im.removeAttribute('style'); });
      $('#lbt').textContent = z.dataset.t;
      $('#lbcap').textContent = z.dataset.c;
      $('#lbnote').textContent = NOTES[z.dataset.n];
    };
    $$('.zoom').forEach(z => z.addEventListener('click', () => {
      opener = z;
      list = $$('.zoom').filter(x => !x.closest('[hidden]'));
      show(list.indexOf(z)); lb.showModal(); $('#lbc').focus();
    }));
    $('#lbc').addEventListener('click', () => lb.close());
    $('#lbp').addEventListener('click', () => show(cur - 1));
    $('#lbn').addEventListener('click', () => show(cur + 1));
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1); });
    lb.addEventListener('close', () => { if (opener) opener.focus(); });
  }

  // booking form -> WhatsApp
  const form = $('#bk');
  if (form) {
    const wa = $('#wa'), st = $('#st');
    const msg = () => {
      const v = n => form.elements[n].value.trim();
      const rows = [['Имя', v('name')], ['Телефон', v('phone')], ['Процедура', v('proc')], ['Удобное время', v('time')], ['Комментарий', v('note')]];
      return 'Здравствуйте! Хочу записаться в InnoMed.\n' + rows.filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n');
    };
    const sync = () => { wa.href = WA + '?text=' + encodeURIComponent(msg()); };
    form.addEventListener('input', sync); form.addEventListener('change', sync);
    form.addEventListener('submit', e => e.preventDefault());
    sync();
    $('#cp').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(msg()); st.textContent = 'Текст скопирован — вставьте его в WhatsApp или Instagram Direct.'; }
      catch (err) { st.textContent = 'Не удалось скопировать автоматически. Нажмите «Отправить в WhatsApp» — текст подставится сам.'; }
    });
  }
})();
