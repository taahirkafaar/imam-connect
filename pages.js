/* =========================================================
   Imam Connect — Public page logic
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, icon } = IC;
  const db = () => IC.db;
  const optionList = (arr, sel, ph) => (ph ? `<option value="">${ph}</option>` : '') + arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const notFound = (root, what, back, backLabel) => { root.innerHTML = `<div class="container section">${IC.emptyState('search', what + ' not found', 'It may have been removed or the link is incorrect.', `<a href="${back}" class="btn btn-primary">${backLabel}</a>`)}</div>`; };
  const goLogin = () => { location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); };

  /* ================= HOME ================= */
  function home() {
    const vacs = IC.visibleVacancies().filter(IC.isOpen);
    const insts = db().users.filter((u) => u.role === 'institution' && u.status === 'active');
    const inds = db().users.filter((u) => u.role === 'individual' && u.status === 'active');
    $('#stat-vac').textContent = vacs.length;
    $('#stat-inst').textContent = insts.length;
    $('#stat-ind').textContent = inds.length;
    $('#stat-ver').textContent = db().users.filter((u) => u.verified && u.role !== 'admin').length;
    $$('.float-vac').forEach((e) => (e.textContent = vacs.length));
    $$('.float-inst').forEach((e) => (e.textContent = insts.filter((i) => i.verified).length));

    $('#hs-cat').innerHTML = optionList(IC.CATEGORIES.map((c) => c.name), '', 'All roles');
    $('#hs-prov').innerHTML = optionList(IC.PROVINCES, '', 'All provinces');
    $('#hero-search').addEventListener('submit', (e) => {
      e.preventDefault();
      const p = new URLSearchParams();
      const q = $('#hs-q').value.trim(); if (q) p.set('q', q);
      if ($('#hs-cat').value) p.set('cat', $('#hs-cat').value);
      if ($('#hs-prov').value) p.set('prov', $('#hs-prov').value);
      location.href = 'opportunities.html' + (p.toString() ? '?' + p : '');
    });

    $('#cat-grid').innerHTML = IC.CATEGORIES.slice(0, 8).map((c) => {
      const n = vacs.filter((v) => v.category === c.name).length;
      return `<a class="cat-card" href="opportunities.html?cat=${encodeURIComponent(c.name)}"><div class="cat-icon">${icon(c.icon)}</div><h4>${esc(c.name)}</h4><span>${n} open position${n === 1 ? '' : 's'}</span></a>`;
    }).join('');

    const latest = vacs.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
    $('#latest-vacs').innerHTML = latest.map((v) => IC.vacancyCard(v)).join('') || IC.emptyState('briefcase', 'No open opportunities yet', 'Check back soon.');
    IC.bindSaveButtons($('#latest-vacs'));

    $('#featured-inst').innerHTML = insts.filter((i) => i.verified).slice(0, 4).map((i) => {
      const n = vacs.filter((v) => v.instId === i.id).length;
      return `<a href="institution.html?id=${i.id}" class="card card-hover center" style="color:inherit">
        <div style="display:flex;justify-content:center" class="mb-2">${IC.instLogo(i, 72)}</div>
        <h4 style="font-size:1.15rem">${esc(i.name)}</h4>
        <p class="xs muted mt-1">${esc(i.type)} · ${esc(i.city)}</p>
        <div class="flex mt-2" style="justify-content:center">${IC.verifiedBadge(i)}<span class="tag tag-gold">${n} open</span></div></a>`;
    }).join('');

    $$('[data-how]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-how]').forEach((x) => x.classList.toggle('active', x === b));
      $$('.how-panel').forEach((p) => p.classList.toggle('hidden', p.id !== 'how-' + b.dataset.how));
    }));

    const me = IC.currentUser();
    if (me) $$('.guest-only').forEach((e) => e.classList.add('hidden'));
  }

  /* ================= OPPORTUNITIES ================= */
  function opportunities() {
    const qp = new URLSearchParams(location.search);
    $('#f-cats').innerHTML = IC.CATEGORIES.map((c) => `<label class="check"><input type="checkbox" value="${esc(c.name)}" ${qp.getAll('cat').includes(c.name) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('');
    $('#f-types').innerHTML = IC.JOB_TYPES.map((t) => `<label class="check"><input type="checkbox" value="${t}" ${qp.getAll('type').includes(t) ? 'checked' : ''}> ${t}</label>`).join('');
    $('#f-prov').innerHTML = optionList(IC.PROVINCES, qp.get('prov') || '', 'All provinces');
    $('#f-q').value = qp.get('q') || '';
    $('#f-verified').checked = qp.get('verified') === '1';
    $('#f-closed').checked = qp.get('closed') === '1';
    if (qp.get('sort')) $('#sort').value = qp.get('sort');

    function apply() {
      const q = $('#f-q').value.trim().toLowerCase();
      const cats = $$('#f-cats input:checked').map((i) => i.value);
      const types = $$('#f-types input:checked').map((i) => i.value);
      const prov = $('#f-prov').value; const ver = $('#f-verified').checked; const closed = $('#f-closed').checked;
      let list = IC.visibleVacancies().filter((v) => {
        const i = IC.instOf(v);
        if (!closed && !IC.isOpen(v)) return false;
        if (cats.length && !cats.includes(v.category)) return false;
        if (types.length && !types.includes(v.type)) return false;
        if (prov && v.province !== prov) return false;
        if (ver && !i.verified) return false;
        if (q && !(v.title + ' ' + v.description + ' ' + v.city + ' ' + i.name + ' ' + v.category).toLowerCase().includes(q)) return false;
        return true;
      });
      const s = $('#sort').value;
      list.sort((a, b) => s === 'closing' ? a.closing.localeCompare(b.closing) : s === 'popular' ? b.views - a.views : b.createdAt.localeCompare(a.createdAt));
      $('#count').innerHTML = `<strong>${list.length}</strong> opportunit${list.length === 1 ? 'y' : 'ies'} found`;
      $('#results').innerHTML = list.map((v) => IC.vacancyCard(v)).join('') || IC.emptyState('search', 'No matching opportunities', 'Try removing a filter or searching a different keyword.', '<button class="btn btn-outline" id="clear2">Clear all filters</button>');
      const c2 = $('#clear2'); if (c2) c2.onclick = clear;
      const p = new URLSearchParams();
      if (q) p.set('q', $('#f-q').value.trim()); cats.forEach((c) => p.append('cat', c)); types.forEach((t) => p.append('type', t));
      if (prov) p.set('prov', prov); if (ver) p.set('verified', '1'); if (closed) p.set('closed', '1'); if (s !== 'newest') p.set('sort', s);
      history.replaceState(null, '', 'opportunities.html' + (p.toString() ? '?' + p : ''));
    }
    function clear() { $('#f-q').value = ''; $$('.filters input[type=checkbox]').forEach((i) => (i.checked = false)); $('#f-prov').value = ''; apply(); }
    $$('.filters input, .filters select, #sort').forEach((el) => el.addEventListener(el.type === 'search' || el.type === 'text' ? 'input' : 'change', apply));
    $('#filter-form').addEventListener('submit', (e) => { e.preventDefault(); apply(); });
    $('#clear-filters').onclick = clear;
    $('#filter-toggle').onclick = () => $('.filters').classList.toggle('open');
    IC.bindSaveButtons($('#results'));
    apply();
  }

  /* ================= OPPORTUNITY DETAIL ================= */
  function opportunity() {
    const root = $('#vac-root');
    const v = IC.getVac(IC.param('id'));
    if (!v || v.status === 'removed' || !IC.instOf(v) || IC.instOf(v).status !== 'active') return notFound(root, 'Opportunity', 'opportunities.html', 'Browse opportunities');
    const i = IC.instOf(v);
    const key = 'viewed_' + v.id;
    try { if (!sessionStorage.getItem(key)) { v.views = (v.views || 0) + 1; IC.save(); sessionStorage.setItem(key, '1'); } } catch (e) {}
    document.title = v.title + ' · ' + i.name + ' | Imam Connect';

    function render() {
      const me = IC.currentUser();
      const open = IC.isOpen(v); const dl = IC.daysLeft(v.closing);
      const myApp = me && me.role === 'individual' ? db().applications.find((a) => a.vacId === v.id && a.userId === me.id) : null;
      const isOwner = me && me.id === v.instId;
      let action;
      if (!open) action = `<div class="alert alert-warn">${icon('clock')}<span>This opportunity is closed for applications.</span></div>`;
      else if (!me) action = `<a href="login.html?next=${encodeURIComponent('opportunity.html?id=' + v.id)}" class="btn btn-gold btn-block btn-lg">Sign in to apply</a><p class="xs muted center mt-1">New here? <a href="register.html?role=individual">Create a free profile</a></p>`;
      else if (isOwner) action = `<a href="dashboard.html?tab=applications&vac=${v.id}" class="btn btn-primary btn-block">${icon('inbox')}View applications (${IC.appsForVac(v.id).length})</a><a href="dashboard.html?tab=vacancies&edit=${v.id}" class="btn btn-light btn-block mt-1">${icon('edit')}Edit vacancy</a>`;
      else if (me.role === 'individual' && myApp) action = `<div class="alert alert-success">${icon('checkCircle')}<span>You applied on ${IC.fmtDate(myApp.createdAt)}.<br>Status: ${IC.pill(myApp.status)}</span></div><a href="dashboard.html?tab=applications" class="btn btn-light btn-block">Track my application</a>`;
      else if (me.role === 'individual') action = `<button class="btn btn-gold btn-block btn-lg" id="apply-btn">${icon('send')}Apply now</button>`;
      else action = `<div class="alert alert-info">${icon('info')}<span>Only individual accounts can apply for opportunities.</span></div>`;
      const saved = me && me.role === 'individual' && (me.saved || []).includes(v.id);
      const similar = IC.visibleVacancies().filter((x) => x.id !== v.id && IC.isOpen(x) && (x.category === v.category || x.province === v.province)).slice(0, 3);

      root.innerHTML = `
      <section class="page-hero"><div class="container">
        <div class="crumbs"><a href="index.html">Home</a> / <a href="opportunities.html">Opportunities</a> / <a href="opportunities.html?cat=${encodeURIComponent(v.category)}">${esc(v.category)}</a></div>
        <div class="flex flex-wrap" style="gap:.5rem;margin-bottom:.6rem">${IC.pill(open ? 'open' : 'closed', open ? 'Accepting applications' : 'Closed')}${v.flagged && me && me.role === 'admin' ? IC.pill('flagged', 'Flagged') : ''}</div>
        <h1>${esc(v.title)}</h1>
        <p class="flex flex-wrap" style="gap:.4rem 1.2rem">${icon('building')} ${esc(i.name)} <span>${icon('pin')} ${esc(v.city)}, ${esc(v.province)}</span><span>${icon('eye')} ${v.views} views</span></p>
      </div></section>
      <div class="container"><div class="detail-layout">
        <div class="detail-main">
          <div class="card">
            <div class="detail-head">${IC.instLogo(i, 64)}<div><h3 style="margin-bottom:.2rem">${esc(i.name)}</h3><div class="flex flex-wrap small muted">${esc(i.type)} · ${esc(i.area ? i.area + ', ' : '')}${esc(i.city)} ${IC.verifiedBadge(i)}</div></div></div>
            <div class="facts">
              <div class="fact"><div class="k">Role category</div><div class="v">${esc(v.category)}</div></div>
              <div class="fact"><div class="k">Employment type</div><div class="v">${esc(v.type)}</div></div>
              <div class="fact"><div class="k">Remuneration</div><div class="v">${esc(v.salary || 'Not specified')}</div></div>
              <div class="fact"><div class="k">Closing date</div><div class="v">${IC.fmtDate(v.closing)}${open ? ` <span class="xs muted">(${dl === 0 ? 'today' : dl + ' days left'})</span>` : ''}</div></div>
            </div>
          </div>
          <div class="card prose">
            <h3>About the role</h3><p>${esc(v.description)}</p>
            ${v.responsibilities && v.responsibilities.length ? `<h3>Key responsibilities</h3><ul>${v.responsibilities.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
            ${v.requirements && v.requirements.length ? `<h3>Requirements</h3><ul>${v.requirements.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
            <h3>How to apply</h3><p>Apply directly through Imam Connect. Your profile, qualifications and selected documents will be shared with ${esc(i.name)}. Shortlisted candidates will be contacted via Imam Connect messages.</p>
          </div>
          ${similar.length ? `<h3 class="mt-4 mb-2">Similar opportunities</h3><div class="results-grid">${similar.map((x) => IC.vacancyCard(x, { excerpt: false })).join('')}</div>` : ''}
        </div>
        <aside class="detail-side">
          <div class="card">${action}
            <div class="flex mt-2" style="justify-content:center">
              ${me && me.role === 'individual' ? `<button class="btn btn-ghost btn-sm" data-save="${v.id}">${icon('bookmark')}${saved ? 'Saved' : 'Save'}</button>` : ''}
              <button class="btn btn-ghost btn-sm" id="share-btn">${icon('share')}Share</button>
              ${!isOwner ? `<button class="btn btn-ghost btn-sm" id="report-btn" style="color:var(--danger)">${icon('flag')}Report</button>` : ''}
            </div>
          </div>
          <div class="card"><h4 class="mb-1">About the institution</h4>
            <p class="small muted">${esc(i.about.slice(0, 200))}${i.about.length > 200 ? '…' : ''}</p>
            <ul class="info-list mt-1"><li>${icon('pin')}<span>${esc(i.address || i.city)}</span></li>${i.established ? `<li>${icon('calendar')}<span>Established ${esc(i.established)}</span></li>` : ''}</ul>
            <a href="institution.html?id=${i.id}" class="btn btn-outline btn-block btn-sm mt-1">View institution profile</a>
          </div>
        </aside>
      </div></div>`;
      const ab = $('#apply-btn'); if (ab) ab.onclick = () => applyDialog(v, render);
      $('#share-btn').onclick = () => {
        const url = location.href;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => IC.toast('Link copied to clipboard')).catch(() => IC.modal({ title: 'Share this opportunity', body: `<input type="text" value="${esc(url)}" readonly onclick="this.select()">` }));
      };
      const rb = $('#report-btn'); if (rb) rb.onclick = () => IC.reportDialog('vacancy', v.id, 'this listing');
    }
    IC.bindSaveButtons(root, render);
    render();
  }

  function applyDialog(v, after) {
    const me = IC.currentUser(); const i = IC.instOf(v);
    const missing = [];
    if (!me.bio) missing.push('biography'); if (!(me.education || []).length) missing.push('qualifications'); if (!(me.experience || []).length) missing.push('experience');
    const docs = me.documents || [];
    const m = IC.modal({ title: 'Apply: ' + v.title, size: 'lg', body: `
      <div class="flex mb-2" style="align-items:flex-start">${IC.avatar(me, 52)}<div><strong>${esc(me.name)}</strong><div class="small muted">${esc(me.headline || 'Add a headline to your profile')}</div><div class="xs muted">${esc(me.email)} · ${esc(me.phone || 'no phone')}</div></div></div>
      ${missing.length ? `<div class="alert alert-warn">${icon('alert')}<span>Your profile is missing: <strong>${missing.join(', ')}</strong>. Institutions see your full profile — <a href="dashboard.html?tab=profile">complete it</a> to stand out.</span></div>` : `<div class="alert alert-success">${icon('checkCircle')}<span>Your full profile will be shared with <strong>${esc(i.name)}</strong>.</span></div>`}
      <div class="field"><label>Cover letter / motivation <span class="req">*</span></label><textarea id="ap-cover" rows="6" placeholder="Assalamu alaykum. Briefly explain why you are suited to this role…"></textarea><span class="hint">Minimum 30 characters. <span id="ap-count">0</span> written.</span></div>
      <div class="field"><label>Attach supporting documents from your profile</label>
        ${docs.length ? docs.map((d, k) => `<label class="check"><input type="checkbox" name="ap-doc" value="${k}" checked> ${icon('file')} ${esc(d.name)} <span class="xs muted">(${IC.fileSize(d.size)})</span></label>`).join('') : `<p class="small muted">No documents uploaded yet. You can add certificates under <a href="dashboard.html?tab=profile">My profile</a>.</p>`}
      </div>
      <label class="check"><input type="checkbox" id="ap-decl"> I confirm the information in my profile is accurate and I consent to it being shared with this institution.</label>`,
      foot: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-gold" id="ap-submit">' + icon('send') + 'Submit application</button>' });
    const cover = $('#ap-cover', m.el);
    cover.addEventListener('input', () => ($('#ap-count', m.el).textContent = cover.value.trim().length));
    $('#ap-submit', m.el).onclick = () => {
      if (cover.value.trim().length < 30) { IC.toast('Please write at least 30 characters in your cover letter.', 'error'); cover.focus(); return; }
      if (!$('#ap-decl', m.el).checked) { IC.toast('Please confirm the declaration.', 'error'); return; }
      const attached = $$('input[name=ap-doc]:checked', m.el).map((x) => docs[+x.value].name);
      db().applications.push({ id: IC.uid('a'), vacId: v.id, userId: me.id, cover: cover.value.trim(), docs: attached, status: 'submitted', createdAt: new Date().toISOString(), notes: '' });
      IC.save();
      IC.sendMessage(me.id, i.id, `New application submitted for “${v.title}”. View it in your Applications dashboard.`, true);
      m.close();
      IC.modal({ title: 'Application submitted', body: `<div class="center"><div style="width:70px;height:70px;margin:0 auto 1rem;border-radius:50%;background:var(--emerald-50);color:var(--emerald-600);display:flex;align-items:center;justify-content:center">${icon('checkCircle')}</div><h3>JazakAllahu khayran!</h3><p class="muted mt-1">Your application for <strong>${esc(v.title)}</strong> has been sent to ${esc(i.name)}. You'll be notified in your messages when its status changes.</p></div>`,
        foot: '<button class="btn btn-light" data-close>Continue browsing</button><a class="btn btn-primary" href="dashboard.html?tab=applications">Track application</a>' });
      if (after) after();
    };
  }

  /* ================= INSTITUTIONS ================= */
  function institutions() {
    $('#i-type').innerHTML = optionList(IC.INST_TYPES, '', 'All types');
    $('#i-prov').innerHTML = optionList(IC.PROVINCES, IC.param('prov') || '', 'All provinces');
    $('#i-q').value = IC.param('q') || '';
    function apply() {
      const q = $('#i-q').value.trim().toLowerCase(); const t = $('#i-type').value; const p = $('#i-prov').value; const ver = $('#i-ver').checked;
      const list = db().users.filter((u) => u.role === 'institution' && u.status === 'active' && (!t || u.type === t) && (!p || u.province === p) && (!ver || u.verified) && (!q || (u.name + ' ' + u.city + ' ' + (u.area || '') + ' ' + u.about).toLowerCase().includes(q)))
        .sort((a, b) => (b.verified - a.verified) || a.name.localeCompare(b.name));
      $('#i-count').innerHTML = `<strong>${list.length}</strong> institution${list.length === 1 ? '' : 's'}`;
      $('#inst-grid').innerHTML = list.map((u) => {
        const n = IC.visibleVacancies().filter((v) => v.instId === u.id && IC.isOpen(v)).length;
        return `<article class="card card-hover vac-card"><div class="vac-top">${IC.instLogo(u, 60)}<div><h3><a href="institution.html?id=${u.id}">${esc(u.name)}</a></h3><div class="inst-name">${esc(u.type)} ${IC.verifiedBadge(u)}</div></div></div>
          <div class="meta"><span>${icon('pin')}${esc(u.area ? u.area + ', ' : '')}${esc(u.city)}, ${esc(u.province)}</span>${u.established ? `<span>${icon('calendar')}Est. ${esc(u.established)}</span>` : ''}</div>
          <p class="small muted" style="margin:0">${esc(u.about.slice(0, 150))}${u.about.length > 150 ? '…' : ''}</p>
          <div class="vac-foot"><span class="tag ${n ? 'tag-gold' : 'tag-muted'}">${n} open opportunit${n === 1 ? 'y' : 'ies'}</span><a href="institution.html?id=${u.id}" class="btn btn-sm btn-outline">View profile</a></div></article>`;
      }).join('') || IC.emptyState('building', 'No institutions found', 'Try a different search.');
    }
    $$('#inst-filters input, #inst-filters select').forEach((el) => el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', apply));
    $('#inst-filters').addEventListener('submit', (e) => { e.preventDefault(); apply(); });
    apply();
  }

  function institution() {
    const root = $('#inst-root'); const u = IC.getUser(IC.param('id'));
    if (!u || u.role !== 'institution' || (u.status !== 'active' && (IC.currentUser() || {}).role !== 'admin')) return notFound(root, 'Institution', 'institutions.html', 'Browse institutions');
    document.title = u.name + ' | Imam Connect';
    const me = IC.currentUser();
    const vacs = IC.visibleVacancies().filter((v) => v.instId === u.id);
    const open = vacs.filter(IC.isOpen); const closed = vacs.filter((v) => !IC.isOpen(v));
    const isMe = me && me.id === u.id;
    root.innerHTML = `
      <section class="page-hero" style="padding-bottom:5rem"><div class="container"><div class="crumbs"><a href="index.html">Home</a> / <a href="institutions.html">Institutions</a> / ${esc(u.name)}</div></div></section>
      <div class="container"><div class="detail-layout" style="margin-top:-3.5rem">
        <div class="detail-main">
          <div class="card">
            <div class="profile-head" style="margin-top:0">${IC.instLogo(u, 96)}<div style="flex:1;min-width:220px"><h2 style="font-size:2rem">${esc(u.name)}</h2><div class="flex flex-wrap small muted">${esc(u.type)} · ${esc(u.area ? u.area + ', ' : '')}${esc(u.city)} ${IC.verifiedBadge(u)}</div></div>
              ${isMe ? `<a href="dashboard.html?tab=profile" class="btn btn-light btn-sm">${icon('edit')}Edit profile</a>` : ''}</div>
            ${!u.verified ? `<div class="alert alert-warn mt-2">${icon('info')}<span>This institution has not yet been verified by Imam Connect. Please exercise due diligence.</span></div>` : ''}
            <div class="prose mt-3"><h3>About us</h3><p>${esc(u.about)}</p></div>
          </div>
          <div class="card"><div class="card-title"><h3>Open opportunities (${open.length})</h3>${isMe ? `<a href="dashboard.html?tab=vacancies&new=1" class="btn btn-sm btn-primary">${icon('plus')}Post vacancy</a>` : ''}</div>
            ${open.length ? `<div class="results-grid">${open.map((v) => IC.vacancyCard(v, { excerpt: false })).join('')}</div>` : '<p class="muted">No open opportunities at the moment.</p>'}
            ${closed.length ? `<details class="mt-2"><summary class="small muted" style="cursor:pointer">Past opportunities (${closed.length})</summary><ul class="info-list mt-1">${closed.map((v) => `<li>${icon('briefcase')}<a href="opportunity.html?id=${v.id}">${esc(v.title)}</a><span class="xs muted" style="margin-left:auto">Closed ${IC.fmtDate(v.closing)}</span></li>`).join('')}</ul></details>` : ''}
          </div>
        </div>
        <aside class="detail-side">
          <div class="card"><h4 class="mb-1">Contact details</h4>
            <ul class="info-list">
              <li>${icon('pin')}<span>${esc(u.address || u.city + ', ' + u.province)}</span></li>
              ${u.phone ? `<li>${icon('phone')}<a href="tel:${esc(u.phone.replace(/\s/g, ''))}">${esc(u.phone)}</a></li>` : ''}
              <li>${icon('mail')}<a href="mailto:${esc(u.email)}">${esc(u.email)}</a></li>
              ${u.website ? `<li>${icon('globe')}<span>${esc(u.website)}</span></li>` : ''}
              ${u.contactPerson ? `<li>${icon('user')}<span>${esc(u.contactPerson)}</span></li>` : ''}
              ${u.established ? `<li>${icon('calendar')}<span>Established ${esc(u.established)}</span></li>` : ''}
            </ul>
            ${me && me.role === 'individual' ? `<button class="btn btn-primary btn-block mt-2" id="msg-inst">${icon('msg')}Send a message</button>` : ''}
            ${!me ? `<a href="login.html?next=${encodeURIComponent('institution.html?id=' + u.id)}" class="btn btn-light btn-block mt-2">Sign in to message</a>` : ''}
          </div>
          <div class="map-ph">${icon('pin')}<strong class="mt-1">${esc(u.city)}</strong><span class="xs">${esc(u.province)}, South Africa</span></div>
          ${!isMe ? `<button class="btn btn-ghost btn-sm" id="rep-inst" style="color:var(--danger)">${icon('flag')}Report this institution</button>` : ''}
        </aside></div></div>`;
    const mb = $('#msg-inst'); if (mb) mb.onclick = () => composeMessage(u);
    const rb = $('#rep-inst'); if (rb) rb.onclick = () => IC.reportDialog('user', u.id, 'institution');
    IC.bindSaveButtons(root);
  }

  function composeMessage(to, preset) {
    const me = IC.currentUser();
    const m = IC.modal({ title: 'Message ' + to.name, body: `<div class="field"><label>Message</label><textarea id="cm-body" rows="6" placeholder="Assalamu alaykum…">${esc(preset || '')}</textarea></div>`,
      foot: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="cm-send">' + icon('send') + 'Send</button>' });
    $('#cm-send', m.el).onclick = () => {
      const body = $('#cm-body', m.el).value.trim(); if (!body) { IC.toast('Please write a message.', 'error'); return; }
      IC.sendMessage(me.id, to.id, body); m.close(); IC.toast('Message sent');
      setTimeout(() => (location.href = 'dashboard.html?tab=messages&with=' + to.id), 700);
    };
  }

  /* ================= CANDIDATES ================= */
  function candidates() {
    const all = db().users.filter((u) => u.role === 'individual' && u.status === 'active');
    const skills = [...new Set(all.flatMap((u) => u.expertise || []))].sort();
    $('#c-skill').innerHTML = optionList(skills, IC.param('skill') || '', 'Any expertise');
    $('#c-prov').innerHTML = optionList(IC.PROVINCES, '', 'All provinces');
    const me = IC.currentUser();
    if (!me || me.role === 'individual') $('#cand-note').classList.remove('hidden');
    function apply() {
      const q = $('#c-q').value.trim().toLowerCase(); const s = $('#c-skill').value; const p = $('#c-prov').value; const ver = $('#c-ver').checked; const otw = $('#c-otw').checked;
      const list = all.filter((u) => (!s || (u.expertise || []).includes(s)) && (!p || u.province === p) && (!ver || u.verified) && (!otw || u.openToWork) && (!q || (u.name + ' ' + (u.headline || '') + ' ' + (u.bio || '') + ' ' + (u.expertise || []).join(' ') + ' ' + (u.city || '')).toLowerCase().includes(q)))
        .sort((a, b) => (b.verified - a.verified) || a.name.localeCompare(b.name));
      $('#c-count').innerHTML = `<strong>${list.length}</strong> candidate${list.length === 1 ? '' : 's'}`;
      $('#cand-grid').innerHTML = list.map((u) => `<article class="card card-hover vac-card">
        <div class="vac-top">${IC.avatar(u, 60)}<div style="min-width:0"><h3><a href="candidate.html?id=${u.id}">${esc(u.name)}</a></h3><div class="inst-name">${esc(u.headline || '')} </div><div class="flex mt-1">${IC.verifiedBadge(u)}${u.openToWork ? '<span class="tag tag-gold xs">Open to opportunities</span>' : ''}</div></div></div>
        <div class="meta"><span>${icon('pin')}${esc(u.city || '—')}${u.province ? ', ' + esc(u.province) : ''}</span>${u.languages ? `<span>${icon('globe')}${esc(u.languages)}</span>` : ''}</div>
        <div class="tags">${(u.expertise || []).slice(0, 5).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="vac-foot"><span class="xs muted">${(u.experience || []).length} role${(u.experience || []).length === 1 ? '' : 's'} · ${(u.education || []).length} qualification${(u.education || []).length === 1 ? '' : 's'}</span><a href="candidate.html?id=${u.id}" class="btn btn-sm btn-outline">View profile</a></div></article>`).join('') || IC.emptyState('users', 'No candidates found', 'Try adjusting your filters.');
    }
    $$('#cand-filters input, #cand-filters select').forEach((el) => el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', apply));
    $('#cand-filters').addEventListener('submit', (e) => { e.preventDefault(); apply(); });
    apply();
  }

  function candidate() {
    const root = $('#cand-root'); const u = IC.getUser(IC.param('id')); const me = IC.currentUser();
    if (!u || u.role !== 'individual' || (u.status !== 'active' && !(me && me.role === 'admin'))) return notFound(root, 'Profile', 'candidates.html', 'Browse candidates');
    document.title = u.name + ' | Imam Connect';
    const isMe = me && me.id === u.id;
    const canSeeContact = me && (isMe || me.role === 'admin' || me.role === 'institution');
    const myOpen = me && me.role === 'institution' ? IC.visibleVacancies().filter((v) => v.instId === me.id && IC.isOpen(v)) : [];
    root.innerHTML = `
      <section class="page-hero" style="padding-bottom:5rem"><div class="container"><div class="crumbs"><a href="index.html">Home</a> / <a href="candidates.html">Candidates</a> / ${esc(u.name)}</div></div></section>
      <div class="container"><div class="detail-layout" style="margin-top:-3.5rem">
        <div class="detail-main">
          <div class="card">
            <div class="profile-head" style="margin-top:0">${IC.avatar(u, 104)}<div style="flex:1;min-width:220px"><h2 style="font-size:2rem">${esc(u.name)}</h2><p class="muted" style="margin:.2rem 0">${esc(u.headline || '')}</p><div class="flex flex-wrap">${IC.verifiedBadge(u)}${u.openToWork ? '<span class="tag tag-gold">Open to opportunities</span>' : ''}<span class="small muted">${icon('pin')} ${esc(u.city || '')}${u.province ? ', ' + esc(u.province) : ''}</span></div></div>
              ${isMe ? `<a href="dashboard.html?tab=profile" class="btn btn-light btn-sm">${icon('edit')}Edit profile</a>` : ''}</div>
            ${u.bio ? `<div class="prose mt-3"><h3>About</h3><p>${esc(u.bio)}</p></div>` : ''}
          </div>
          <div class="card"><h3 class="mb-2">${icon('grad')} Education &amp; Islamic qualifications</h3>
            ${(u.education || []).length ? `<ul class="timeline">${u.education.map((e) => `<li><strong>${esc(e.qualification)}</strong><span class="small muted">${esc(e.institution)}${e.year ? ' · ' + esc(e.year) : ''}</span></li>`).join('')}</ul>` : '<p class="muted">No qualifications listed.</p>'}
          </div>
          <div class="card"><h3 class="mb-2">${icon('briefcase')} Teaching &amp; professional experience</h3>
            ${(u.experience || []).length ? `<ul class="timeline">${u.experience.map((e) => `<li><strong>${esc(e.role)}</strong><span class="small">${esc(e.org)}</span> <span class="xs muted">· ${esc(e.years || '')}</span>${e.details ? `<p class="small muted mt-1">${esc(e.details)}</p>` : ''}</li>`).join('')}</ul>` : '<p class="muted">No experience listed.</p>'}
          </div>
          <div class="card"><h3 class="mb-2">${icon('star')} Areas of expertise</h3><div class="tags">${(u.expertise || []).map((t) => `<a class="tag" href="candidates.html?skill=${encodeURIComponent(t)}">${esc(t)}</a>`).join('') || '<span class="muted">None listed.</span>'}</div></div>
        </div>
        <aside class="detail-side">
          <div class="card"><h4 class="mb-1">Contact &amp; details</h4>
            ${canSeeContact ? `<ul class="info-list"><li>${icon('mail')}<a href="mailto:${esc(u.email)}">${esc(u.email)}</a></li>${u.phone ? `<li>${icon('phone')}<a href="tel:${esc(u.phone.replace(/\s/g, ''))}">${esc(u.phone)}</a></li>` : ''}${u.languages ? `<li>${icon('globe')}<span>${esc(u.languages)}</span></li>` : ''}${u.gender ? `<li>${icon('user')}<span>${esc(u.gender)}</span></li>` : ''}</ul>`
              : `<div class="alert alert-info">${icon('lock')}<span>Contact details are visible to registered institutions only.</span></div>${u.languages ? `<ul class="info-list"><li>${icon('globe')}<span>${esc(u.languages)}</span></li></ul>` : ''}`}
            ${me && me.role === 'institution' ? `<button class="btn btn-primary btn-block mt-2" id="msg-cand">${icon('msg')}Message candidate</button>${myOpen.length ? `<button class="btn btn-gold btn-block mt-1" id="invite-cand">${icon('send')}Invite to apply</button>` : ''}` : ''}
            ${!me ? `<a href="login.html?next=${encodeURIComponent('candidate.html?id=' + u.id)}" class="btn btn-light btn-block mt-2">Sign in as an institution</a>` : ''}
          </div>
          <div class="card"><h4 class="mb-1">Supporting documents</h4>
            ${(u.documents || []).length ? `<ul class="doc-list" style="margin-top:0">${u.documents.map((d, k) => `<li>${icon('file')}<span class="grow">${esc(d.name)}</span>${canSeeContact && d.data ? `<a href="${d.data}" download="${esc(d.name)}" class="icon-btn" title="Download">${icon('download')}</a>` : `<span class="xs muted">${IC.fileSize(d.size)}</span>`}</li>`).join('')}</ul>${!canSeeContact ? '<p class="xs muted">Documents are shared with institutions on application.</p>' : ''}` : '<p class="small muted">No documents uploaded.</p>'}
          </div>
          ${!isMe ? `<button class="btn btn-ghost btn-sm" id="rep-cand" style="color:var(--danger)">${icon('flag')}Report this profile</button>` : ''}
        </aside></div></div>`;
    const mb = $('#msg-cand'); if (mb) mb.onclick = () => composeMessage(u);
    const ib = $('#invite-cand'); if (ib) ib.onclick = () => {
      const m = IC.modal({ title: 'Invite ' + u.name + ' to apply', body: `<div class="field"><label>Select vacancy</label><select id="iv-vac">${myOpen.map((v) => `<option value="${v.id}">${esc(v.title)}</option>`).join('')}</select></div><div class="field"><label>Personal note (optional)</label><textarea id="iv-note" placeholder="We think you would be a great fit…"></textarea></div>`,
        foot: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-gold" id="iv-send">Send invitation</button>' });
      $('#iv-send', m.el).onclick = () => {
        const v = IC.getVac($('#iv-vac', m.el).value); const note = $('#iv-note', m.el).value.trim();
        IC.sendMessage(me.id, u.id, `Assalamu alaykum ${u.name}. ${me.name} invites you to apply for “${v.title}”.${note ? '\n\n' + note : ''}\n\nView the opportunity: opportunity.html?id=${v.id}`);
        m.close(); IC.toast('Invitation sent to ' + u.name);
      };
    };
    const rb = $('#rep-cand'); if (rb) rb.onclick = () => IC.reportDialog('user', u.id, 'profile');
  }

  /* ================= LOGIN ================= */
  function login() {
    const next = IC.param('next');
    const me = IC.currentUser(); if (me) { location.replace(next || IC.dashUrl(me)); return; }
    $('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const r = IC.login($('#li-email').value, $('#li-pass').value);
      if (r.error) { $('#li-error').innerHTML = `<div class="alert alert-danger">${icon('alert')}<span>${esc(r.error)}</span></div>`; return; }
      IC.toast('Welcome back, ' + r.user.name.split(' ')[0]);
      const safeNext = next && /^[a-z-]+\.html/.test(next) ? next : null;
      location.href = safeNext || IC.dashUrl(r.user);
    });
    $$('[data-demo]').forEach((b) => b.addEventListener('click', () => {
      const [em, pw] = b.dataset.demo.split('|'); $('#li-email').value = em; $('#li-pass').value = pw; $('#login-form').requestSubmit();
    }));
    $('#forgot').onclick = (e) => {
      e.preventDefault();
      const m = IC.modal({ title: 'Reset your password', body: '<p class="small muted mb-2">Enter your account email and we will send you a reset link.</p><div class="field"><label>Email</label><input type="email" id="fp-email"></div>', foot: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="fp-go">Send reset link</button>' });
      $('#fp-go', m.el).onclick = () => { if (!/\S+@\S+\.\S+/.test($('#fp-email', m.el).value)) { IC.toast('Enter a valid email address.', 'error'); return; } m.close(); IC.toast('If that email is registered, a reset link has been sent.'); };
    };
    $('#toggle-pass').onclick = () => { const p = $('#li-pass'); p.type = p.type === 'password' ? 'text' : 'password'; };
  }

  /* ================= REGISTER ================= */
  function register() {
    if (IC.currentUser()) { location.replace(IC.dashUrl(IC.currentUser())); return; }
    let role = IC.param('role') === 'institution' ? 'institution' : 'individual';
    $('#r-prov').innerHTML = optionList(IC.PROVINCES, '', 'Select province');
    $('#r-itype').innerHTML = optionList(IC.INST_TYPES, '', 'Select type');
    $('#r-headline-list').innerHTML = IC.CATEGORIES.map((c) => `<option value="${esc(c.name)}">`).join('');
    function setRole(r) {
      role = r;
      $$('.role-option').forEach((o) => o.classList.toggle('selected', o.dataset.role === r));
      $$('[data-for]').forEach((el) => el.classList.toggle('hidden', el.dataset.for !== r));
      $('#r-name-label').innerHTML = r === 'institution' ? 'Institution name <span class="req">*</span>' : 'Full name (with title, e.g. Moulana, Hafiz) <span class="req">*</span>';
      $('#reg-title').textContent = r === 'institution' ? 'Register your institution' : 'Create your profile';
    }
    $$('.role-option').forEach((o) => o.addEventListener('click', () => setRole(o.dataset.role)));
    setRole(role);
    $('#reg-form').addEventListener('submit', (e) => {
      e.preventDefault();
      $$('.field.error').forEach((f) => { f.classList.remove('error'); const er = $('.err', f); if (er) er.remove(); });
      const fail = (id, msg) => { const f = $('#' + id).closest('.field'); f.classList.add('error'); f.insertAdjacentHTML('beforeend', `<span class="err">${msg}</span>`); return false; };
      const val = (id) => $('#' + id).value.trim();
      let ok = true;
      if (val('r-name').length < 3) ok = fail('r-name', 'Please enter a name.');
      if (!/^\S+@\S+\.\S+$/.test(val('r-email'))) ok = fail('r-email', 'Enter a valid email address.');
      else if (db().users.some((u) => u.email.toLowerCase() === val('r-email').toLowerCase())) ok = fail('r-email', 'An account with this email already exists.');
      if (!val('r-city')) ok = fail('r-city', 'Required.');
      if (!val('r-prov')) ok = fail('r-prov', 'Required.');
      if (role === 'institution' && !val('r-itype')) ok = fail('r-itype', 'Required.');
      if ($('#r-pass').value.length < 6) ok = fail('r-pass', 'At least 6 characters.');
      if ($('#r-pass').value !== $('#r-pass2').value) ok = fail('r-pass2', 'Passwords do not match.');
      if (!$('#r-terms').checked) { IC.toast('Please accept the terms and code of conduct.', 'error'); ok = false; }
      if (!ok) { const f = $('.field.error'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const base = { id: IC.uid(role === 'institution' ? 'i' : 'p'), role, name: val('r-name'), email: val('r-email'), password: $('#r-pass').value, phone: val('r-phone'), city: val('r-city'), province: val('r-prov'), status: 'active', verified: false, verification: { status: 'none', docs: [], note: '', requestedAt: null }, createdAt: new Date().toISOString() };
      const u = role === 'institution'
        ? Object.assign(base, { type: val('r-itype'), area: '', address: '', about: '', website: '', established: '', contactPerson: val('r-contact'), logo: '' })
        : Object.assign(base, { headline: val('r-headline'), bio: '', gender: val('r-gender'), languages: '', expertise: [], education: [], experience: [], documents: [], photo: '', saved: [], openToWork: true });
      db().users.push(u); IC.save(); IC.setSession(u.id);
      location.href = 'dashboard.html?tab=profile&welcome=1';
    });
  }

  /* ================= CONTACT ================= */
  function contact() {
    const me = IC.currentUser();
    if (me) { $('#ct-name').value = me.name; $('#ct-email').value = me.email; }
    if (location.hash === '#report') $('#ct-subject').value = 'Report a concern';
    $('#contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#ct-name').value.trim(), email = $('#ct-email').value.trim(), message = $('#ct-msg').value.trim();
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || message.length < 10) { IC.toast('Please complete all fields (message at least 10 characters).', 'error'); return; }
      db().enquiries.push({ id: IC.uid('e'), name, email, subject: $('#ct-subject').value, message, createdAt: new Date().toISOString(), status: 'new' });
      IC.save(); e.target.reset(); if (me) { $('#ct-name').value = me.name; $('#ct-email').value = me.email; }
      $('#ct-done').classList.remove('hidden'); IC.toast('Message sent — JazakAllahu khayran!');
    });
  }

  /* ================= ABOUT ================= */
  function about() {
    const s = (id, n) => { const el = $(id); if (el) el.textContent = n; };
    s('#ab-inst', db().users.filter((u) => u.role === 'institution').length);
    s('#ab-ind', db().users.filter((u) => u.role === 'individual').length);
    s('#ab-vac', IC.visibleVacancies().filter(IC.isOpen).length);
  }

  const pages = { home, opportunities, opportunity, institutions, institution, candidates, candidate, login, register, contact, about };
  IC.composeMessage = composeMessage;
  document.addEventListener('DOMContentLoaded', () => { const p = pages[document.body.dataset.page]; if (p) p(); });
})();
