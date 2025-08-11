const Session = require('../models/Session');
const { successResponse, errorResponse, notFoundResponse } = require('../utils/response');

/**
 * Get all public sessions
 * GET /api/sessions
 */
const getPublicSessions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return errorResponse(res, 'Invalid pagination parameters', 400);
    }
    
    const sessions = await Session.getPublicSessions(limit, skip);
    const totalSessions = await Session.countDocuments({ status: 'published' });
    const totalPages = Math.ceil(totalSessions / limit);
    
    successResponse(res, {
      sessions,
      pagination: {
        currentPage: page,
        totalPages,
        totalSessions,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }, 'Public sessions retrieved successfully');
    
  } catch (error) {
    console.error('Get public sessions error:', error);
    errorResponse(res, 'Failed to retrieve sessions', 500);
  }
};

/**
 * Get session by ID (public endpoint)
 * GET /api/sessions/:id
 */
const getSessionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find published session only
    const session = await Session.findOne({ 
      _id: id, 
      status: 'published' 
    }).populate('user_id', 'email');
    
    if (!session) {
      return notFoundResponse(res, 'Session');
    }
    
    successResponse(res, { session }, 'Session retrieved successfully');
    
  } catch (error) {
    console.error('Get session by ID error:', error);
    
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return notFoundResponse(res, 'Session');
    }
    
    errorResponse(res, 'Failed to retrieve session', 500);
  }
};

/**
 * Search public sessions
 * GET /api/sessions/search
 */
const searchSessions = async (req, res) => {
  try {
    const { q, tags } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Build search query
    const searchQuery = { status: 'published' };
    
    // Text search in title
    if (q && q.trim()) {
      searchQuery.$or = [
        { title: { $regex: q.trim(), $options: 'i' } },
        { tags: { $regex: q.trim(), $options: 'i' } }
      ];
    }
    
    // Filter by tags
    if (tags && tags.trim()) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      searchQuery.tags = { 
        $regex: tagArray.map(tag => `(^|,)\\s*${tag}\\s*($|,)`).join('|'), 
        $options: 'i' 
      };
    }
    
    const sessions = await Session.find(searchQuery)
      .populate('user_id', 'email')
      .sort({ created_at: -1 })
      .limit(limit)
      .skip(skip)
      .lean();
    
    const totalSessions = await Session.countDocuments(searchQuery);
    const totalPages = Math.ceil(totalSessions / limit);
    
    successResponse(res, {
      sessions,
      searchQuery: { q, tags },
      pagination: {
        currentPage: page,
        totalPages,
        totalSessions,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }, 'Search completed successfully');
    
  } catch (error) {
    console.error('Search sessions error:', error);
    errorResponse(res, 'Search failed', 500);
  }
};

module.exports = {
  getPublicSessions,
  getSessionById,
  searchSessions
};