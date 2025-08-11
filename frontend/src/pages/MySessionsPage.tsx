import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Filter,
  RefreshCw,
  FileText,
  Globe,
  AlertTriangle
} from 'lucide-react';
import { SessionCard } from '../components/SessionCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { sessionService } from '../services/sessionService';
import { Session, SessionsResponse, SessionStatus } from '../types';
import { toast } from 'react-hot-toast';

/**
 * My Sessions Page Component
 * Displays user's sessions with management capabilities
 */
export function MySessionsPage() {
  const navigate = useNavigate();
  
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<SessionStatus>('all');
  const [sessionStats, setSessionStats] = useState({
    total: 0,
    drafts: 0,
    published: 0
  });

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'delete' | 'publish' | 'unpublish';
    session: Session | null;
  }>({
    isOpen: false,
    type: 'delete',
    session: null
  });

  /**
   * Load user's sessions
   */
  const loadMySessions = async () => {
    try {
      setIsLoading(true);
      const response: SessionsResponse = await sessionService.getMySessions();
      
      setSessions(response.sessions);
      setSessionStats(response.stats || { total: 0, drafts: 0, published: 0 });
    } catch (error: any) {
      console.error('Failed to load sessions:', error);
      toast.error('Failed to load your sessions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Filter sessions based on status
   */
  const filterSessions = () => {
    if (statusFilter === 'all') {
      setFilteredSessions(sessions);
    } else {
      setFilteredSessions(sessions.filter(session => session.status === statusFilter));
    }
  };

  /**
   * Handle session edit
   */
  const handleEdit = (session: Session) => {
    navigate(`/sessions/${session._id}/edit`);
  };

  /**
   * Handle session publish
   */
  const handlePublish = (session: Session) => {
    setConfirmDialog({
      isOpen: true,
      type: 'publish',
      session
    });
  };

  /**
   * Handle session unpublish
   */
  const handleUnpublish = (session: Session) => {
    setConfirmDialog({
      isOpen: true,
      type: 'unpublish',
      session
    });
  };

  /**
   * Handle session delete
   */
  const handleDelete = (session: Session) => {
    setConfirmDialog({
      isOpen: true,
      type: 'delete',
      session
    });
  };

  /**
   * Confirm action handler
   */
  const handleConfirmAction = async () => {
    if (!confirmDialog.session) return;

    const { type, session } = confirmDialog;

    try {
      switch (type) {
        case 'publish':
          await sessionService.publishSession(session._id);
          toast.success('Session published successfully!');
          break;
        
        case 'unpublish':
          await sessionService.unpublishSession(session._id);
          toast.success('Session unpublished successfully!');
          break;
        
        case 'delete':
          await sessionService.deleteSession(session._id);
          toast.success('Session deleted successfully!');
          break;
      }

      // Reload sessions
      loadMySessions();
    } catch (error: any) {
      console.error(`Failed to ${type} session:`, error);
      toast.error(`Failed to ${type} session. Please try again.`);
    }

    setConfirmDialog({ isOpen: false, type: 'delete', session: null });
  };

  /**
   * Get confirm dialog props based on type
   */
  const getConfirmDialogProps = () => {
    const { type, session } = confirmDialog;
    
    switch (type) {
      case 'publish':
        return {
          title: 'Publish Session',
          message: `Are you sure you want to publish "${session?.title}"? It will be visible to all users.`,
          confirmText: 'Publish',
          variant: 'info' as const
        };
      
      case 'unpublish':
        return {
          title: 'Unpublish Session',
          message: `Are you sure you want to unpublish "${session?.title}"? It will no longer be visible to other users.`,
          confirmText: 'Unpublish',
          variant: 'warning' as const
        };
      
      case 'delete':
        return {
          title: 'Delete Session',
          message: `Are you sure you want to delete "${session?.title}"? This action cannot be undone.`,
          confirmText: 'Delete',
          variant: 'danger' as const
        };
      
      default:
        return {
          title: 'Confirm',
          message: 'Are you sure?',
          confirmText: 'Confirm',
          variant: 'info' as const
        };
    }
  };

  // Load sessions on mount
  useEffect(() => {
    loadMySessions();
  }, []);

  // Filter sessions when status filter or sessions change
  useEffect(() => {
    filterSessions();
  }, [sessions, statusFilter]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading your sessions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            My Sessions
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your wellness sessions and track their progress
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => navigate('/sessions/new')}
            className="btn-primary inline-flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-gray-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Total Sessions
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {sessionStats.total}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Drafts
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {sessionStats.drafts}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Globe className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Published
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {sessionStats.published}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Filter className="h-4 w-4 text-gray-400" />
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">
                Status:
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as SessionStatus)}
                className="form-input py-1 text-sm"
              >
                <option value="all">All Sessions</option>
                <option value="draft">Drafts</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          
          <button
            onClick={loadMySessions}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Sessions Grid */}
      <div>
        {filteredSessions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSessions.map((session) => (
              <SessionCard
                key={session._id}
                session={session}
                showActions
                onEdit={handleEdit}
                onPublish={session.status === 'draft' ? handlePublish : undefined}
                onUnpublish={session.status === 'published' ? handleUnpublish : undefined}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            {sessions.length === 0 ? (
              <>
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  No sessions yet
                </h3>
                <p className="mt-2 text-gray-600">
                  Start creating your first wellness session to share with the community.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => navigate('/sessions/new')}
                    className="btn-primary inline-flex items-center space-x-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create your first session</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Filter className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  No sessions match your filter
                </h3>
                <p className="mt-2 text-gray-600">
                  Try changing the status filter to see more sessions.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className="btn-secondary"
                  >
                    Show all sessions
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, type: 'delete', session: null })}
        onConfirm={handleConfirmAction}
        {...getConfirmDialogProps()}
      />
    </div>
  );
}