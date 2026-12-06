// Укажи адрес отдельно размещённого API перед публикацией, например:
// window.ENERGY_API_URL = 'https://api.example.kg';
window.ENERGY_API_URL = window.ENERGY_API_URL || (['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://127.0.0.1:3001' : '');
