const mongoose = require('mongoose');

/**
 * Session Schema
 * Represents a wellness session in the platform
 */
const sessionSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  title: {
    type: String,
    required: [true, 'Session title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  tags: {
    type: String,
    trim: true,
    default: '',
    maxlength: [500, 'Tags cannot exceed 500 characters']
  },
  json_file_url: {
    type: String,
    trim: true,
    default: '',
    validate: {
      validator: function(v) {
        // Allow empty strings or valid URLs
        return !v || /^https?:\/\/.+/.test(v);
      },
      message: 'Please provide a valid URL'
    }
  },
  status: {
    type: String,
    enum: {
      values: ['draft', 'published'],
      message: 'Status must be either draft or published'
    },
    default: 'draft'
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false, // We're managing timestamps manually
  versionKey: false
});

/**
 * Pre-save middleware to update the updated_at field
 */
sessionSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

/**
 * Index for efficient queries
 */
sessionSchema.index({ user_id: 1, status: 1 });
sessionSchema.index({ status: 1, created_at: -1 });

/**
 * Static method to get public sessions
 * @param {number} limit - Maximum number of sessions to return
 * @param {number} skip - Number of sessions to skip
 * @returns {Promise<Session[]>} - Array of published sessions
 */
sessionSchema.statics.getPublicSessions = function(limit = 20, skip = 0) {
  return this.find({ status: 'published' })
    .populate('user_id', 'email')
    .sort({ created_at: -1 })
    .limit(limit)
    .skip(skip)
    .lean();
};

/**
 * Static method to get user's sessions
 * @param {string} userId - User ID
 * @param {string} status - Session status (optional)
 * @returns {Promise<Session[]>} - Array of user's sessions
 */
sessionSchema.statics.getUserSessions = function(userId, status = null) {
  const query = { user_id: userId };
  if (status) {
    query.status = status;
  }
  
  return this.find(query)
    .sort({ updated_at: -1 })
    .lean();
};

/**
 * Instance method to check if user owns this session
 * @param {string} userId - User ID to check
 * @returns {boolean} - True if user owns the session
 */
sessionSchema.methods.isOwnedBy = function(userId) {
  return this.user_id.toString() === userId.toString();
};

/**
 * Instance method to publish the session
 * @returns {Promise<Session>} - Updated session document
 */
sessionSchema.methods.publish = function() {
  this.status = 'published';
  this.updated_at = new Date();
  return this.save();
};

/**
 * Instance method to convert to draft
 * @returns {Promise<Session>} - Updated session document
 */
sessionSchema.methods.makeDraft = function() {
  this.status = 'draft';
  this.updated_at = new Date();
  return this.save();
};

/**
 * Virtual for formatted tags array
 */
sessionSchema.virtual('tagsArray').get(function() {
  return this.tags ? this.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
});

/**
 * Ensure virtual fields are included in JSON output
 */
sessionSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Session', sessionSchema);