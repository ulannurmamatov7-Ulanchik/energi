(() => {
  'use strict';
  const API = String(window.ENERGY_API_URL || '').replace(/\/$/, '');
  const $ = selector => document.querySelector(selector);
  const loginCard = $('#loginCard');
  const requestsCard = $('#requestsCard');

  async function api(path, options = {}) {
    if (!API) throw new Error('Адрес API пока не настроен.');
    const response = await fetch(`${API}${path}`, {
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Не удалось связаться с сервером.');
    return body;
  }

  function text(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value ?? '';
    return element;
  }

  async function loadRequests() {
    const message = $('#requestsMessage');
    const list = $('#requestsList');
    message.textContent = 'Загружаю обращения…';
    list.replaceChildren();
    try {
      const result = await api('/api/admin/requests');
      message.textContent = result.requests.length ? `Всего обращений: ${result.requests.length}` : 'Пока обращений нет.';
      for (const item of result.requests) {
        const card = document.createElement('article');
        card.className = 'request';
        card.append(text('strong', '', item.name || 'Без имени'));
        card.append(text('div', 'request-meta', `${item.contact} · ${new Date(item.created_at).toLocaleString('ru-KG')} · ${item.status}`));
        card.append(text('div', 'request-message', item.message));
        const actions = document.createElement('div');
        actions.className = 'request-actions';
        const status = document.createElement('select');
        status.setAttribute('aria-label', `Статус обращения ${item.id}`);
        for (const [value, label] of [['new', 'Новая'], ['in_progress', 'В работе'], ['closed', 'Закрыта']]) {
          const option = document.createElement('option'); option.value = value; option.textContent = label; option.selected = item.status === value; status.append(option);
        }
        status.addEventListener('change', async () => {
          const previous = item.status;
          try {
            await api(`/api/admin/requests/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: status.value }) });
            item.status = status.value;
          } catch (error) {
            status.value = previous;
            $('#requestsMessage').textContent = error.message;
          }
        });
        const remove = document.createElement('button');
        remove.type = 'button'; remove.className = 'button-danger'; remove.textContent = 'Удалить';
        remove.addEventListener('click', async () => {
          if (!window.confirm('Удалить это обращение без возможности восстановления?')) return;
          try { await api(`/api/admin/requests/${item.id}`, { method: 'DELETE' }); await loadRequests(); }
          catch (error) { $('#requestsMessage').textContent = error.message; }
        });
        actions.append(status, remove);
        card.append(actions);
        list.append(card);
      }
      loginCard.classList.add('hidden');
      requestsCard.classList.remove('hidden');
    } catch (error) {
      requestsCard.classList.add('hidden');
      loginCard.classList.remove('hidden');
      $('#loginError').textContent = error.message;
    }
  }

  $('#loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('#loginError').textContent = '';
    try {
      await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: $('#password').value }) });
      $('#password').value = '';
      await loadRequests();
    } catch (error) { $('#loginError').textContent = error.message; }
  });
  $('#refreshButton').addEventListener('click', loadRequests);
  $('#logoutButton').addEventListener('click', async () => {
    try {
      await api('/api/admin/logout', { method: 'POST', body: '{}' });
      requestsCard.classList.add('hidden'); loginCard.classList.remove('hidden');
      $('#loginError').textContent = 'Ты вышел из панели.';
    } catch (error) {
      $('#requestsMessage').textContent = `Не удалось выйти: ${error.message}`;
    }
  });
  if (!API) $('#loginError').textContent = 'Настрой адрес API в config.js перед запуском.';
  else loadRequests();
})();
