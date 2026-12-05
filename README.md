# Лабораторная работа 7. Фильмы — Express + SQLite 

Вариант 5, тема «Фильмы». REST-подобный API с CRUD-операциями над таблицей `movies` и веб-интерфейсом для работы с ней.

## Стек
Node.js, Express, SQLite (пакет `sqlite3`), vanilla JS без фреймворков.

## Запуск
    npm install
    node server.js

Интерфейс: http://localhost:3000

## Маршруты API
| Метод | Путь | Описание |
|---|---|---|
| GET | /api/movies | Топ-10 по рейтингу (ORDER BY rating DESC LIMIT 10). Фильтры: ?genre= и ?minRating= |
| POST | /api/movies | Создание фильма |
| PUT | /api/movies/:id | Обновление фильма |
| DELETE | /api/movies/:id | Удаление фильма |
| DELETE | /api/movies/clear | Очистка всей таблицы |

## Валидация (на сервере, маршруты возвращают 400)
- обязательны все поля: title, genre, rating, release_year;
- rating — число от 0 до 10 (дополнительно ограничено CHECK в схеме БД);
- release_year — целое число.

## Структура проекта
    server.js - точка входа Express, раздача public/ и маршрутов
    db.js - подключение SQLite и создание таблицы movies
    models/movieModel.js - модульные CRUD-функции и запросы к БД
    routes/movieRoutes.js - маршруты API и валидация входных данных
    public/index.html - разметка интерфейса
    public/style.css - оформление
    public/script.js - клиентская логика: fetch-запросы, фильтры, таблица

## Интерфейс
Форма добавления/редактирования, фильтры по жанру и минимальному рейтингу,
таблица топ-10, кнопки «Добавить примеры» и «Очистить базу».