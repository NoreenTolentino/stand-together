let statusFilter = 'All';

const badge = (status) => `<span class="badge s${STATUSES.indexOf(status)}">${esc(status)}</span>`;
const button = (action, label, id) =>
  `<button class="btn small" data-act="${action}" data-id="${id}">${label}</button>`;
const empty = (text) => `<p class="empty">${text}</p>`;

function countBy(list, getKey) {
  const counts = {};
  list.forEach((item) => {
    counts[getKey(item)] = (counts[getKey(item)] || 0) + 1;
  });
  return counts;
}

function renderDashboard() {
  const upcoming = db.events.filter((event) => event.date >= today());
  const counts = countBy(db.cases, (item) => item.category);
  const most = Math.max(1, ...Object.values(counts));

  $('kTotal').textContent = db.cases.length;
  $('kOpen').textContent = db.cases.filter((item) => item.status !== 'Closed').length;
  $('kClosed').textContent = db.cases.filter((item) => item.status === 'Closed').length;
  $('kEvents').textContent = upcoming.length;

  $('categoryBars').innerHTML = CATEGORIES.map((category) => {
    const count = counts[category] || 0;
    return `<div class="bar-row"><span>${category}</span><i style="width:${(count / most) * 100}%"></i><b>${count}</b></div>`;
  }).join('');

  const latest = [...db.cases].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  $('latest').innerHTML =
    latest
      .map(
        (item) => `<li><span>${item.ref}, ${esc(item.category)}</span>${badge(item.status)}</li>`,
      )
      .join('') || '<li>No reports yet.</li>';
}

function renderCases() {
  const statuses = ['All', ...STATUSES];
  $('statusFilter').innerHTML = statuses
    .map(
      (status) =>
        `<button class="chip ${status === statusFilter ? 'on' : ''}" data-act="filter" data-id="${status}">${status}</button>`,
    )
    .join('');

  const rows = db.cases
    .filter((item) => statusFilter === 'All' || item.status === statusFilter)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (item) => `<tr>
        <td data-label="Ref"><b>${item.ref}</b></td>
        <td data-label="Date">${item.date}</td>
        <td data-label="Type">${esc(item.category)}</td>
        <td data-label="Status">${badge(item.status)}</td>
        <td data-label="Reporter">${esc(item.reporter)}</td>
        <td>${button('openCase', 'Open', item.id)}</td>
      </tr>`,
    );

  $('casesTable').innerHTML = rows.length
    ? `<div class="table-card"><table><thead><tr><th>Ref</th><th>Date</th><th>Type</th><th>Status</th><th>Reporter</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`
    : empty('No cases in this view.');
}

function renderResources() {
  $('resourceCards').innerHTML =
    db.resources
      .map(
        (item) => `<article class="card">
          <span class="tag">${esc(item.type)}</span>
          <h2>${esc(item.name)}</h2>
          <p>${esc(item.about)}</p>
          <p><b>${esc(item.contact)}</b></p>
          ${button('edit', 'Edit', 'resources:' + item.id)}${button('remove', 'Delete', 'resources:' + item.id)}
        </article>`,
      )
      .join('') || empty('No resources yet.');
}

function renderEvents() {
  $('eventList').innerHTML =
    [...db.events]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(
        (item) => `<article class="card event">
          <div class="date"><b>${item.date.slice(8)}</b>${new Date(item.date).toLocaleString('en', { month: 'short' })}</div>
          <div><h2>${esc(item.title)}</h2><p>${esc(item.place)}. ${esc(item.about)}</p>
          ${button('edit', 'Edit', 'events:' + item.id)}${button('remove', 'Delete', 'events:' + item.id)}</div>
        </article>`,
      )
      .join('') || empty('No events yet.');
}

function showPage() {
  const requested = location.hash.slice(1);
  const page = document.querySelector(`[data-page="${requested}"]`) ? requested : 'dashboard';
  document.querySelectorAll('.page').forEach((section) => {
    section.hidden = section.dataset.page !== page;
  });
  document.querySelectorAll('#nav a').forEach((link) => {
    link.classList.toggle('on', link.hash === '#' + page);
  });
}

function render() {
  renderDashboard();
  renderCases();
  renderResources();
  renderEvents();
  showPage();
}