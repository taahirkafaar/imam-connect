/* =========================================================
   Imam Connect — Administration dashboard
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, icon } = IC;
  const db = () => IC.db;
  let me, content, currentTab;
  const TABS = [['overview', 'Overview', 'dashboard'], ['verification', 'Verification requests', 'shield'], ['users', 'Users', 'users'], ['listings', 'Listings', 'briefcase'], ['reports', 'Reports', 'flag'], ['enquiries', 'Enquiries', 'mail'], ['settings', 'Platform settings', 'settings']];

  const pendingVer = () => db().users.filter((u) => u.role !== 'admin' && !u.verified && u.verification && u.verification.status === 'pending');
  const openReports = () => db().reports.filter((r) => r.status === 'open');
  const newEnq = () => db().enquiries.filter((e) => e.status === 'new');

  function init() {
    me = IC.requireAuth(['admin']); if (!me) return;
    content = $('#dash-content');
    const t = IC.param('tab');
    show(TABS.some((x) => x[0] === t) ? t : 'overview', true);
  }
  function renderSide() {
    const badge = { verification: pendingVer().length, reports: openReports().length, enquiries: newEnq().length };
    $('#dash-side').innerHTML = `<div class="dash-user">${IC.avatar(me, 48)}<div><strong>${esc(me.name)}</strong><span class="xs muted">Administrator</span></div></div>
      <nav class="dash-nav">${TABS.map(([k, l, ic]) => `<button data-tab="${k}" class="${k === currentTab ? 'active' : ''}">${icon(ic)}${l}${badge[k] ? `<span class="notif-dot">${badge[k]}</span>` : ''}</button>`).join('')}</nav>`;
    $$('#dash-side [data-tab]').forEach((b) => (b.onclick = () => show(b.dataset.tab)));
  }
  function show(tab, keep) {
    currentTab = tab;
    if (!keep) history.replaceState(null, '', 'admin.html?tab=' + tab);
    renderSide();
    const fresh = content.cloneNode(false); content.replaceWith(fresh); content = fresh;
    ({ overview, verification, users, listings, reports, enquiries, settings })[tab]();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const head = (t, s, a) => `<div class="dash-head"><div><h2>${t}</h2>${s ? `<p class="muted">${s}</p>` : ''}</div>${a ? `<div class="flex flex-wrap">${a}</div>` : ''}</div>`;
  const profileLink = (u) => (u.role === 'institution' ? 'institution' : 'candidate') + '.html?id=' + u.id;
  const notify = (uid, body) => IC.sendMessage(me.id, uid, body, true);

  /* ---------- Overview ---------- */
  function overview() {
    const d = db(); const nonAdmin = d.users.filter((u) => u.role !== 'admin');
    const inst = nonAdmin.filter((u) => u.role === 'institution'); const ind = nonAdmin.filter((u) => u.role === 'individual');
    const recent = nonAdmin.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
    const byCat = IC.CATEGORIES.map((c) => ({ c: c.name, n: d.vacancies.filter((v) => v.category === c.name && IC.isOpen(v)).length })).filter((x) => x.n);
    const max = Math.max(1, ...byCat.map((x) => x.n));
    content.innerHTML = head('Platform overview', 'Monitor activity and keep Imam Connect safe and trusted.') + `
      <div class="kpis">
        <div class="kpi"><div class="k">Institutions</div><div class="v">${inst.length}</div><span class="xs muted">${inst.filter((u) => u.verified).length} verified</span></div>
        <div class="kpi"><div class="k">Individuals</div><div class="v">${ind.length}</div><span class="xs muted">${ind.filter((u) => u.verified).length} verified</span></div>
        <div class="kpi"><div class="k">Open vacancies</div><div class="v">${d.vacancies.filter(IC.isOpen).length}</div><span class="xs muted">${d.vacancies.length} total</span></div>
        <div class="kpi"><div class="k">Applications</div><div class="v">${d.applications.length}</div><span class="xs muted">${d.messages.length} messages sent</span></div></div>
      <div class="grid grid-3 mb-3">
        <a href="#" data-go="verification" class="card card-hover" style="color:inherit"><div class="flex between"><h4>Pending verifications</h4><span class="notif-dot" style="font-size:.9rem;padding:.2rem .6rem">${pendingVer().length}</span></div><p class="small muted mt-1">Review documents and approve trusted accounts.</p></a>
        <a href="#" data-go="reports" class="card card-hover" style="color:inherit"><div class="flex between"><h4>Open reports</h4><span class="notif-dot" style="font-size:.9rem;padding:.2rem .6rem">${openReports().length}</span></div><p class="small muted mt-1">Investigate reported listings and accounts.</p></a>
        <a href="#" data-go="enquiries" class="card card-hover" style="color:inherit"><div class="flex between"><h4>New enquiries</h4><span class="notif-dot" style="font-size:.9rem;padding:.2rem .6rem">${newEnq().length}</span></div><p class="small muted mt-1">Messages from the contact form.</p></a></div>
      <div class="grid" style="grid-template-columns:1.3fr 1fr;align-items:start">
        <div class="card"><div class="card-title"><h4>Recent registrations</h4><a href="#" data-go="users" class="small">All users</a></div>
          <div class="table-wrap" style="border:0"><table><tbody>${recent.map((u) => `<tr><td><div class="cell-user">${IC.avatar(u, 36)}<div><strong><a href="${profileLink(u)}">${esc(u.name)}</a></strong><span class="xs muted">${u.role} · ${esc(u.city || '')}</span></div></div></td><td>${IC.pill(u.verified ? 'verified' : (u.verification && u.verification.status === 'pending') ? 'pending' : 'unverified')}</td><td class="xs muted">${IC.timeAgo(u.createdAt)}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card"><h4 class="mb-2">Open vacancies by category</h4>${byCat.map((x) => `<div class="mb-1"><div class="flex between small"><span>${esc(x.c)}</span><strong>${x.n}</strong></div><div class="progress"><div style="width:${(x.n / max) * 100}%"></div></div></div>`).join('') || '<p class="muted small">No open vacancies.</p>'}</div></div>`;
    $$('[data-go]', content).forEach((a) => (a.onclick = (e) => { e.preventDefault(); show(a.dataset.go); }));
  }

  /* ---------- Verification ---------- */
  function verification() {
    const list = pendingVer().sort((a, b) => (a.verification.requestedAt || '').localeCompare(b.verification.requestedAt || ''));
    content.innerHTML = head('Verification requests', 'Review submitted documents before granting the verified badge.') +
      (list.length ? list.map((u) => `<div class="card mb-2"><div class="flex between flex-wrap" style="align-items:flex-start">
          <div class="cell-user">${IC.avatar(u, 56)}<div><strong style="font-size:1.05rem"><a href="${profileLink(u)}" target="_blank">${esc(u.name)}</a></strong><span class="small muted">${u.role === 'institution' ? esc(u.type) : esc(u.headline || 'Individual')} · ${esc(u.city || '')}, ${esc(u.province || '')}</span><span class="xs muted">${esc(u.email)} · requested ${IC.timeAgo(u.verification.requestedAt)}</span></div></div>
          <div class="flex"><button class="btn btn-danger btn-sm" data-reject="${u.id}">${icon('x')}Reject</button><button class="btn btn-primary btn-sm" data-approve="${u.id}">${icon('check')}Approve</button></div></div>
          <ul class="doc-list">${u.verification.docs.map((d) => `<li>${icon('file')}<span class="grow">${esc(d.name)}</span><span class="xs muted">${IC.fileSize(d.size)}</span></li>`).join('') || '<li class="muted">No documents</li>'}</ul>
          ${u.verification.message ? `<p class="small mt-1"><strong>Applicant note:</strong> ${esc(u.verification.message)}</p>` : ''}</div>`).join('')
        : IC.emptyState('shield', 'All caught up', 'There are no pending verification requests.'));
    content.onclick = (e) => {
      const a = e.target.closest('[data-approve]'), r = e.target.closest('[data-reject]');
      if (a) { const u = IC.getUser(a.dataset.approve); u.verified = true; u.verification.status = 'approved'; IC.save(); notify(u.id, 'Alhamdulillah — your account has been verified by Imam Connect. A verified badge now appears on your profile.'); IC.toast(u.name + ' verified'); show('verification'); }
      if (r) {
        const u = IC.getUser(r.dataset.reject);
        const m = IC.modal({ title: 'Reject verification', body: `<p class="small mb-2">Provide a reason so <strong>${esc(u.name)}</strong> can resubmit.</p><div class="field"><label>Reason</label><textarea id="rj-note">Documents provided were unclear or incomplete. Please upload certified copies.</textarea></div>`, foot: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-danger" id="rj-go">Reject request</button>' });
        $('#rj-go', m.el).onclick = () => { const note = $('#rj-note', m.el).value.trim(); u.verification.status = 'rejected'; u.verification.note = note; IC.save(); notify(u.id, 'Your verification request was not approved. Reason: ' + note + ' You may resubmit from your dashboard.'); m.close(); IC.toast('Request rejected'); show('verification'); };
      }
    };
  }

  /* ---------- Users ---------- */
  function users() {
    content.innerHTML = head('User management', 'Search, verify, suspend or remove accounts.') + `
      <div class="toolbar"><input type="search" id="u-q" placeholder="Search name or email…" class="grow"><select id="u-role"><option value="">All roles</option><option value="institution">Institutions</option><option value="individual">Individuals</option></select><select id="u-status"><option value="">Any status</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="verified">Verified</option><option value="unverified">Unverified</option></select></div>
      <div class="table-wrap"><table><thead><tr><th>User</th><th>Role</th><th>Location</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead><tbody id="u-body"></tbody></table></div>`;
    const draw = () => {
      const q = $('#u-q').value.toLowerCase(), r = $('#u-role').value, s = $('#u-status').value;
      const list = db().users.filter((u) => u.role !== 'admin' && (!r || u.role === r) && (!q || (u.name + u.email).toLowerCase().includes(q)) && (!s || (s === 'verified' ? u.verified : s === 'unverified' ? !u.verified : u.status === s)));
      $('#u-body').innerHTML = list.map((u) => `<tr><td><div class="cell-user">${IC.avatar(u, 38)}<div><strong><a href="${profileLink(u)}">${esc(u.name)}</a></strong><span class="xs muted">${esc(u.email)}</span></div></div></td>
        <td><span class="tag ${u.role === 'institution' ? 'tag-gold' : ''}">${u.role}</span></td><td class="small">${esc(u.city || '—')}</td><td class="small">${IC.fmtDate(u.createdAt)}</td>
        <td>${IC.pill(u.status)} ${u.verified ? IC.pill('verified') : ''}</td>
        <td><div class="flex"><button class="btn btn-light btn-sm" data-ver="${u.id}">${u.verified ? 'Unverify' : 'Verify'}</button><button class="btn btn-light btn-sm" data-sus="${u.id}">${u.status === 'suspended' ? 'Reactivate' : 'Suspend'}</button><button class="icon-btn" data-del="${u.id}" title="Delete">${icon('trash')}</button></div></td></tr>`).join('') || '<tr><td colspan="6" class="center muted">No users match.</td></tr>';
    };
    draw(); $('#u-q').oninput = draw; $('#u-role').onchange = draw; $('#u-status').onchange = draw;
    content.onclick = async (e) => {
      const v = e.target.closest('[data-ver]'), s = e.target.closest('[data-sus]'), d = e.target.closest('[data-del]');
      if (v) { const u = IC.getUser(v.dataset.ver); u.verified = !u.verified; u.verification = Object.assign(u.verification || {}, { status: u.verified ? 'approved' : 'none' }); IC.save(); if (u.verified) notify(u.id, 'Your account has been verified by Imam Connect.'); IC.toast(u.name + (u.verified ? ' verified' : ' unverified')); draw(); renderSide(); }
      if (s) {
        const u = IC.getUser(s.dataset.sus);
        if (u.status === 'active' && !(await IC.confirmBox('Suspend account?', `${esc(u.name)} will be unable to sign in and their listings will be hidden.`, 'Suspend', true))) return;
        u.status = u.status === 'active' ? 'suspended' : 'active'; IC.save(); IC.toast(u.name + (u.status === 'active' ? ' reactivated' : ' suspended')); draw();
      }
      if (d) {
        const u = IC.getUser(d.dataset.del);
        if (!(await IC.confirmBox('Delete account?', `Permanently delete <strong>${esc(u.name)}</strong> and all associated data?`, 'Delete', true))) return;
        const D = db(); const vids = D.vacancies.filter((x) => x.instId === u.id).map((x) => x.id);
        D.users = D.users.filter((x) => x.id !== u.id); D.vacancies = D.vacancies.filter((x) => x.instId !== u.id);
        D.applications = D.applications.filter((a) => a.userId !== u.id && !vids.includes(a.vacId)); D.messages = D.messages.filter((m) => m.from !== u.id && m.to !== u.id);
        IC.save(); IC.toast('Account deleted'); draw(); renderSide();
      }
    };
  }

  /* ---------- Listings ---------- */
  function listings() {
    content.innerHTML = head('Listings', 'Monitor and moderate all advertised opportunities.') + `
      <div class="toolbar"><input type="search" id="l-q" placeholder="Search title or institution…" class="grow"><select id="l-status"><option value="">All statuses</option><option value="open">Open</option><option value="closed">Closed</option><option value="removed">Removed</option></select><label class="check" style="margin:0"><input type="checkbox" id="l-flag"> Flagged only</label></div>
      <div class="table-wrap"><table><thead><tr><th>Listing</th><th>Institution</th><th>Apps</th><th>Posted</th><th>Status</th><th>Actions</th></tr></thead><tbody id="l-body"></tbody></table></div>`;
    const st = (v) => (v.status === 'removed' ? 'removed' : IC.isOpen(v) ? 'open' : 'closed');
    const draw = () => {
      const q = $('#l-q').value.toLowerCase(), s = $('#l-status').value, f = $('#l-flag').checked;
      const list = db().vacancies.filter((v) => { const i = IC.instOf(v); return (!q || (v.title + (i ? i.name : '')).toLowerCase().includes(q)) && (!s || st(v) === s) && (!f || v.flagged); }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      $('#l-body').innerHTML = list.map((v) => { const i = IC.instOf(v) || { name: '(deleted)' };
        return `<tr><td><a href="opportunity.html?id=${v.id}"><strong>${esc(v.title)}</strong></a><div class="xs muted">${esc(v.category)} · ${esc(v.city)}</div></td><td class="small">${esc(i.name)} ${IC.verifiedBadge(i)}</td><td class="small">${IC.appsForVac(v.id).length}</td><td class="small">${IC.fmtDate(v.createdAt)}</td>
        <td>${IC.pill(st(v))} ${v.flagged ? IC.pill('flagged') : ''}</td>
        <td><div class="flex">${v.flagged ? `<button class="btn btn-light btn-sm" data-unflag="${v.id}">Clear flag</button>` : ''}${v.status === 'removed' ? `<button class="btn btn-light btn-sm" data-restore="${v.id}">Restore</button>` : `<button class="btn btn-danger btn-sm" data-remove="${v.id}">Remove</button>`}</div></td></tr>`; }).join('') || '<tr><td colspan="6" class="center muted">No listings match.</td></tr>';
    };
    draw(); $('#l-q').oninput = draw; $('#l-status').onchange = draw; $('#l-flag').onchange = draw;
    content.onclick = async (e) => {
      const u = e.target.closest('[data-unflag]'), r = e.target.closest('[data-remove]'), rs = e.target.closest('[data-restore]');
      if (u) { IC.getVac(u.dataset.unflag).flagged = false; IC.save(); IC.toast('Flag cleared'); draw(); }
      if (r) { const v = IC.getVac(r.dataset.remove); if (!(await IC.confirmBox('Remove listing?', `“${esc(v.title)}” will be hidden from the public.`, 'Remove', true))) return; v.status = 'removed'; IC.save(); notify(v.instId, `Your listing “${v.title}” has been removed by a moderator for review. Please contact us for details.`); IC.toast('Listing removed'); draw(); }
      if (rs) { const v = IC.getVac(rs.dataset.restore); v.status = 'open'; v.flagged = false; IC.save(); IC.toast('Listing restored'); draw(); }
    };
  }

  /* ---------- Reports ---------- */
  function reports() {
    content.innerHTML = head('Reports', 'Address content and accounts reported by the community.') + `<div class="toolbar"><select id="r-st"><option value="open">Open</option><option value="">All</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option></select></div><div id="r-list"></div>`;
    const draw = () => {
      const s = $('#r-st').value;
      const list = db().reports.filter((r) => !s || r.status === s).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      $('#r-list').innerHTML = list.map((r) => {
        const t = r.targetType === 'vacancy' ? IC.getVac(r.targetId) : IC.getUser(r.targetId); const by = IC.getUser(r.by);
        const tLink = !t ? '<em class="muted">(deleted)</em>' : r.targetType === 'vacancy' ? `<a href="opportunity.html?id=${t.id}">${esc(t.title)}</a>` : `<a href="${profileLink(t)}">${esc(t.name)}</a>`;
        return `<div class="card mb-2"><div class="flex between flex-wrap"><div><span class="tag tag-muted">${r.targetType === 'vacancy' ? 'Listing' : 'Account'}</span> <strong>${tLink}</strong></div><div class="flex">${IC.pill(r.status === 'open' ? 'new' : r.status, r.status)}<span class="xs muted">${IC.timeAgo(r.createdAt)}</span></div></div>
          <p class="mt-1"><strong>${esc(r.reason)}</strong></p>${r.details ? `<p class="small muted">${esc(r.details)}</p>` : ''}<p class="xs muted">Reported by ${by ? esc(by.name) : 'a former user'}</p>
          ${r.status === 'open' && t ? `<div class="flex flex-wrap mt-2">${r.targetType === 'vacancy' ? (t.status !== 'removed' ? `<button class="btn btn-danger btn-sm" data-act="remove" data-r="${r.id}">Remove listing</button>` : '') : (t.status === 'active' ? `<button class="btn btn-danger btn-sm" data-act="suspend" data-r="${r.id}">Suspend account</button>` : '')}<button class="btn btn-primary btn-sm" data-act="resolve" data-r="${r.id}">Mark resolved</button><button class="btn btn-light btn-sm" data-act="dismiss" data-r="${r.id}">Dismiss</button></div>` : r.status === 'open' ? `<div class="flex mt-2"><button class="btn btn-light btn-sm" data-act="dismiss" data-r="${r.id}">Dismiss</button></div>` : ''}</div>`;
      }).join('') || IC.emptyState('flag', 'No reports', 'Nothing to review here.');
    };
    draw(); $('#r-st').onchange = draw;
    content.onclick = (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const r = db().reports.find((x) => x.id === b.dataset.r); const act = b.dataset.act;
      if (act === 'remove') { const v = IC.getVac(r.targetId); v.status = 'removed'; r.status = 'resolved'; notify(v.instId, `Your listing “${v.title}” was removed following a community report. Please contact us for details.`); IC.toast('Listing removed & report resolved'); }
      if (act === 'suspend') { const u = IC.getUser(r.targetId); u.status = 'suspended'; r.status = 'resolved'; IC.toast(u.name + ' suspended & report resolved'); }
      if (act === 'resolve') { r.status = 'resolved'; if (r.targetType === 'vacancy') { const v = IC.getVac(r.targetId); if (v) v.flagged = false; } IC.toast('Report resolved'); }
      if (act === 'dismiss') { r.status = 'dismissed'; if (r.targetType === 'vacancy') { const v = IC.getVac(r.targetId); if (v) v.flagged = false; } IC.toast('Report dismissed'); }
      IC.save(); draw(); renderSide();
    };
  }

  /* ---------- Enquiries ---------- */
  function enquiries() {
    const list = db().enquiries.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    content.innerHTML = head('Contact enquiries', 'Messages submitted through the contact page.') + (list.length ? list.map((q) => `<div class="card mb-2"><div class="flex between flex-wrap"><div><strong>${esc(q.subject)}</strong><div class="xs muted">${esc(q.name)} · <a href="mailto:${esc(q.email)}">${esc(q.email)}</a> · ${IC.timeAgo(q.createdAt)}</div></div>${IC.pill(q.status === 'new' ? 'new' : 'resolved', q.status)}</div>
      <p class="small mt-1" style="white-space:pre-wrap">${esc(q.message)}</p>
      <div class="flex mt-1"><a class="btn btn-light btn-sm" href="mailto:${esc(q.email)}?subject=${encodeURIComponent('Re: ' + q.subject)}">${icon('mail')}Reply by email</a>${q.status === 'new' ? `<button class="btn btn-primary btn-sm" data-done="${q.id}">Mark handled</button>` : ''}<button class="icon-btn" data-delq="${q.id}" title="Delete">${icon('trash')}</button></div></div>`).join('') : IC.emptyState('mail', 'No enquiries', 'Contact form messages will appear here.'));
    content.onclick = (e) => {
      const d = e.target.closest('[data-done]'), x = e.target.closest('[data-delq]');
      if (d) { db().enquiries.find((q) => q.id === d.dataset.done).status = 'handled'; IC.save(); IC.toast('Marked as handled'); show('enquiries'); }
      if (x) { db().enquiries = db().enquiries.filter((q) => q.id !== x.dataset.delq); IC.save(); IC.toast('Enquiry deleted'); show('enquiries'); }
    };
  }

  /* ---------- Settings ---------- */
  function settings() {
    content.innerHTML = head('Platform settings', 'Administrative tools for this demo platform.') + `
      <div class="grid grid-2" style="align-items:start">
        <form class="card" id="apw"><h4 class="mb-2">${icon('lock')} Change admin password</h4>
          <div class="field"><label>Current password</label><input type="password" id="apw-cur"></div>
          <div class="field"><label>New password</label><input type="password" id="apw-new"></div>
          <button class="btn btn-primary">Update password</button></form>
        <div class="card"><h4 class="mb-2">${icon('download')} Data</h4><p class="small muted">Export the full platform database as JSON (useful for migrating to a real backend).</p><button class="btn btn-light" id="exp">${icon('download')}Export data</button>
          <hr style="border:0;border-top:1px dashed var(--line);margin:1.5rem 0">
          <h4 class="mb-1" style="color:var(--danger)">Reset demo</h4><p class="small muted">Restore the original sample data. All changes will be lost.</p><button class="btn btn-danger btn-sm" id="rst">Reset demo data</button></div></div>`;
    $('#apw').onsubmit = (e) => { e.preventDefault(); if ($('#apw-cur').value !== me.password) return IC.toast('Current password is incorrect.', 'error'); if ($('#apw-new').value.length < 6) return IC.toast('At least 6 characters.', 'error'); me.password = $('#apw-new').value; IC.save(); e.target.reset(); IC.toast('Password updated'); };
    $('#exp').onclick = () => { const b = new Blob([JSON.stringify(db(), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'imam-connect-data.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); IC.toast('Export downloaded'); };
    $('#rst').onclick = async () => { if (await IC.confirmBox('Reset demo data?', 'All data will be restored to the original sample and you will be signed out.', 'Reset', true)) { IC.resetDemo(); location.href = 'index.html'; } };
  }

  document.addEventListener('DOMContentLoaded', () => { if (document.body.dataset.page === 'admin') init(); });
})();
