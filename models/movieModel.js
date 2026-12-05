const db = require('../db');

const dbAll = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
});

const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
    });
});

async function getAllMovies({ genre, minRating }) {
    let sql = 'SELECT * FROM movies';
    const conditions = [];
    const params = [];

    if (genre) { conditions.push('genre = ?'); params.push(genre); }
    if (minRating) { conditions.push('rating >= ?'); params.push(parseFloat(minRating)); }
    if (conditions.length > 0) sql += ' WHERE ' + conditions.join(' AND ');

    sql += ' ORDER BY rating DESC LIMIT 10';
    return await dbAll(sql, params);
}

async function createMovie({ title, genre, rating, release_year }) {
    const sql = 'INSERT INTO movies (title, genre, rating, release_year) VALUES (?, ?, ?, ?)';
    return await dbRun(sql, [title, genre, rating, release_year]);
}

async function updateMovie(id, { title, genre, rating, release_year }) {
    const sql = 'UPDATE movies SET title = ?, genre = ?, rating = ?, release_year = ? WHERE id = ?';
    return await dbRun(sql, [title, genre, rating, release_year, id]);
}

async function deleteMovie(id) {
    return await dbRun('DELETE FROM movies WHERE id = ?', [id]);
}

async function clearAllMovies() {
    return await dbRun('DELETE FROM movies', []);
}

module.exports = { getAllMovies, createMovie, updateMovie, deleteMovie, clearAllMovies };