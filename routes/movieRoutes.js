const express = require('express');
const router = express.Router();
const Movie = require('../models/movieModel');

function validateMovieData(req, res, next) {
    const { title, genre, rating, release_year } = req.body;

    if (!title || !genre || rating === undefined || release_year === undefined) {
        return res.status(400).json({ error: 'Все поля (title, genre, rating, release_year) обязательны' });
    }
    const parsedRating = parseFloat(rating);
    if (isNaN(parsedRating) || parsedRating < 0 || parsedRating > 10) {
        return res.status(400).json({ error: 'Рейтинг (rating) должен быть числом от 0 до 10' });
    }
    if (!Number.isInteger(Number(release_year))) {
        return res.status(400).json({ error: 'Год выпуска (release_year) должен быть целым числом' });
    }
    req.body.rating = parsedRating;
    req.body.release_year = parseInt(release_year, 10);
    next();
}

router.get('/', async (req, res) => {
    try {
        const { genre, minRating } = req.query;
        res.json(await Movie.getAllMovies({ genre, minRating }));
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', validateMovieData, async (req, res) => {
    try {
        const result = await Movie.createMovie(req.body);
        res.status(201).json({ id: result.lastID, ...req.body });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', validateMovieData, async (req, res) => {
    try {
        const result = await Movie.updateMovie(req.params.id, req.body);
        if (result.changes === 0) return res.status(404).json({ error: 'Фильм не найден' });
        res.json({ id: req.params.id, ...req.body });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/clear', async (req, res) => {
    try {
        await Movie.clearAllMovies();
        res.json({ message: 'Все фильмы удалены' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
    try {
        const result = await Movie.deleteMovie(req.params.id);
        if (result.changes === 0) return res.status(404).json({ error: 'Фильм не найден' });
        res.json({ message: 'Фильм успешно удален' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;