const SESSION_KEY = 'stand-together-in';

function setSession(loggedIn) {
  try {
    sessionStorage.setItem(SESSION_KEY, loggedIn ? '1' : '');
  } catch {}
  $('login').hidden = loggedIn;
  $('app').hidden = !loggedIn;
}

function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  setTimeout(() => {
    $('toast').hidden = true;
  }, 2500);
}

function optionList(values, selected) {
  return values
    .map((value) => `<option ${value === selected ? 'selected' : ''}>${esc(value)}</option>`)
    .join('');
}

function openDialog(html) {
  $('dialog').innerHTML = html;
  if (!$('dialog').open) $('dialog').showModal();
}

function fieldHtml([key, label, type = 'text'], value = '') {
  const input = Array.isArray(type)
    ? `<select name="${key}">${optionList(type, value)}</select>`
    : `<input name="${key}" type="${type}" value="${esc(value)}" required>`;
  return `<label>${label}${input}</label>`;
}

function openForm(list, id) {
  const record = db[list].find((item) => item.id === id);
  const fields = schema[list].map((field) => fieldHtml(field, record?.[field[0]])).join('');
  openDialog(`<form id="recordForm" class="stack">
    <h2>${record ? 'Edit' : 'Add'} ${list === 'events' ? 'event' : 'resource'}</h2>${fields}
    <div class="actions"><button class="btn primary">Save</button><button type="button" class="btn" data-act="close">Cancel</button></div>
  </form>`);
  $('recordForm').onsubmit = (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    if (record) Object.assign(record, data);
    else db[list].push({ id: uid(), ...data });
    $('dialog').close();
    save();
    toast('Saved');
  };
}

function confirmDelete(onConfirm) {
  openDialog(`<div class="stack"><h2>Delete this record?</h2><p>This cannot be undone.</p>
    <div class="actions"><button id="confirmYes" class="btn danger-fill">Delete</button><button class="btn" data-act="close">Cancel</button></div></div>`);
  $('confirmYes').onclick = () => {
    onConfirm();
    $('dialog').close();
    save();
    toast('Deleted');
  };
}

function openCase(id) {
  const item = db.cases.find((entry) => entry.id === id);
  openDialog(`<form id="caseForm" class="stack">
    <h2>${item.ref}, ${esc(item.category)}</h2>
    <p>${item.date} at ${esc(item.location)}<br>Reported by ${esc(item.reporter)} ${esc(item.contact)}</p>
    <p class="quote">${esc(item.description)}</p>
    <label>Status<select name="status">${optionList(STATUSES, item.status)}</select></label>
    <label>Staff notes<textarea name="notes" rows="3" maxlength="500">${esc(item.notes)}</textarea></label>
    <div class="actions">
      <button class="btn primary">Save</button>
      <button type="button" class="btn danger" data-act="removeCase" data-id="${id}">Delete</button>
      <button type="button" class="btn" data-act="close">Close</button>
    </div>
  </form>`);
  $('caseForm').onsubmit = (event) => {
    event.preventDefault();
    Object.assign(item, Object.fromEntries(new FormData(event.target)));
    $('dialog').close();
    save();
    toast('Case updated');
  };
}

function submitReport(event) {
  event.preventDefault();
  const anonymous = $('rAnonymous').checked;
  const number = Math.max(0, ...db.cases.map((item) => Number(item.ref.slice(3)))) + 1;
  const ref = 'AR-' + String(number).padStart(3, '0');
  db.cases.push({
    id: uid(),
    ref,
    date: $('rDate').value,
    category: $('rCategory').value,
    status: 'New',
    location: $('rLocation').value,
    description: $('rDescription').value,
    reporter: anonymous ? 'Anonymous' : $('rName').value || 'Anonymous',
    contact: anonymous ? '' : $('rContact').value,
    notes: '',
  });
  event.target.reset();
  $('rDate').value = today();
  $('rName').disabled = $('rContact').disabled = true;
  save();
  $('reportDone').innerHTML =
    `<h2>Thank you. Your report was received.</h2><p>Your reference number is <b>${ref}</b>.</p>`;
  $('reportDone').hidden = false;
}

const actions = {
  close: () => $('dialog').close(),
  filter: (status) => {
    statusFilter = status;
    render();
  },
  openCase,
  removeCase: (id) =>
    confirmDelete(() => {
      db.cases = db.cases.filter((item) => item.id !== id);
    }),
  add: (ref) => openForm(ref.split(':')[0]),
  edit: (ref) => openForm(...ref.split(':')),
  remove: (ref) => {
    const [list, id] = ref.split(':');
    confirmDelete(() => {
      db[list] = db[list].filter((item) => item.id !== id);
    });
  },
};

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-act]');
  if (target) actions[target.dataset.act](target.dataset.id);
});

$('loginForm').onsubmit = (event) => {
  event.preventDefault();
  const valid = $('user').value === 'admin' && $('pass').value === 'admin123';
  $('loginError').hidden = valid;
  if (valid) setSession(true);
};
$('logout').onclick = () => setSession(false);
$('reportForm').onsubmit = submitReport;
$('rAnonymous').onchange = (event) => {
  $('rName').disabled = $('rContact').disabled = event.target.checked;
};
window.onhashchange = () => {
  $('reportDone').hidden = true;
  showPage();
};

$('rCategory').innerHTML = optionList(CATEGORIES);
$('rDate').value = today();
render();
setSession(sessionStorage.getItem(SESSION_KEY) === '1');