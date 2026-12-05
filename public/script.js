'use strict';

const API = '/api/movies';
const $ = (id) => document.getElementById(id);

const GENRES = ['Экшен', 'Фэнтези', 'Драма', 'Триллер', 'Комедия', 'Анимация', 'Криминал', 'Приключения'];
let knownGenres = new Set(GENRES);

// демо-данные
const EXAMPLES = [
  { title: 'Побег из Шоушенка', genre: 'Драма', rating: 9.3, release_year: 1994 },
  { title: 'Крестный отец', genre: 'Криминал', rating: 9.2, release_year: 1972 },
  { title: 'Тёмный рыцарь', genre: 'Экшен', rating: 9.1, release_year: 2008 },
  { title: 'Властелин колец: Возвращение короля', genre: 'Фэнтези', rating: 9.0, release_year: 2003 },
  { title: '12 разгневанных мужчин', genre: 'Драма', rating: 9.0, release_year: 1957 },
  { title: 'Список Шиндлера', genre: 'Драма', rating: 9.0, release_year: 1993 },
  { title: 'Криминальное чтиво', genre: 'Криминал', rating: 8.8, release_year: 1994 },
  { title: 'Хороший, плохой, злой', genre: 'Экшен', rating: 8.8, release_year: 1966 },
  { title: 'Форрест Гамп', genre: 'Драма', rating: 8.8, release_year: 1994 },
  { title: 'Начало', genre: 'Экшен', rating: 8.8, release_year: 2010 },
  { title: 'Бойцовский клуб', genre: 'Комедия', rating: 8.8, release_year: 1999 },
  { title: 'Звёздные войны: Эпизод 5', genre: 'Фэнтези', rating: 8.7, release_year: 1980 }
];

let editingId = null;
let current = [];
let seeding = false;

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// pапрос к API, при ошибке сервера бросаем исключение с его текстом
async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data && data.error ? data.error : 'Ошибка ' + res.status);
  return data;
}

function showMessage(text, type) {
  const el = $('message');
  el.textContent = text;
  el.className = 'message ' + type;
  el.hidden = false;
}

function refreshGenreOptions(movies) {
  movies.forEach(m => knownGenres.add(m.genre));
  const selected = $('filterGenre').value;
  const sorted = [...knownGenres].sort();
  $('filterGenre').innerHTML = '<option value="">Все жанры</option>' +
    sorted.map(g => `<option value="${g}">${g}</option>`).join('');
  $('filterGenre').value = selected;
  $('genreList').innerHTML = sorted.map(g => `<option value="${g}">`).join('');
}

// чтение списка

async function loadMovies() {
  const params = new URLSearchParams();
  if ($('filterGenre').value) params.set('genre', $('filterGenre').value);
  if (Number($('filterRating').value) > 0) params.set('minRating', $('filterRating').value);

  try {
    const movies = await api(API + '?' + params);
    refreshGenreOptions(movies);
    renderTable(movies);
    // первый запуск с пустой базой, заполняем примерами один раз
    if (movies.length === 0 && !params.toString() && !localStorage.getItem('seeded')) addExamples();
  } catch (e) {
    showMessage(e.message, 'error');
  }
}

function renderTable(movies) {
  current = movies;
  $('count').textContent = '(' + movies.length + ')';
  $('empty').hidden = movies.length > 0;
  $('tbody').innerHTML = movies.map(m => `
    <tr>
      <td>${m.id}</td>
      <td>${esc(m.title)}</td>
      <td>${esc(m.genre)}</td>
      <td>${Number(m.rating).toFixed(1)}</td>
      <td>${m.release_year}</td>
      <td class="actions">
        <button class="btn small" onclick="startEdit(${m.id})">Изменить</button>
        <button class="btn small danger" onclick="removeMovie(${m.id})">Удалить</button>
      </td>
    </tr>`).join('');
}

// создание и редактирование
function startEdit(id) {
  const m = current.find(x => x.id === id);
  if (!m) return;
  editingId = id;
  $('title').value = m.title;
  $('genre').value = m.genre;
  $('rating').value = m.rating;
  $('year').value = m.release_year;
  $('formTitle').textContent = 'Редактирование фильма #' + id;
  $('saveBtn').textContent = 'Сохранить';
  $('cancelBtn').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEdit() {
  editingId = null;
  $('movieForm').reset();
  $('formTitle').textContent = 'Добавить фильм';
  $('saveBtn').textContent = 'Добавить';
  $('cancelBtn').hidden = true;
}

$('movieForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    title: $('title').value.trim(),
    genre: $('genre').value.trim(),
    rating: $('rating').value === '' ? undefined : Number($('rating').value),
    release_year: $('year').value === '' ? undefined : Number($('year').value)
  };

  try {
    if (editingId) {
      await api(API + '/' + editingId, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      showMessage('Фильм обновлён', 'success');
    } else {
      await api(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      showMessage('Фильм добавлен', 'success');
    }
    cancelEdit();
    loadMovies();
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

$('cancelBtn').addEventListener('click', cancelEdit);

// удаление
async function removeMovie(id) {
  if (!confirm('Удалить фильм #' + id + '?')) return;
  try {
    await api(API + '/' + id, { method: 'DELETE' });
    showMessage('Фильм удалён', 'success');
    loadMovies();
  } catch (e) {
    showMessage(e.message, 'error');
  }
}

// примеры и фильтры
async function addExamples() {
  if (seeding) return;
  seeding = true;
  try {
    for (const m of EXAMPLES) {
      await api(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) });
    }
    localStorage.setItem('seeded', '1');
    showMessage('Добавлено примеров: ' + EXAMPLES.length, 'success');
    await loadMovies();
  } catch (e) {
    showMessage(e.message, 'error');
  }
  seeding = false;
}

$('clearBtn').addEventListener('click', async () => {
  if (!confirm('Удалить ВСЕ фильмы из базы?')) return;
  try {
    await api(API + '/clear', { method: 'DELETE' });
    showMessage('База очищена', 'success');
    loadMovies();
  } catch (e) {
    showMessage(e.message, 'error');
  }
});

$('seedBtn').addEventListener('click', addExamples);
$('applyBtn').addEventListener('click', loadMovies);
$('resetBtn').addEventListener('click', () => {
  $('filterGenre').value = '';
  $('filterRating').value = 0;
  loadMovies();
});

refreshGenreOptions([]);
loadMovies();