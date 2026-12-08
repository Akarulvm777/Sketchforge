/* Inkvessa website › Gallery (3.17): the community's art (shared_items kind art / timelapse, not reshares) as a picture
   wall. Order: most liked (👍 from reactions), this week (7 days, by likes) or newest. Tap = big view with title,
   author (profile link), likes and a link to the post on Shared. Read-only: sharing / liking happen on Shared. */
(function () {
  const S = window.SFSocial, { SB, $, esc } = S;
  if (!SB || !SB.ready) { $('#gNotSetUp').hidden = false; return; }
  $('#gMain').hidden = false;
  let sort = location.hash === '#challenge' ? 'challenge' : 'liked', rows = [], likes = new Map();
  const ch = SB.challenge();
  $('#gChalTheme').textContent = ch.theme; $('#gChalDates').textContent = '· ' + ch.from + ' → ' + ch.to;
  document.querySelectorAll('.gsort [data-s]').forEach(x => x.classList.toggle('on', x.dataset.s === sort));
  async function load() {
    const G = $('#gGrid'); G.innerHTML = '<p class="muted small">Loading…</p>';
    try {
      rows = (await SB.restPublic('shared_items?kind=in.(art,timelapse)&select=*&order=created_at.desc&limit=300')).filter(r => (r.kind === 'art' || r.kind === 'timelapse') && !r.reshare_of && r.file_path);
      const ids = rows.map(r => r.id).filter(Boolean);
      likes = new Map(ids.map(id => [id, 0]));
      if (ids.length) try { for (const x of await SB.restPublic(`reactions?item_id=in.(${ids.join(',')})&select=item_id,value`)) if (x.value > 0) likes.set(x.item_id, (likes.get(x.item_id) || 0) + 1); } catch (e) { /* reactions not set up */ }
      await S.loadProfiles(rows.map(r => r.user_id));
      render();
    } catch (e) { G.innerHTML = `<p class="muted">Could not load: ${esc(e.message)}</p>`; }
  }
  function render() {
    const G = $('#gGrid'), weekAgo = Date.now() - 7 * 864e5;
    let list = rows.slice();
    if (sort === 'week') list = list.filter(r => new Date(r.created_at).getTime() >= weekAgo);
    if (sort === 'challenge') list = list.filter(r => (r.description || '').includes(ch.tag));
    if (sort !== 'new') list.sort((a, b) => (likes.get(b.id) || 0) - (likes.get(a.id) || 0) || new Date(b.created_at) - new Date(a.created_at));
    if (!list.length) { G.innerHTML = `<p class="muted">${sort === 'challenge' ? 'No entries yet this week — be the first!' : sort === 'week' ? 'Nothing new this week yet.' : 'No art shared yet — be the first!'} <a href="shared.html#art">Share yours</a></p>`; return; }
    G.innerHTML = list.map((r, i) => { const url = SB.publicUrl('shared', r.file_path);
      return `<figure class="gitem" data-i="${rows.indexOf(r)}">${r.kind === 'timelapse' ? `<video muted loop playsinline preload="metadata" src="${esc(url)}"></video><span class="gbadge">▶ Time-lapse</span>` : `<img loading="lazy" src="${esc(url)}" alt="${esc(r.name)}">`}
        <figcaption><b>${esc(r.name || 'Untitled')}</b><span>${esc(S.nameOf(r.user_id, r.author))} · ❤ ${likes.get(r.id) || 0}</span></figcaption></figure>`; }).join('');
    G.querySelectorAll('.gitem').forEach(f => {
      f.onclick = () => view(rows[+f.dataset.i]);
      const v = f.querySelector('video'); if (v) { f.onmouseenter = () => v.play().catch(() => {}); f.onmouseleave = () => v.pause(); }
    });
  }
  function view(r) {
    const d = $('#gView'), url = SB.publicUrl('shared', r.file_path);
    d.querySelector('.gmedia').innerHTML = r.kind === 'timelapse' ? `<video controls autoplay src="${esc(url)}"></video>` : `<img src="${esc(url)}" alt="${esc(r.name)}">`;
    d.querySelector('.ginfo').innerHTML = `<h2>${esc(r.name || 'Untitled')}</h2>${S.byLine(r.user_id, r.author, r.created_at)}${r.description ? `<p>${esc(r.description)}</p>` : ''}${r.origin === 'other' && r.credit ? `<p class="small muted">Credit: ${esc(r.credit)}</p>` : ''}
      <p>❤ ${likes.get(r.id) || 0} · <a href="shared.html#art">Like and comment on Shared →</a></p>`;
    d.showModal();
  }
  $('#gView .gclose').onclick = () => $('#gView').close();
  $('#gView').addEventListener('click', e => { if (e.target.id === 'gView') e.target.close(); });
  document.querySelectorAll('.gsort [data-s]').forEach(b => b.onclick = () => { sort = b.dataset.s; document.querySelectorAll('.gsort [data-s]').forEach(x => x.classList.toggle('on', x === b)); render(); });
  load();
})();
