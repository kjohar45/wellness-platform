const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { validateSession, validateSessionId } = require('../middleware/validation');
const {
  getMySessions,
  getMySessionById,
  saveDraft,
  publishSession,
  deleteSession,
  unpublishSession
} = require('../controllers/mySessionController');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

/**
 * @route   GET /api/my-sessions
 * @desc    Get current user's sessions
 * @access  Private
 * @query   status (optional)
 */
router.get('/', getMySessions);

/**
 * @route   GET /api/my-sessions/:id
 * @desc    Get specific user session by ID
 * @access  Private
 */
router.get('/:id', getMySessionById);

/**
 * @route   POST /api/my-sessions/save-draft
 * @desc    Save or update a session draft
 * @access  Private
 * @body    { sessionId?, title, tags?, json_file_url? }
 */
router.post('/save-draft', validateSession, saveDraft);

/**
 * @route   POST /api/my-sessions/publish
 * @desc    Publish a session
 * @access  Private
 * @body    { sessionId }
 */
router.post('/publish', validateSessionId, publishSession);

/**
 * @route   POST /api/my-sessions/unpublish
 * @desc    Unpublish a session (make it draft)
 * @access  Private
 * @body    { sessionId }
 */
router.post('/unpublish', validateSessionId, unpublishSession);

/**
 * @route   DELETE /api/my-sessions/:id
 * @desc    Delete a session
 * @access  Private
 */
router.delete('/:id', deleteSession);

module.exports = router;