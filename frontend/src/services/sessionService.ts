import { apiService } from './api';
import { Session, SessionsResponse, SessionForm } from '../types';

/**
 * Session Service
 * Handles session-related API operations
 */
class SessionService {
  /**
   * Get public sessions with pagination
   */
  async getPublicSessions(page = 1, limit = 20): Promise<SessionsResponse> {
    const response = await apiService.get<SessionsResponse>('/sessions', {
      params: { page, limit }
    });

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to fetch public sessions');
  }

  /**
   * Search public sessions
   */
  async searchSessions(
    query?: string,
    tags?: string,
    page = 1,
    limit = 20
  ): Promise<SessionsResponse> {
    const params: any = { page, limit };
    if (query) params.q = query;
    if (tags) params.tags = tags;

    const response = await apiService.get<SessionsResponse>('/sessions/search', {
      params
    });

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Search failed');
  }

  /**
   * Get single public session by ID
   */
  async getPublicSession(id: string): Promise<Session> {
    const response = await apiService.get<{ session: Session }>(`/sessions/${id}`);

    if (response.success && response.data) {
      return response.data.session;
    }

    throw new Error(response.message || 'Failed to fetch session');
  }

  /**
   * Get current user's sessions
   */
  async getMySessions(status?: 'draft' | 'published'): Promise<SessionsResponse> {
    const params = status ? { status } : {};
    const response = await apiService.get<SessionsResponse>('/my-sessions', {
      params
    });

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to fetch your sessions');
  }

  /**
   * Get single user session by ID
   */
  async getMySession(id: string): Promise<Session> {
    const response = await apiService.get<{ session: Session }>(`/my-sessions/${id}`);

    if (response.success && response.data) {
      return response.data.session;
    }

    throw new Error(response.message || 'Failed to fetch session');
  }

  /**
   * Save session as draft
   */
  async saveDraft(sessionData: SessionForm, sessionId?: string): Promise<Session> {
    const payload = sessionId 
      ? { ...sessionData, sessionId }
      : sessionData;

    const response = await apiService.post<{ session: Session; isNew: boolean }>(
      '/my-sessions/save-draft',
      payload
    );

    if (response.success && response.data) {
      return response.data.session;
    }

    throw new Error(response.message || 'Failed to save draft');
  }

  /**
   * Publish a session
   */
  async publishSession(sessionId: string): Promise<Session> {
    const response = await apiService.post<{ session: Session }>(
      '/my-sessions/publish',
      { sessionId }
    );

    if (response.success && response.data) {
      return response.data.session;
    }

    throw new Error(response.message || 'Failed to publish session');
  }

  /**
   * Unpublish a session (make it draft)
   */
  async unpublishSession(sessionId: string): Promise<Session> {
    const response = await apiService.post<{ session: Session }>(
      '/my-sessions/unpublish',
      { sessionId }
    );

    if (response.success && response.data) {
      return response.data.session;
    }

    throw new Error(response.message || 'Failed to unpublish session');
  }

  /**
   * Delete a session
   */
  async deleteSession(sessionId: string): Promise<void> {
    const response = await apiService.delete(`/my-sessions/${sessionId}`);

    if (!response.success) {
      throw new Error(response.message || 'Failed to delete session');
    }
  }

  /**
   * Validate session data before saving
   */
  validateSessionData(data: SessionForm): string[] {
    const errors: string[] = [];

    if (!data.title.trim()) {
      errors.push('Title is required');
    } else if (data.title.length > 200) {
      errors.push('Title must be less than 200 characters');
    }

    if (data.tags && data.tags.length > 500) {
      errors.push('Tags must be less than 500 characters');
    }

    if (data.json_file_url) {
      try {
        new URL(data.json_file_url);
      } catch {
        errors.push('Please provide a valid URL');
      }
    }

    return errors;
  }

  /**
   * Format tags string
   */
  formatTags(tags: string): string {
    return tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .join(', ');
  }

  /**
   * Parse tags string to array
   */
  parseTagsToArray(tags: string): string[] {
    if (!tags) return [];
    return tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  }

  /**
   * Get session status badge info
   */
  getStatusBadgeInfo(status: 'draft' | 'published'): {
    text: string;
    className: string;
  } {
    return status === 'published' 
      ? { text: 'Published', className: 'status-badge status-published' }
      : { text: 'Draft', className: 'status-badge status-draft' };
  }
}

// Export singleton instance
export const sessionService = new SessionService();