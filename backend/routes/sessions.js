const express = require('express');
const { getPublicSessions, getSessionById, searchSessions } = require('../controllers/sessionController');

const router = express.Router();

/**
 * @route   GET /api/sessions
 * @desc    Get all public published sessions with pagination
 * @access  Public
 * @query   page, limit
 */
router.get('/', getPublicSessions);

/**
 * @route   GET /api/sessions/search
 * @desc    Search public sessions
 * @access  Public
 * @query   q (query), tags, page, limit
 */
router.get('/search', searchSessions);

/**
 * @route   GET /api/sessions/:id
 * @desc    Get single public session by ID
 * @access  Public
 */
router.get('/:id', getSessionById);

module.exports = router;