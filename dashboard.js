/* =========================================================
   Imam Connect — User dashboard (individuals & institutions)
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, icon } = IC;
  const db = () => IC.db;
  let me, content, currentTab;

  const TABS = {
    individual: [['overview', 'Overview', 'dashboard'], ['profile', 'My profile', 'user'], ['applications', 'My applications', 'file'], ['saved', 'Saved opportunities', 'bookmark'], ['messages', 'Messages', 'msg'], ['verification', 'Verification', 'shield'], ['settings', 'Settings', 'settings']],
    institution: [['overview', 'Overview', 'dashboard'], ['profile', 'Organisation profile', 'building'], ['vacancies', 'Vacancies', 'briefcase'], ['applications', 'Applications', 'inbox'], ['messages', 'Messages', 'msg'], ['verification', 'Verification', 'shield'], ['settings', 'Settings', 'settings']]
  };

  function init() {
    me = IC.requireAuth(['individual', 'institution']); if (!me) return;
    content = $('#dash-content');
    renderSide();
    const t = IC.param('tab');
    show(TABS[me.role].some((x) => x[0] === t) ? t : 'overview', true);
  }

  function renderSide() {
    const unread = IC.unreadCount(me.id);
    const newApps = me.role === 'institution' ? myApps().filter((a) => a.status === 'submitted').length : 0;
    $('#dash-side').innerHTML = `
      <div class="dash-user">${IC.avatar(me, 48)}<div style="min-width:0"><strong>${esc(me.name)}</strong><span class="xs muted">${me.role === 'institution' ? esc(me.type || 'Institution') : esc(me.headline || 'Individual')}</span><div>${IC.verifiedBadge(me) || '<span class="xs muted">Not yet verified</span>'}</div></div></div>
      <nav class="dash-nav">${TABS[me.role].map(([k, l, ic]) => `<button data-tab="${k}" class="${k === currentTab ? 'active' : ''}">${icon(ic)}${l}${k === 'messages' && unread ? `<span class="notif-dot">${unread}</span>` : ''}${k === 'applications' && newApps ? `<span class="notif-dot">${newApps}</span>` : ''}</button>`).join('')}
        <a href="${me.role === 'institution' ? 'institution' : 'candidate'}.html?id=${me.id}">${icon('eye')}View public profile</a></nav>`;
    $$('#dash-side [data-tab]').forEach((b) => (b.onclick = () => show(b.dataset.tab)));
  }

  function show(tab, keepParams) {
    currentTab = tab;
    if (!keepParams) history.replaceState(null, '', 'dashboard.html?tab=' + tab);
    renderSide();
    const fn = { overview, profile: me.role === 'institution' ? instProfile : indProfile, applications: me.role === 'institution' ? instApplications : indApplications, saved, vacancies, messages, verification, settings }[tab];
    resetContent();
    fn();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  IC.dashShow = (t) => show(t);
  // Swap in a fresh container so event listeners from the previous tab never accumulate
  function resetContent() { const fresh = content.cloneNode(false); content.replaceWith(fresh); content = fresh; }
  const head = (title, sub, actions) => `<div class="dash-head"><div><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}</div>${actions ? `<div class="flex flex-wrap">${actions}</div>` : ''}</div>`;

  function myApps() {
    if (me.role === 'individual') return db().applications.filter((a) => a.userId === me.id);
    const ids = db().vacancies.filter((v) => v.instId === me.id).map((v) => v.id);
    return db().applications.filter((a) => ids.includes(a.vacId) && a.status !== 'withdrawn');
  }
  function completeness() {
    const checks = me.role === 'individual'
      ? [['Profile photo', !!me.photo], ['Headline', !!me.headline], ['Phone number', !!me.phone], ['Biography', (me.bio || '').length > 40], ['Qualifications', (me.education || []).length > 0], ['Experience', (me.experience || []).length > 0], ['Areas of expertise', (me.expertise || []).length >= 2], ['Supporting documents', (me.documents || []).length > 0], ['Verified account', !!me.verified]]
      : [['Logo', !!me.logo], ['About the organisation', (me.about || '').length > 40], ['Phone number', !!me.phone], ['Physical address', !!me.address], ['Contact person', !!me.contactPerson], ['At least one vacancy', db().vacancies.some((v) => v.instId === me.id)], ['Verified institution', !!me.verified]];
    return { checks, pct: Math.round((checks.filter((c) => c[1]).length / checks.length) * 100) };
  }

  /* ---------------- Overview ---------------- */
  function overview() {
    const apps = myApps(); const comp = completeness(); const unread = IC.unreadCount(me.id);
    const welcome = IC.param('welcome') === '1';
    let html = head(`Assalamu alaykum, ${esc(me.role === 'institution' ? me.name : (/^(Moulana|Hafiz|Ustadh|Ustadha|Qari|Dr\.|Shaykh)$/.test(me.name.split(' ')[0]) ? me.name.split(' ').slice(0, 2).join(' ') : me.name.split(' ')[0]))}`, me.role === 'institution' ? 'Here is an overview of your recruitment activity.' : 'Here is an overview of your activity on Imam Connect.',
      me.role === 'institution' ? `<button class="btn btn-gold" id="ov-post">${icon('plus')}Post a vacancy</button><a href="candidates.html" class="btn btn-light">${icon('search')}Find candidates</a>` : `<a href="opportunities.html" class="btn btn-gold">${icon('search')}Browse opportunities</a>`);
    if (welcome) html += `<div class="alert alert-success">${icon('checkCircle')}<span><strong>Welcome to Imam Connect!</strong> Your account is ready. Complete your profile and request verification to build trust.</span></div>`;
    if (me.role === 'individual') {
      const sl = apps.filter((a) => ['shortlisted', 'interview', 'accepted'].includes(a.status)).length;
      html += `<div class="kpis">
        <div class="kpi"><div class="k">Applications</div><div class="v">${apps.length}</div><a href="#" data-go="applications">View all →</a></div>
        <div class="kpi"><div class="k">Shortlisted / interview</div><div class="v">${sl}</div><a href="#" data-go="applications">Track →</a></div>
        <div class="kpi"><div class="k">Saved opportunities</div><div class="v">${(me.saved || []).length}</div><a href="#" data-go="saved">View →</a></div>
        <div class="kpi"><div class="k">Unread messages</div><div class="v">${unread}</div><a href="#" data-go="messages">Open inbox →</a></div></div>`;
    } else {
      const vacs = db().vacancies.filter((v) => v.instId === me.id);
      html += `<div class="kpis">
        <div class="kpi"><div class="k">Open vacancies</div><div class="v">${vacs.filter(IC.isOpen).length}</div><a href="#" data-go="vacancies">Manage →</a></div>
        <div class="kpi"><div class="k">Total applications</div><div class="v">${apps.length}</div><a href="#" data-go="applications">Review →</a></div>
        <div class="kpi"><div class="k">New (unreviewed)</div><div class="v">${apps.filter((a) => a.status === 'submitted').length}</div><a href="#" data-go="applications">Review →</a></div>
        <div class="kpi"><div class="k">Unread messages</div><div class="v">${unread}</div><a href="#" data-go="messages">Open inbox →</a></div></div>`;
    }
    html += `<div class="grid" style="grid-template-columns:1.6fr 1fr;align-items:start">
      <div class="card"><div class="card-title"><h4>Recent applications</h4><a href="#" data-go="applications" class="small">See all</a></div>${recentAppsTable(apps.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5))}</div>
      <div class="card"><h4 class="mb-1">Profile strength</h4><div class="flex between mb-1"><span class="small muted">${comp.pct}% complete</span><strong style="color:var(--emerald-700)">${comp.pct}%</strong></div><div class="progress"><div style="width:${comp.pct}%"></div></div>
        <ul class="info-list mt-2">${comp.checks.map(([l, ok]) => `<li style="padding:.35rem 0">${ok ? `<span style="color:var(--emerald-600)">${icon('checkCircle')}</span>` : `<span style="color:var(--line)">${icon('clock')}</span>`}<span class="small ${ok ? '' : 'muted'}">${l}</span></li>`).join('')}</ul>
        <button class="btn btn-outline btn-sm btn-block mt-1" data-go="profile">Improve profile</button></div></div>`;
    if (me.role === 'individual') {
      const rec = IC.visibleVacancies().filter((v) => IC.isOpen(v) && !apps.some((a) => a.vacId === v.id)).map((v) => ({ v, s: (v.province === me.province ? 2 : 0) + ((me.expertise || []).some((x) => (v.title + v.category + v.description).toLowerCase().includes(x.toLowerCase().split(' ')[0])) ? 3 : 0) })).sort((a, b) => b.s - a.s).slice(0, 2);
      if (rec.length) html += `<h3 class="mt-4 mb-2">Recommended for you</h3><div class="results-grid">${rec.map((r) => IC.vacancyCard(r.v, { excerpt: false })).join('')}</div>`;
    } else if (!me.verified) {
      html += `<div class="alert alert-warn mt-3">${icon('shield')}<span>Your institution is <strong>${me.verification && me.verification.status === 'pending' ? 'awaiting verification' : 'not yet verified'}</strong>. Verified institutions receive a trust badge and appear first in search. <a href="#" data-go="verification">${me.verification && me.verification.status === 'pending' ? 'View status' : 'Request verification'}</a></span></div>`;
    }
    content.innerHTML = html;
    $$('[data-go]', content).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show(a.dataset.go); }));
    const pb = $('#ov-post'); if (pb) pb.onclick = () => { show('vacancies'); vacancyForm(); };
    IC.bindSaveButtons(content);
  }
  function recentAppsTable(list) {
    if (!list.length) return `<p class="muted small">No applications yet.${me.role === 'individual' ? ' <a href="opportunities.html">Find an opportunity</a>.' : ''}</p>`;
    return `<div class="table-wrap" style="border:0"><table><tbody>${list.map((a) => {
      const v = IC.getVac(a.vacId); const other = me.role === 'individual' ? IC.instOf(v) : IC.getUser(a.userId);
      return `<tr><td><div class="cell-user">${IC.avatar(other, 36)}<div><strong>${esc(me.role === 'individual' ? v.title : other.name)}</strong><span class="xs muted">${esc(me.role === 'individual' ? other.name : v.title)}</span></div></div></td><td class="xs muted">${IC.timeAgo(a.createdAt)}</td><td>${IC.pill(a.status)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }

  /* ---------------- Individual profile ---------------- */
  function indProfile() {
    const w = JSON.parse(JSON.stringify(me)); // working copy
    w.education = w.education || []; w.experience = w.experience || []; w.expertise = w.expertise || []; w.documents = w.documents || [];
    content.innerHTML = head('My profile', 'This is what institutions see when reviewing your applications.', `<a href="candidate.html?id=${me.id}" class="btn btn-light">${icon('eye')}Preview</a>`) + `
      <form id="pf" novalidate>
      <fieldset class="fieldset"><legend>Personal &amp; contact information</legend>
        <div class="flex mb-3" style="gap:1.2rem;align-items:center"><span id="pf-photo-prev">${IC.avatar(w, 96)}</span>
          <div><label class="btn btn-light btn-sm" style="cursor:pointer">${icon('upload')}Upload photo<input type="file" id="pf-photo" accept="image/*" hidden></label> <button type="button" class="btn btn-ghost btn-sm" id="pf-photo-rm">Remove</button><p class="xs muted mt-1">JPG or PNG. A clear, respectful headshot is recommended.</p></div></div>
        <div class="form-row"><div class="field"><label>Full name <span class="req">*</span></label><input type="text" id="pf-name" value="${esc(w.name)}"></div>
          <div class="field"><label>Professional headline</label><input type="text" id="pf-headline" value="${esc(w.headline || '')}" placeholder="e.g. Hafiz & Qur'an Teacher"></div></div>
        <div class="form-row"><div class="field"><label>Email <span class="req">*</span></label><input type="email" id="pf-email" value="${esc(w.email)}"></div>
          <div class="field"><label>Phone</label><input type="tel" id="pf-phone" value="${esc(w.phone || '')}"></div></div>
        <div class="form-row-3"><div class="field"><label>City / town</label><input type="text" id="pf-city" value="${esc(w.city || '')}"></div>
          <div class="field"><label>Province</label><select id="pf-prov"><option value="">Select…</option>${IC.PROVINCES.map((p) => `<option ${p === w.province ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
          <div class="field"><label>Gender</label><select id="pf-gender"><option value="">Prefer not to say</option>${['Male', 'Female'].map((g) => `<option ${g === w.gender ? 'selected' : ''}>${g}</option>`).join('')}</select></div></div>
        <div class="field"><label>Languages spoken</label><input type="text" id="pf-lang" value="${esc(w.languages || '')}" placeholder="e.g. English, Arabic, Urdu"></div>
        <div class="field"><label>Biography</label><textarea id="pf-bio" rows="5" placeholder="Introduce yourself, your journey of knowledge and how you wish to serve…">${esc(w.bio || '')}</textarea></div>
        <label class="check"><input type="checkbox" id="pf-otw" ${w.openToWork ? 'checked' : ''}> Show me as <strong>open to opportunities</strong> in the candidate directory</label>
      </fieldset>
      <fieldset class="fieldset"><legend>Education &amp; Islamic qualifications</legend><div id="edu-list"></div><button type="button" class="btn btn-light btn-sm" id="edu-add">${icon('plus')}Add qualification</button></fieldset>
      <fieldset class="fieldset"><legend>Teaching &amp; professional experience</legend><div id="exp-list"></div><button type="button" class="btn btn-light btn-sm" id="exp-add">${icon('plus')}Add experience</button></fieldset>
      <fieldset class="fieldset"><legend>Areas of expertise</legend><div class="tag-input" id="tags"></div><p class="xs muted mt-1">Type and press Enter or comma. Suggestions: Hifz, Tajweed, Khutbah, Fiqh, Arabic, Youth work, Adhan</p></fieldset>
      <fieldset class="fieldset"><legend>Certificates &amp; supporting documents</legend>
        <label class="file-drop">${icon('upload')}<div><strong>Click to upload</strong> certificates, sanad/ijazah, CV or references</div><div class="xs">PDF, JPG or PNG · up to 5 MB each</div><input type="file" id="pf-docs" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"></label>
        <ul class="doc-list" id="doc-list"></ul></fieldset>
      <div class="flex" style="justify-content:flex-end;position:sticky;bottom:0;background:var(--cream);padding:1rem 0;border-top:1px solid var(--line)"><button type="button" class="btn btn-light" id="pf-cancel">Discard changes</button><button class="btn btn-primary btn-lg" type="submit">${icon('check')}Save profile</button></div>
      </form>`;

    const renderEdu = () => { $('#edu-list').innerHTML = w.education.map((e, k) => `<div class="repeater-item"><button type="button" class="icon-btn remove" data-rm-edu="${k}" title="Remove">${icon('x')}</button><div class="form-row-3">
      <div class="field"><label>Qualification</label><input type="text" data-edu="${k}" data-f="qualification" value="${esc(e.qualification)}" placeholder="e.g. Alimiyyah, Hifz, BA Islamic Studies"></div>
      <div class="field"><label>Institution</label><input type="text" data-edu="${k}" data-f="institution" value="${esc(e.institution)}"></div>
      <div class="field"><label>Year completed</label><input type="text" data-edu="${k}" data-f="year" value="${esc(e.year)}"></div></div></div>`).join('') || '<p class="small muted mb-2">No qualifications added yet.</p>'; };
    const renderExp = () => { $('#exp-list').innerHTML = w.experience.map((e, k) => `<div class="repeater-item"><button type="button" class="icon-btn remove" data-rm-exp="${k}" title="Remove">${icon('x')}</button><div class="form-row-3">
      <div class="field"><label>Role</label><input type="text" data-exp="${k}" data-f="role" value="${esc(e.role)}"></div>
      <div class="field"><label>Institution / organisation</label><input type="text" data-exp="${k}" data-f="org" value="${esc(e.org)}"></div>
      <div class="field"><label>Period</label><input type="text" data-exp="${k}" data-f="years" value="${esc(e.years)}" placeholder="2018 – Present"></div></div>
      <div class="field"><label>Details</label><input type="text" data-exp="${k}" data-f="details" value="${esc(e.details || '')}"></div></div>`).join('') || '<p class="small muted mb-2">No experience added yet.</p>'; };
    const renderTags = () => { $('#tags').innerHTML = w.expertise.map((t, k) => `<span class="tag">${esc(t)}<button type="button" data-rm-tag="${k}" aria-label="Remove">×</button></span>`).join('') + '<input type="text" id="tag-in" placeholder="Add expertise…">'; bindTagInput(); };
    const renderDocs = () => { $('#doc-list').innerHTML = w.documents.map((d, k) => `<li>${icon('file')}<span class="grow">${esc(d.name)}</span><span class="xs muted">${IC.fileSize(d.size)}</span>${d.data ? `<a class="icon-btn" href="${d.data}" download="${esc(d.name)}" title="Download">${icon('download')}</a>` : ''}<button type="button" class="icon-btn" data-rm-doc="${k}" title="Remove">${icon('trash')}</button></li>`).join(''); };
    function bindTagInput() {
      const ti = $('#tag-in');
      ti.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ',') && ti.value.trim()) { e.preventDefault(); const v = ti.value.trim().replace(/,$/, ''); if (!w.expertise.includes(v)) w.expertise.push(v); renderTags(); $('#tag-in').focus(); }
        else if (e.key === 'Backspace' && !ti.value && w.expertise.length) { w.expertise.pop(); renderTags(); $('#tag-in').focus(); }
        else if (e.key === 'Enter') e.preventDefault();
      });
    }
    renderEdu(); renderExp(); renderTags(); renderDocs();

    const form = $('#pf');
    form.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.edu !== undefined) w.education[t.dataset.edu][t.dataset.f] = t.value;
      if (t.dataset.exp !== undefined) w.experience[t.dataset.exp][t.dataset.f] = t.value;
    });
    form.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.rmEdu !== undefined) { w.education.splice(+b.dataset.rmEdu, 1); renderEdu(); }
      if (b.dataset.rmExp !== undefined) { w.experience.splice(+b.dataset.rmExp, 1); renderExp(); }
      if (b.dataset.rmTag !== undefined) { w.expertise.splice(+b.dataset.rmTag, 1); renderTags(); }
      if (b.dataset.rmDoc !== undefined) { w.documents.splice(+b.dataset.rmDoc, 1); renderDocs(); }
    });
    $('#tags').addEventListener('click', (e) => { if (e.target.id === 'tags') $('#tag-in').focus(); });
    $('#edu-add').onclick = () => { w.education.push({ qualification: '', institution: '', year: '' }); renderEdu(); $$('[data-edu]').slice(-3)[0].focus(); };
    $('#exp-add').onclick = () => { w.experience.push({ role: '', org: '', years: '', details: '' }); renderExp(); $$('[data-exp]').slice(-4)[0].focus(); };
    $('#pf-photo').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; w.photo = await IC.resizeImage(f, 320); $('#pf-photo-prev').innerHTML = IC.avatar(w, 96); };
    $('#pf-photo-rm').onclick = () => { w.photo = ''; $('#pf-photo-prev').innerHTML = IC.avatar(w, 96); };
    $('#pf-docs').onchange = async (e) => {
      for (const f of e.target.files) {
        if (f.size > 5e6) { IC.toast(f.name + ' is larger than 5 MB.', 'error'); continue; }
        const d = { name: f.name, size: f.size, uploadedAt: new Date().toISOString() };
        if (f.size <= 400e3) d.data = await IC.readFile(f); // keep small files downloadable in demo storage
        w.documents.push(d);
      }
      e.target.value = ''; renderDocs(); IC.toast('Document(s) added — remember to save');
    };
    $('#pf-cancel').onclick = () => show('profile');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ti = $('#tag-in'); if (ti && ti.value.trim() && !w.expertise.includes(ti.value.trim())) w.expertise.push(ti.value.trim());
      const name = $('#pf-name').value.trim(); const email = $('#pf-email').value.trim();
      if (name.length < 3) { IC.toast('Please enter your full name.', 'error'); return; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { IC.toast('Please enter a valid email.', 'error'); return; }
      if (db().users.some((u) => u.id !== me.id && u.email.toLowerCase() === email.toLowerCase())) { IC.toast('That email is used by another account.', 'error'); return; }
      Object.assign(me, { name, email, headline: $('#pf-headline').value.trim(), phone: $('#pf-phone').value.trim(), city: $('#pf-city').value.trim(), province: $('#pf-prov').value, gender: $('#pf-gender').value, languages: $('#pf-lang').value.trim(), bio: $('#pf-bio').value.trim(), openToWork: $('#pf-otw').checked,
        photo: w.photo, education: w.education.filter((x) => x.qualification.trim()), experience: w.experience.filter((x) => x.role.trim()), expertise: w.expertise, documents: w.documents });
      IC.save(); IC.renderHeader(); renderSide(); IC.toast('Profile saved'); show('profile');
    });
  }

  /* ---------------- Institution profile ---------------- */
  function instProfile() {
    let logo = me.logo || '';
    const v = (k) => esc(me[k] || '');
    content.innerHTML = head('Organisation profile', 'Introduce your institution to potential candidates.', `<a href="institution.html?id=${me.id}" class="btn btn-light">${icon('eye')}Preview</a>`) + `
      <form id="ipf" novalidate>
      <fieldset class="fieldset"><legend>Organisation details</legend>
        <div class="flex mb-3" style="gap:1.2rem;align-items:center"><span id="ipf-logo-prev">${IC.instLogo(me, 96)}</span>
          <div><label class="btn btn-light btn-sm" style="cursor:pointer">${icon('upload')}Upload logo<input type="file" id="ipf-logo" accept="image/*" hidden></label> <button type="button" class="btn btn-ghost btn-sm" id="ipf-logo-rm">Remove</button></div></div>
        <div class="form-row"><div class="field"><label>Institution name <span class="req">*</span></label><input type="text" id="ipf-name" value="${v('name')}"></div>
          <div class="field"><label>Type</label><select id="ipf-type">${IC.INST_TYPES.map((t) => `<option ${t === me.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
        <div class="field"><label>About the organisation</label><textarea id="ipf-about" rows="6" placeholder="Your history, community, programmes and values…">${v('about')}</textarea></div>
        <div class="form-row"><div class="field"><label>Year established</label><input type="text" id="ipf-est" value="${v('established')}"></div>
          <div class="field"><label>Contact person</label><input type="text" id="ipf-contact" value="${v('contactPerson')}" placeholder="Name and role"></div></div>
      </fieldset>
      <fieldset class="fieldset"><legend>Location &amp; contact</legend>
        <div class="field"><label>Street address</label><input type="text" id="ipf-addr" value="${v('address')}"></div>
        <div class="form-row-3"><div class="field"><label>Suburb / area</label><input type="text" id="ipf-area" value="${v('area')}"></div>
          <div class="field"><label>City / town</label><input type="text" id="ipf-city" value="${v('city')}"></div>
          <div class="field"><label>Province</label><select id="ipf-prov">${IC.PROVINCES.map((p) => `<option ${p === me.province ? 'selected' : ''}>${p}</option>`).join('')}</select></div></div>
        <div class="form-row-3"><div class="field"><label>Email <span class="req">*</span></label><input type="email" id="ipf-email" value="${v('email')}"></div>
          <div class="field"><label>Phone</label><input type="tel" id="ipf-phone" value="${v('phone')}"></div>
          <div class="field"><label>Website</label><input type="text" id="ipf-web" value="${v('website')}"></div></div>
      </fieldset>
      <div class="flex" style="justify-content:flex-end"><button type="button" class="btn btn-light" id="ipf-cancel">Discard changes</button><button class="btn btn-primary btn-lg" type="submit">${icon('check')}Save profile</button></div></form>`;
    $('#ipf-logo').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; logo = await IC.resizeImage(f, 320); $('#ipf-logo-prev').innerHTML = IC.instLogo({ name: me.name, logo }, 96); };
    $('#ipf-logo-rm').onclick = () => { logo = ''; $('#ipf-logo-prev').innerHTML = IC.instLogo({ name: me.name }, 96); };
    $('#ipf-cancel').onclick = () => show('profile');
    $('#ipf').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#ipf-name').value.trim(), email = $('#ipf-email').value.trim();
      if (name.length < 3) { IC.toast('Please enter the institution name.', 'error'); return; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { IC.toast('Please enter a valid email.', 'error'); return; }
      if (db().users.some((u) => u.id !== me.id && u.email.toLowerCase() === email.toLowerCase())) { IC.toast('That email is used by another account.', 'error'); return; }
      Object.assign(me, { name, email, logo, type: $('#ipf-type').value, about: $('#ipf-about').value.trim(), established: $('#ipf-est').value.trim(), contactPerson: $('#ipf-contact').value.trim(), address: $('#ipf-addr').value.trim(), area: $('#ipf-area').value.trim(), city: $('#ipf-city').value.trim(), province: $('#ipf-prov').value, phone: $('#ipf-phone').value.trim(), website: $('#ipf-web').value.trim() });
      IC.save(); IC.renderHeader(); renderSide(); IC.toast('Organisation profile saved'); show('profile');
    });
  }

  /* ---------------- Individual applications ---------------- */
  function indApplications() {
    const apps = myApps().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    content.innerHTML = head('My applications', 'Track the progress of every opportunity you have applied for.', `<a href="opportunities.html" class="btn btn-gold">${icon('search')}Find opportunities</a>`) +
      (apps.length ? `<div class="toolbar"><select id="ia-status"><option value="">All statuses</option>${IC.APP_STATUSES.concat('withdrawn').map((s) => `<option value="${s}">${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select></div><div class="table-wrap"><table><thead><tr><th>Opportunity</th><th>Institution</th><th>Applied</th><th>Status</th><th></th></tr></thead><tbody id="ia-body"></tbody></table></div>`
        : IC.emptyState('file', 'No applications yet', 'When you apply for opportunities they will appear here.', '<a href="opportunities.html" class="btn btn-primary">Browse opportunities</a>'));
    if (!apps.length) return;
    const draw = () => {
      const s = $('#ia-status').value;
      $('#ia-body').innerHTML = apps.filter((a) => !s || a.status === s).map((a) => {
        const v = IC.getVac(a.vacId); const i = IC.instOf(v);
        return `<tr><td><a href="opportunity.html?id=${v.id}"><strong>${esc(v.title)}</strong></a><div class="xs muted">${esc(v.city)} · ${esc(v.type)}</div></td><td><div class="cell-user">${IC.instLogo(i, 34)}<span class="small">${esc(i.name)}</span></div></td><td class="small">${IC.fmtDate(a.createdAt)}</td><td>${IC.pill(a.status)}</td>
          <td><div class="flex"><button class="btn btn-light btn-sm" data-view="${a.id}">View</button><a class="icon-btn" href="dashboard.html?tab=messages&with=${i.id}" title="Message institution">${icon('msg')}</a>${['submitted', 'shortlisted'].includes(a.status) ? `<button class="icon-btn" data-wd="${a.id}" title="Withdraw">${icon('x')}</button>` : ''}</div></td></tr>`;
      }).join('') || '<tr><td colspan="5" class="center muted">No applications with this status.</td></tr>';
    };
    draw(); $('#ia-status').onchange = draw;
    content.addEventListener('click', async (e) => {
      const vb = e.target.closest('[data-view]'); const wb = e.target.closest('[data-wd]');
      if (vb) {
        const a = db().applications.find((x) => x.id === vb.dataset.view); const v = IC.getVac(a.vacId);
        const steps = ['submitted', 'shortlisted', 'interview', 'accepted']; const idx = steps.indexOf(a.status);
        IC.modal({ title: v.title, body: `<p class="small muted mb-2">${esc(IC.instOf(v).name)} · Applied ${IC.fmtDate(a.createdAt)}</p>
          <div class="flex mb-3" style="gap:0">${steps.map((s, k) => `<div style="flex:1;text-align:center"><div style="height:6px;background:${idx >= k && a.status !== 'rejected' && a.status !== 'withdrawn' ? 'var(--emerald-500)' : 'var(--sand)'};border-radius:4px;margin:0 2px"></div><span class="xs ${idx >= k ? '' : 'muted'}" style="text-transform:capitalize">${s}</span></div>`).join('')}</div>
          ${a.status === 'rejected' ? `<div class="alert alert-danger">${icon('info')}<span>Unfortunately this application was not successful. May Allah grant you what is best.</span></div>` : ''}
          ${a.status === 'withdrawn' ? `<div class="alert alert-warn">${icon('info')}<span>You withdrew this application.</span></div>` : ''}
          <h4 class="mb-1">Your cover letter</h4><p class="small" style="white-space:pre-wrap;background:var(--cream);padding:1rem;border-radius:10px">${esc(a.cover)}</p>
          ${(a.docs || []).length ? `<h4 class="mt-2 mb-1">Attached documents</h4><ul class="doc-list">${a.docs.map((d) => `<li>${icon('file')}<span class="grow">${esc(d)}</span></li>`).join('')}</ul>` : ''}`,
          foot: `<a href="opportunity.html?id=${v.id}" class="btn btn-light">View listing</a><button class="btn btn-primary" data-close>Close</button>` });
      }
      if (wb) {
        if (!(await IC.confirmBox('Withdraw application?', 'The institution will be notified that you have withdrawn.', 'Withdraw', true))) return;
        const a = db().applications.find((x) => x.id === wb.dataset.wd); a.status = 'withdrawn'; IC.save();
        IC.sendMessage(me.id, IC.getVac(a.vacId).instId, `Application for “${IC.getVac(a.vacId).title}” has been withdrawn by the applicant.`, true);
        IC.toast('Application withdrawn'); show('applications');
      }
    });
  }

  /* ---------------- Saved ---------------- */
  function saved() {
    const draw = () => {
      const list = (me.saved || []).map(IC.getVac).filter(Boolean);
      content.innerHTML = head('Saved opportunities', 'Opportunities you have bookmarked for later.') + (list.length ? `<div class="results-grid">${list.map((v) => IC.vacancyCard(v)).join('')}</div>` : IC.emptyState('bookmark', 'Nothing saved yet', 'Tap the bookmark icon on any opportunity to save it here.', '<a href="opportunities.html" class="btn btn-primary">Browse opportunities</a>'));
    };
    draw();
    content.addEventListener('click', (e) => { if (e.target.closest('[data-save]')) setTimeout(draw, 0); });
    IC.bindSaveButtons(content);
  }

  /* ---------------- Vacancies (institution) ---------------- */
  function vacancies() {
    const list = db().vacancies.filter((v) => v.instId === me.id && v.status !== 'removed').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    content.innerHTML = head('Vacancies', 'Create, edit and manage the positions you advertise.', `<button class="btn btn-gold" id="vac-new">${icon('plus')}Post new vacancy</button>`) +
      (!me.verified ? `<div class="alert alert-info">${icon('info')}<span>Your listings will show as from an <strong>unverified</strong> institution until verification is approved. <a href="#" id="go-ver">Request verification</a>.</span></div>` : '') +
      (list.length ? `<div class="table-wrap"><table><thead><tr><th>Position</th><th>Applications</th><th>Views</th><th>Closing</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.map((v) => {
        const n = IC.appsForVac(v.id).filter((a) => a.status !== 'withdrawn').length; const open = IC.isOpen(v);
        return `<tr><td><a href="opportunity.html?id=${v.id}"><strong>${esc(v.title)}</strong></a><div class="xs muted">${esc(v.category)} · ${esc(v.type)} · ${esc(v.city)}</div></td>
          <td><a href="#" data-apps="${v.id}">${n} applicant${n === 1 ? '' : 's'}</a></td><td class="small">${v.views || 0}</td><td class="small">${IC.fmtDate(v.closing)}</td><td>${IC.pill(open ? 'open' : 'closed')}${v.flagged ? ' ' + IC.pill('flagged', 'under review') : ''}</td>
          <td><div class="flex"><button class="icon-btn" data-edit="${v.id}" title="Edit">${icon('edit')}</button><button class="btn btn-light btn-sm" data-toggle="${v.id}">${open ? 'Close' : 'Reopen'}</button><button class="icon-btn" data-del="${v.id}" title="Delete">${icon('trash')}</button></div></td></tr>`;
      }).join('')}</tbody></table></div>` : IC.emptyState('briefcase', 'No vacancies yet', 'Post your first vacancy to start receiving applications.', '<button class="btn btn-primary" id="vac-new2">Post a vacancy</button>'));
    const nb = $('#vac-new'); nb.onclick = () => vacancyForm();
    const nb2 = $('#vac-new2'); if (nb2) nb2.onclick = () => vacancyForm();
    const gv = $('#go-ver'); if (gv) gv.onclick = (e) => { e.preventDefault(); show('verification'); };
    content.onclick = async (e) => {
      const ed = e.target.closest('[data-edit]'), tg = e.target.closest('[data-toggle]'), dl = e.target.closest('[data-del]'), ap = e.target.closest('[data-apps]');
      if (ed) vacancyForm(IC.getVac(ed.dataset.edit));
      if (ap) { e.preventDefault(); history.replaceState(null, '', 'dashboard.html?tab=applications&vac=' + ap.dataset.apps); currentTab = 'applications'; renderSide(); resetContent(); instApplications(); }
      if (tg) {
        const v = IC.getVac(tg.dataset.toggle);
        if (IC.isOpen(v)) { v.status = 'closed'; IC.toast('Vacancy closed'); }
        else { v.status = 'open'; if (IC.daysLeft(v.closing) < 0) { const d = new Date(Date.now() + 14 * 864e5); v.closing = d.toISOString().slice(0, 10); IC.toast('Reopened — closing date extended by 14 days'); } else IC.toast('Vacancy reopened'); }
        IC.save(); show('vacancies');
      }
      if (dl) {
        if (!(await IC.confirmBox('Delete vacancy?', 'This permanently removes the listing and its applications.', 'Delete', true))) return;
        const id = dl.dataset.del; db().vacancies = db().vacancies.filter((v) => v.id !== id); db().applications = db().applications.filter((a) => a.vacId !== id);
        IC.save(); IC.toast('Vacancy deleted'); show('vacancies');
      }
    };
    if (IC.param('new') === '1') { history.replaceState(null, '', 'dashboard.html?tab=vacancies'); vacancyForm(); }
    const eid = IC.param('edit'); if (eid && IC.getVac(eid) && IC.getVac(eid).instId === me.id) { history.replaceState(null, '', 'dashboard.html?tab=vacancies'); vacancyForm(IC.getVac(eid)); }
  }
  function vacancyForm(v) {
    const editing = !!v;
    v = v || { title: '', category: '', type: 'Full-time', city: me.city || '', province: me.province || '', salary: '', closing: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), description: '', responsibilities: [], requirements: [] };
    const m = IC.modal({ title: editing ? 'Edit vacancy' : 'Post a new vacancy', size: 'lg', body: `
      <div class="field"><label>Position title <span class="req">*</span></label><input type="text" id="vf-title" value="${esc(v.title)}" placeholder="e.g. Resident Imam, Hifz Teacher"></div>
      <div class="form-row-3"><div class="field"><label>Category <span class="req">*</span></label><select id="vf-cat"><option value="">Select…</option>${IC.CATEGORIES.map((c) => `<option ${c.name === v.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Employment type</label><select id="vf-type">${IC.JOB_TYPES.map((t) => `<option ${t === v.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="field"><label>Closing date <span class="req">*</span></label><input type="date" id="vf-close" value="${esc(v.closing)}"></div></div>
      <div class="form-row-3"><div class="field"><label>City / town <span class="req">*</span></label><input type="text" id="vf-city" value="${esc(v.city)}"></div>
        <div class="field"><label>Province</label><select id="vf-prov">${IC.PROVINCES.map((p) => `<option ${p === v.province ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        <div class="field"><label>Remuneration</label><input type="text" id="vf-sal" value="${esc(v.salary)}" placeholder="e.g. R12 000 pm"></div></div>
      <div class="field"><label>Description <span class="req">*</span></label><textarea id="vf-desc" rows="4">${esc(v.description)}</textarea></div>
      <div class="form-row"><div class="field"><label>Responsibilities</label><textarea id="vf-resp" rows="5" placeholder="One per line">${esc((v.responsibilities || []).join('\n'))}</textarea></div>
        <div class="field"><label>Requirements</label><textarea id="vf-req" rows="5" placeholder="One per line">${esc((v.requirements || []).join('\n'))}</textarea></div></div>`,
      foot: `<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-gold" id="vf-save">${icon('check')}${editing ? 'Save changes' : 'Publish vacancy'}</button>` });
    $('#vf-save', m.el).onclick = () => {
      const g = (id) => $('#' + id, m.el).value.trim();
      if (!g('vf-title') || !g('vf-cat') || !g('vf-city') || !g('vf-desc') || !g('vf-close')) { IC.toast('Please complete all required fields.', 'error'); return; }
      if (!editing && IC.daysLeft(g('vf-close')) < 0) { IC.toast('Closing date must be in the future.', 'error'); return; }
      const lines = (s) => s.split('\n').map((x) => x.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
      const data = { title: g('vf-title'), category: g('vf-cat'), type: g('vf-type'), closing: g('vf-close'), city: g('vf-city'), province: g('vf-prov'), salary: g('vf-sal'), description: g('vf-desc'), responsibilities: lines(g('vf-resp')), requirements: lines(g('vf-req')) };
      if (editing) { Object.assign(v, data); if (IC.daysLeft(v.closing) >= 0 && v.status === 'closed') {} IC.toast('Vacancy updated'); }
      else { db().vacancies.push(Object.assign({ id: IC.uid('v'), instId: me.id, status: 'open', flagged: false, views: 0, createdAt: new Date().toISOString() }, data)); IC.toast('Vacancy published'); }
      IC.save(); m.close(); show('vacancies');
    };
  }

  /* ---------------- Applications (institution) ---------------- */
  function instApplications() {
    const myVacs = db().vacancies.filter((v) => v.instId === me.id && v.status !== 'removed');
    const pre = IC.param('vac') || '';
    content.innerHTML = head('Applications', 'Review applicants, shortlist candidates and keep them informed.') +
      `<div class="toolbar"><select id="fa-vac"><option value="">All vacancies</option>${myVacs.map((v) => `<option value="${v.id}" ${v.id === pre ? 'selected' : ''}>${esc(v.title)}</option>`).join('')}</select>
        <select id="fa-status"><option value="">All statuses</option>${IC.APP_STATUSES.map((s) => `<option value="${s}">${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select>
        <input type="search" id="fa-q" placeholder="Search applicant…" class="grow"></div>
       <div class="table-wrap"><table><thead><tr><th>Applicant</th><th>Vacancy</th><th>Applied</th><th>Status</th><th>Actions</th></tr></thead><tbody id="fa-body"></tbody></table></div>`;
    const draw = () => {
      const vf = $('#fa-vac').value, sf = $('#fa-status').value, q = $('#fa-q').value.toLowerCase();
      const list = myApps().filter((a) => (!vf || a.vacId === vf) && (!sf || a.status === sf) && (!q || IC.getUser(a.userId).name.toLowerCase().includes(q))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      $('#fa-body').innerHTML = list.map((a) => {
        const u = IC.getUser(a.userId); const v = IC.getVac(a.vacId);
        if (!u) return '';
        return `<tr><td><div class="cell-user">${IC.avatar(u, 40)}<div><strong><a href="candidate.html?id=${u.id}">${esc(u.name)}</a></strong><span class="xs muted">${esc(u.headline || '')}</span> ${u.verified ? IC.verifiedBadge(u) : ''}</div></div></td>
          <td class="small">${esc(v.title)}</td><td class="small">${IC.timeAgo(a.createdAt)}</td>
          <td><select data-status="${a.id}" style="width:auto;padding:.35rem .6rem;font-size:.82rem">${IC.APP_STATUSES.map((s) => `<option value="${s}" ${s === a.status ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select></td>
          <td><div class="flex"><button class="btn btn-light btn-sm" data-review="${a.id}">Review</button><a class="icon-btn" title="Message" href="dashboard.html?tab=messages&with=${u.id}">${icon('msg')}</a></div></td></tr>`;
      }).join('') || `<tr><td colspan="5">${IC.emptyState('inbox', 'No applications found', myVacs.length ? 'Applications for your vacancies will appear here.' : 'Post a vacancy to start receiving applications.')}</td></tr>`;
    };
    draw();
    ['#fa-vac', '#fa-status'].forEach((s) => ($(s).onchange = draw)); $('#fa-q').oninput = draw;
    content.onchange = (e) => { const s = e.target.closest('[data-status]'); if (s) setStatus(s.dataset.status, s.value, draw); };
    content.onclick = (e) => { const r = e.target.closest('[data-review]'); if (r) reviewApp(r.dataset.review, draw); };
  }
  function setStatus(appId, status, after) {
    const a = db().applications.find((x) => x.id === appId); if (!a || a.status === status) return;
    a.status = status; IC.save();
    const v = IC.getVac(a.vacId);
    const msgs = { shortlisted: `Good news! Your application for “${v.title}” has been shortlisted. We will be in touch regarding next steps.`, interview: `You have been invited to an interview for “${v.title}”. Please check your messages for details.`, accepted: `Alhamdulillah! Your application for “${v.title}” has been successful. We will contact you with the offer details.`, rejected: `Thank you for applying for “${v.title}”. After careful consideration, we will not be proceeding with your application at this time. We pray Allah grants you success.`, submitted: `Your application for “${v.title}” has been moved back to under review.` };
    IC.sendMessage(me.id, a.userId, msgs[status], true);
    IC.toast(`Status updated to “${status}” — applicant notified`); renderSide();
    if (after) after();
  }
  function reviewApp(appId, after) {
    const a = db().applications.find((x) => x.id === appId); const u = IC.getUser(a.userId); const v = IC.getVac(a.vacId);
    const m = IC.modal({ title: 'Application review', size: 'lg', body: `
      <div class="flex mb-2" style="align-items:flex-start;gap:1rem">${IC.avatar(u, 72)}<div style="flex:1"><h3>${esc(u.name)}</h3><p class="small muted" style="margin:0">${esc(u.headline || '')}</p><div class="flex flex-wrap xs muted mt-1">${icon('pin')}${esc(u.city || '')} · ${icon('mail')}${esc(u.email)} · ${icon('phone')}${esc(u.phone || '—')} ${IC.verifiedBadge(u)}</div></div>${IC.pill(a.status)}</div>
      <p class="small"><strong>Applied for:</strong> ${esc(v.title)} · ${IC.fmtDate(a.createdAt)}</p>
      <h4 class="mt-2 mb-1">Cover letter</h4><p class="small" style="white-space:pre-wrap;background:var(--cream);padding:1rem;border-radius:10px">${esc(a.cover)}</p>
      <div class="grid grid-2 mt-2" style="gap:1rem">
        <div><h4 class="mb-1">Qualifications</h4>${(u.education || []).map((e) => `<p class="small" style="margin-bottom:.4rem"><strong>${esc(e.qualification)}</strong><br><span class="muted">${esc(e.institution)} ${esc(e.year || '')}</span></p>`).join('') || '<p class="small muted">None listed</p>'}</div>
        <div><h4 class="mb-1">Experience</h4>${(u.experience || []).map((e) => `<p class="small" style="margin-bottom:.4rem"><strong>${esc(e.role)}</strong><br><span class="muted">${esc(e.org)} · ${esc(e.years || '')}</span></p>`).join('') || '<p class="small muted">None listed</p>'}</div></div>
      ${(u.expertise || []).length ? `<div class="tags mt-1">${u.expertise.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
      <h4 class="mt-3 mb-1">Documents</h4>${(u.documents || []).length ? `<ul class="doc-list" style="margin-top:0">${u.documents.map((d) => `<li>${icon('file')}<span class="grow">${esc(d.name)}</span>${(a.docs || []).includes(d.name) ? '<span class="tag tag-gold xs">Attached</span>' : ''}${d.data ? `<a href="${d.data}" download="${esc(d.name)}" class="icon-btn">${icon('download')}</a>` : ''}</li>`).join('')}</ul>` : '<p class="small muted">No documents uploaded.</p>'}
      <div class="field mt-2"><label>Private notes (only visible to your institution)</label><textarea id="rv-notes" rows="3">${esc(a.notes || '')}</textarea></div>`,
      foot: `<a href="candidate.html?id=${u.id}" class="btn btn-light">Full profile</a><a href="dashboard.html?tab=messages&with=${u.id}" class="btn btn-light">${icon('msg')}Message</a>
        <button class="btn btn-danger btn-sm" data-st="rejected">Reject</button><button class="btn btn-outline btn-sm" data-st="shortlisted">Shortlist</button><button class="btn btn-outline btn-sm" data-st="interview">Invite to interview</button><button class="btn btn-primary btn-sm" data-st="accepted">Accept</button>` });
    const saveNotes = () => { a.notes = $('#rv-notes', m.el).value; IC.save(); };
    $('#rv-notes', m.el).addEventListener('change', saveNotes);
    $$('[data-st]', m.el).forEach((b) => (b.onclick = () => { saveNotes(); setStatus(a.id, b.dataset.st, after); m.close(); }));
  }

  /* ---------------- Messages ---------------- */
  function linkify(text) { return esc(text).replace(/\b((?:opportunity|institution|candidate)\.html\?id=[\w]+)/g, '<a href="$1" style="color:inherit;text-decoration:underline">$1</a>'); }
  function messages() {
    let withId = IC.param('with');
    const convos = () => {
      const map = {};
      db().messages.filter((m) => m.from === me.id || m.to === me.id).forEach((m) => { const o = m.from === me.id ? m.to : m.from; (map[o] = map[o] || []).push(m); });
      if (withId && !map[withId] && IC.getUser(withId)) map[withId] = [];
      return Object.entries(map).map(([o, ms]) => ({ other: IC.getUser(o), ms: ms.sort((a, b) => a.createdAt.localeCompare(b.createdAt)) })).filter((c) => c.other)
        .sort((a, b) => ((b.ms.at(-1) || { createdAt: '9' }).createdAt).localeCompare((a.ms.at(-1) || { createdAt: '9' }).createdAt));
    };
    content.innerHTML = head('Messages', 'Communicate directly with ' + (me.role === 'institution' ? 'applicants and candidates.' : 'institutions.')) + `<div class="msg-layout"><div class="convo-list" id="convo-list"></div><div class="thread" id="thread"></div></div>`;
    function drawList() {
      const cs = convos();
      if (!withId && cs.length && window.innerWidth > 900) withId = cs[0].other.id;
      $('#convo-list').innerHTML = cs.map((c) => { const last = c.ms.at(-1); const unread = c.ms.some((m) => m.to === me.id && !m.read);
        return `<button class="convo ${c.other.id === withId ? 'active' : ''} ${unread ? 'unread' : ''}" data-c="${c.other.id}">${IC.avatar(c.other, 40)}<div class="c-body"><strong>${esc(c.other.role === 'admin' ? 'Imam Connect Team' : c.other.name)}</strong><div class="c-prev">${last ? esc((last.from === me.id ? 'You: ' : '') + last.body) : 'Start a conversation'}</div></div><span class="xs muted">${last ? IC.timeAgo(last.createdAt) : ''}</span></button>`; }).join('') || `<div class="thread-empty">${icon('inbox')}<p class="small mt-1">No conversations yet.</p></div>`;
    }
    function drawThread() {
      const t = $('#thread');
      const c = convos().find((x) => x.other.id === withId);
      if (!c) { t.innerHTML = `<div class="thread-empty">${icon('msg')}<h4 class="mt-1">Select a conversation</h4><p class="small">${me.role === 'institution' ? 'Message candidates from their profile or from an application.' : 'You can message an institution from its profile page.'}</p></div>`; return; }
      let changed = false; c.ms.forEach((m) => { if (m.to === me.id && !m.read) { m.read = true; changed = true; } });
      if (changed) { IC.save(); IC.renderHeader(); renderSide(); }
      const o = c.other; const link = o.role === 'institution' ? `institution.html?id=${o.id}` : o.role === 'individual' ? `candidate.html?id=${o.id}` : '#';
      t.innerHTML = `<div class="thread-head">${IC.avatar(o, 40)}<div><strong>${esc(o.role === 'admin' ? 'Imam Connect Team' : o.name)}</strong><div class="xs muted">${o.role === 'admin' ? 'Platform administration' : `<a href="${link}">View profile</a>`}</div></div></div>
        <div class="thread-body" id="tb">${c.ms.map((m) => `<div class="bubble ${m.system ? 'system' : m.from === me.id ? 'me' : ''}">${linkify(m.body)}<span class="time">${IC.timeAgo(m.createdAt)}</span></div>`).join('') || '<p class="center muted small">No messages yet. Say salaam!</p>'}</div>
        ${o.role === 'admin' ? '<div class="thread-form"><p class="xs muted">This is an automated notification channel. For help, use the <a href="contact.html">contact page</a>.</p></div>' : `<form class="thread-form" id="tf"><textarea id="tf-body" placeholder="Write a message… (Enter to send, Shift+Enter for new line)" rows="1"></textarea><button class="btn btn-primary" type="submit">${icon('send')}</button></form>`}`;
      const tb = $('#tb'); tb.scrollTop = tb.scrollHeight;
      const f = $('#tf');
      if (f) {
        const ta = $('#tf-body');
        ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
        f.addEventListener('submit', (e) => { e.preventDefault(); const b = ta.value.trim(); if (!b) return; IC.sendMessage(me.id, o.id, b); drawList(); drawThread(); $('#tf-body').focus(); });
      }
    }
    $('#convo-list').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; withId = b.dataset.c; history.replaceState(null, '', 'dashboard.html?tab=messages&with=' + withId); drawList(); drawThread(); if (window.innerWidth <= 900) $('#thread').scrollIntoView({ behavior: 'smooth' }); });
    drawList(); drawThread();
  }

  /* ---------------- Verification ---------------- */
  function verification() {
    const ver = me.verification || (me.verification = { status: 'none', docs: [], note: '' });
    const st = me.verified ? 'approved' : ver.status;
    const reqDocs = me.role === 'institution' ? ['NPO / PBO / company registration certificate', 'Proof of address (utility bill or lease)', 'Letter from trustees / committee confirming the account holder'] : ['Certified copy of ID or passport', 'Islamic qualification certificate(s) (e.g. Alimiyyah, Hifz sanad, Ijazah)', 'Reference letter from a recognised scholar or institution (optional)'];
    let html = head('Verification', 'Verification builds trust across the Imam Connect community.');
    if (st === 'approved') html += `<div class="card center" style="padding:3rem"><div style="width:80px;height:80px;margin:0 auto 1rem;border-radius:50%;background:var(--gold-50);color:var(--gold-dark);display:flex;align-items:center;justify-content:center;border:2px solid var(--gold)">${icon('shield')}</div><h3>Your account is verified</h3><p class="muted mt-1">A verified badge is displayed on your profile${me.role === 'institution' ? ' and all your listings' : ''}. Alhamdulillah.</p></div>`;
    else if (st === 'pending') html += `<div class="alert alert-info">${icon('clock')}<span><strong>Verification pending.</strong> Submitted ${IC.fmtDate(ver.requestedAt)}. Our team typically reviews requests within 3–5 working days.</span></div><div class="card"><h4 class="mb-1">Submitted documents</h4><ul class="doc-list">${ver.docs.map((d) => `<li>${icon('file')}<span class="grow">${esc(d.name)}</span><span class="xs muted">${IC.fileSize(d.size)}</span></li>`).join('')}</ul>${ver.message ? `<p class="small mt-2"><strong>Your note:</strong> ${esc(ver.message)}</p>` : ''}<button class="btn btn-light btn-sm mt-2" id="vr-cancel">Cancel request</button></div>`;
    else {
      if (st === 'rejected') html += `<div class="alert alert-danger">${icon('alert')}<span><strong>Your previous request was not approved.</strong>${ver.note ? ' Reason: ' + esc(ver.note) : ''} Please address the feedback and resubmit.</span></div>`;
      html += `<div class="grid" style="grid-template-columns:1fr 1.3fr;align-items:start">
        <div class="card"><h4 class="mb-1">Why get verified?</h4><ul class="info-list"><li>${icon('shield')}<span>Display a trusted verified badge</span></li><li>${icon('star')}<span>Appear first in search results</span></li><li>${icon('users')}<span>${me.role === 'institution' ? 'Attract more qualified applicants' : 'Stand out to institutions'}</span></li></ul>
          <h4 class="mt-2 mb-1">Required documents</h4><ul class="prose small" style="padding-left:1.1rem">${reqDocs.map((d) => `<li>${d}</li>`).join('')}</ul></div>
        <div class="card"><h4 class="mb-2">Submit verification request</h4>
          <label class="file-drop">${icon('upload')}<div><strong>Upload documents</strong></div><div class="xs">PDF, JPG or PNG</div><input type="file" id="vr-files" multiple accept=".pdf,.jpg,.jpeg,.png"></label>
          <ul class="doc-list" id="vr-list"></ul>
          <div class="field mt-2"><label>Note to the verification team (optional)</label><textarea id="vr-msg" rows="3"></textarea></div>
          <label class="check"><input type="checkbox" id="vr-decl"> I declare that the documents submitted are genuine and belong to ${me.role === 'institution' ? 'this institution' : 'me'}.</label>
          <button class="btn btn-gold btn-block mt-1" id="vr-submit">${icon('shield')}Submit for verification</button></div></div>`;
    }
    content.innerHTML = html;
    const files = [];
    const drawFiles = () => { const l = $('#vr-list'); if (l) l.innerHTML = files.map((f, k) => `<li>${icon('file')}<span class="grow">${esc(f.name)}</span><span class="xs muted">${IC.fileSize(f.size)}</span><button class="icon-btn" data-rmf="${k}">${icon('x')}</button></li>`).join(''); };
    const fi = $('#vr-files');
    if (fi) {
      fi.onchange = (e) => { for (const f of e.target.files) files.push({ name: f.name, size: f.size }); e.target.value = ''; drawFiles(); };
      $('#vr-list').onclick = (e) => { const b = e.target.closest('[data-rmf]'); if (b) { files.splice(+b.dataset.rmf, 1); drawFiles(); } };
      $('#vr-submit').onclick = () => {
        if (!files.length) { IC.toast('Please upload at least one document.', 'error'); return; }
        if (!$('#vr-decl').checked) { IC.toast('Please confirm the declaration.', 'error'); return; }
        me.verification = { status: 'pending', docs: files, message: $('#vr-msg').value.trim(), note: '', requestedAt: new Date().toISOString() };
        IC.save(); IC.toast('Verification request submitted'); show('verification');
      };
    }
    const vc = $('#vr-cancel'); if (vc) vc.onclick = () => { me.verification = { status: 'none', docs: [], note: '', requestedAt: null }; IC.save(); IC.toast('Request cancelled'); show('verification'); };
  }

  /* ---------------- Settings ---------------- */
  function settings() {
    const prefs = me.prefs || (me.prefs = { emailApps: true, emailMsgs: true, newsletter: false });
    content.innerHTML = head('Settings', 'Manage your password, notifications and account.') + `
      <div class="grid grid-2" style="align-items:start">
        <form class="card" id="pw-form"><h4 class="mb-2">${icon('lock')} Change password</h4>
          <div class="field"><label>Current password</label><input type="password" id="pw-cur" autocomplete="current-password"></div>
          <div class="field"><label>New password</label><input type="password" id="pw-new" autocomplete="new-password"><span class="hint">At least 6 characters.</span></div>
          <div class="field"><label>Confirm new password</label><input type="password" id="pw-new2" autocomplete="new-password"></div>
          <button class="btn btn-primary" type="submit">Update password</button></form>
        <div class="card"><h4 class="mb-2">${icon('mail')} Email notifications</h4>
          <label class="check"><input type="checkbox" data-pref="emailApps" ${prefs.emailApps ? 'checked' : ''}> ${me.role === 'institution' ? 'New applications received' : 'Application status updates'}</label>
          <label class="check"><input type="checkbox" data-pref="emailMsgs" ${prefs.emailMsgs ? 'checked' : ''}> New messages</label>
          <label class="check"><input type="checkbox" data-pref="newsletter" ${prefs.newsletter ? 'checked' : ''}> Imam Connect news &amp; ${me.role === 'institution' ? 'recruitment tips' : 'new opportunity alerts'}</label>
          <hr style="border:0;border-top:1px dashed var(--line);margin:1.5rem 0">
          <h4 class="mb-1" style="color:var(--danger)">${icon('alert')} Danger zone</h4><p class="small muted">Deleting your account removes your profile, ${me.role === 'institution' ? 'vacancies' : 'applications'} and messages permanently.</p>
          <button class="btn btn-danger btn-sm" id="del-acc">${icon('trash')}Delete my account</button></div></div>`;
    $('#pw-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('#pw-cur').value !== me.password) { IC.toast('Current password is incorrect.', 'error'); return; }
      if ($('#pw-new').value.length < 6) { IC.toast('New password must be at least 6 characters.', 'error'); return; }
      if ($('#pw-new').value !== $('#pw-new2').value) { IC.toast('New passwords do not match.', 'error'); return; }
      me.password = $('#pw-new').value; IC.save(); e.target.reset(); IC.toast('Password updated');
    });
    $$('[data-pref]').forEach((c) => (c.onchange = () => { prefs[c.dataset.pref] = c.checked; IC.save(); IC.toast('Preferences saved'); }));
    $('#del-acc').onclick = async () => {
      if (!(await IC.confirmBox('Delete your account?', 'This cannot be undone. All your data will be permanently removed.', 'Delete account', true))) return;
      const d = db(); const vids = d.vacancies.filter((v) => v.instId === me.id).map((v) => v.id);
      d.users = d.users.filter((u) => u.id !== me.id); d.vacancies = d.vacancies.filter((v) => v.instId !== me.id);
      d.applications = d.applications.filter((a) => a.userId !== me.id && !vids.includes(a.vacId)); d.messages = d.messages.filter((m) => m.from !== me.id && m.to !== me.id);
      IC.save(); IC.logout();
    };
  }

  document.addEventListener('DOMContentLoaded', () => { if (document.body.dataset.page === 'dashboard') init(); });
})();
