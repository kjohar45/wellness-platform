const Session = require('../models/Session');
const { successResponse, errorResponse, notFoundResponse } = require('../utils/response');

/**
 * Get current user's sessions
 * GET /api/my-sessions
 */
const getMySessions = async (req, res) => {
  try {
    const { status } = req.query;
    const userId = req.user.userId;
    
    const sessions = await Session.getUserSessions(userId, status);
    
    const sessionStats = {
      total: sessions.length,
      drafts: sessions.filter(s => s.status === 'draft').length,
      published: sessions.filter(s => s.status === 'published').length
    };
    
    successResponse(res, {
      sessions,
      stats: sessionStats
    }, 'Your sessions retrieved successfully');
    
  } catch (error) {
    console.error('Get my sessions error:', error);
    errorResponse(res, 'Failed to retrieve your sessions', 500);
  }
};

/**
 * Get specific user session by ID
 * GET /api/my-sessions/:id
 */
const getMySessionById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    const session = await Session.findOne({ 
      _id: id, 
      user_id: userId 
    });
    
    if (!session) {
      return notFoundResponse(res, 'Session');
    }
    
    successResponse(res, { session }, 'Session retrieved successfully');
    
  } catch (error) {
    console.error('Get my session by ID error:', error);
    
    if (error.name === 'CastError') {
      return notFoundResponse(res, 'Session');
    }
    
    errorResponse(res, 'Failed to retrieve session', 500);
  }
};

/**
 * Save or update session draft
 * POST /api/my-sessions/save-draft
 */
const saveDraft = async (req, res) => {
  try {
    const { sessionId, title, tags, json_file_url } = req.body;
    const userId = req.user.userId;
    
    let session;
    
    if (sessionId) {
      // Update existing session
      session = await Session.findOne({ _id: sessionId, user_id: userId });
      
      if (!session) {
        return notFoundResponse(res, 'Session');
      }
      
      // Update fields
      session.title = title;
      session.tags = tags || '';
      session.json_file_url = json_file_url || '';
      session.updated_at = new Date();
      
      await session.save();
      
    } else {
      // Create new session
      session = new Session({
        user_id: userId,
        title,
        tags: tags || '',
        json_file_url: json_file_url || '',
        status: 'draft'
      });
      
      await session.save();
    }
    
    successResponse(res, { 
      session,
      isNew: !sessionId 
    }, sessionId ? 'Draft updated successfully' : 'Draft created successfully');
    
  } catch (error) {
    console.error('Save draft error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return errorResponse(res, 'Validation failed', 400, errors);
    }
    
    errorResponse(res, 'Failed to save draft', 500);
  }
};

/**
 * Publish a session
 * POST /api/my-sessions/publish
 */
const publishSession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.user.userId;
    
    const session = await Session.findOne({ 
      _id: sessionId, 
      user_id: userId 
    });
    
    if (!session) {
      return notFoundResponse(res, 'Session');
    }
    
    // Validate required fields for publishing
    if (!session.title.trim()) {
      return errorResponse(res, 'Title is required to publish session', 400);
    }
    
    // Publish the session
    await session.publish();
    
    successResponse(res, { session }, 'Session published successfully');
    
  } catch (error) {
    console.error('Publish session error:', error);
    
    if (error.name === 'CastError') {
      return notFoundResponse(res, 'Session');
    }
    
    errorResponse(res, 'Failed to publish session', 500);
  }
};

/**
 * Delete a session
 * DELETE /api/my-sessions/:id
 */
const deleteSession = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    const session = await Session.findOne({ 
      _id: id, 
      user_id: userId 
    });
    
    if (!session) {
      return notFoundResponse(res, 'Session');
    }
    
    await Session.deleteOne({ _id: id });
    
    successResponse(res, { 
      deletedSession: {
        id: session._id,
        title: session.title
      }
    }, 'Session deleted successfully');
    
  } catch (error) {
    console.error('Delete session error:', error);
    
    if (error.name === 'CastError') {
      return notFoundResponse(res, 'Session');
    }
    
    errorResponse(res, 'Failed to delete session', 500);
  }
};

/**
 * Unpublish a session (make it draft)
 * POST /api/my-sessions/unpublish
 */
const unpublishSession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.user.userId;
    
    const session = await Session.findOne({ 
      _id: sessionId, 
      user_id: userId 
    });
    
    if (!session) {
      return notFoundResponse(res, 'Session');
    }
    
    if (session.status !== 'published') {
      return errorResponse(res, 'Session is not published', 400);
    }
    
    // Convert to draft
    await session.makeDraft();
    
    successResponse(res, { session }, 'Session unpublished successfully');
    
  } catch (error) {
    console.error('Unpublish session error:', error);
    
    if (error.name === 'CastError') {
      return notFoundResponse(res, 'Session');
    }
    
    errorResponse(res, 'Failed to unpublish session', 500);
  }
};

module.exports = {
  getMySessions,
  getMySessionById,
  saveDraft,
  publishSession,
  deleteSession,
  unpublishSession
};