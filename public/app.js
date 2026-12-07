const $ = id => document.getElementById(id);
const LABELS = { planned: 'Заплановано', active: 'У роботі', done: 'Готово' };
let token = '', items = [], editId = null;

function message(text, isError = false) {
  $('message').textContent = text;
  $('message').className = isError ? 'error' : '';
}

function resetProjectForm() {
  editId = null;
  $('project').reset();
  $('save').textContent = 'Зберегти';
}

function logout() {
  token = ''; items = [];
  resetProjectForm();
  $('items').replaceChildren();
  $('cabinet').hidden = true; $('login').hidden = false;
}

async function api(path, method = 'GET', body) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const r = await fetch('/api' + path, { method, headers,
    body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401 && token) logout();
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw new Error(e.error || `HTTP ${r.status}`);
  }
  return r.status === 204 ? null : r.json();
}

const values = form => Object.fromEntries(new FormData(form));

async function refresh() { items = await api('/projects'); render(); }

const safe = fn => async e => {
  e.preventDefault();
  try { await fn(e); } catch (err) { message(err.message, true); }
};

$('register').onclick = safe(async () => {
  if (!$('login').reportValidity()) return;
  await api('/auth/register', 'POST', values($('login')));
  message('Реєстрація успішна. Тепер увійдіть.');
});

$('login').onsubmit = safe(async () => {
  const r = await api('/auth/login', 'POST', values($('login')));
  token = r.token; $('login').reset(); $('login').hidden = true;
  $('cabinet').hidden = false; message('Вхід успішний'); await refresh();
});

$('logout').onclick = () => { logout(); message('Ви вийшли'); };
$('cancel').onclick = () => { resetProjectForm(); message(''); };

$('project').onsubmit = safe(async () => {
  const wasEdit = editId !== null;
  await api(wasEdit ? `/projects/${editId}` : '/projects',
    wasEdit ? 'PATCH' : 'POST', values($('project')));
  resetProjectForm();
  await refresh();
  message(wasEdit ? 'Зміни збережено' : 'Проєкт додано');
});

function updateStats() {
  const count = s => items.filter(x => x.status === s).length;
  $('stats').textContent = `Усього: ${items.length}. ` +
    `Заплановано: ${count('planned')}. У роботі: ${count('active')}. ` +
    `Готово: ${count('done')}.`;
}

function render() {
  updateStats();
  const q = $('search').value.trim().toLowerCase();
  const status = $('filter').value;
  const shown = items.filter(x => x.title.toLowerCase().includes(q) &&
    (!status || x.status === status));
  $('items').replaceChildren();
  if (!shown.length) {
    const li = document.createElement('li');
    li.textContent = 'Проєктів не знайдено';
    $('items').append(li);
    return;
  }
  for (const item of shown) {
    const li = document.createElement('li');
    const info = document.createElement('div');
    const title = document.createElement('span');
    title.className = 'title'; title.textContent = item.title;
    const badge = document.createElement('span');
    badge.className = 'badge ' + item.status; badge.textContent = LABELS[item.status];
    const meta = document.createElement('span');
    meta.className = 'meta'; meta.textContent = item.created_at.slice(0, 10);
    info.append(badge, title, document.createTextNode(' '), meta);

    const actions = document.createElement('div');
    const edit = document.createElement('button');
    edit.textContent = 'Редагувати'; edit.className = 'secondary';
    edit.setAttribute('aria-label', 'Редагувати ' + item.title);
    edit.onclick = () => {
      editId = item.id;
      $('project').elements.title.value = item.title;
      $('project').elements.status.value = item.status;
      $('save').textContent = 'Зберегти зміни';
      $('project').elements.title.focus();
    };
    const del = document.createElement('button');
    del.textContent = 'Видалити'; del.className = 'danger';
    del.setAttribute('aria-label', 'Видалити ' + item.title);
    del.onclick = safe(async () => {
      if (!confirm('Видалити проєкт?')) return;
      await api(`/projects/${item.id}`, 'DELETE');
      if (editId === item.id) resetProjectForm();
      await refresh(); message('Видалено');
    });
    actions.append(edit, del);
    li.append(info, actions);
    $('items').append(li);
  }
}

$('search').oninput = render;
$('filter').onchange = render;
