import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Save, 
  Globe, 
  ArrowLeft, 
  FileText,
  Tag,
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { sessionService } from '../services/sessionService';
import { useAutoSave } from '../hooks/useAutoSave';
import { Session, SessionForm } from '../types';
import { toast } from 'react-hot-toast';

/**
 * Session Editor Page Component
 * Create and edit wellness sessions with auto-save functionality
 */
export function SessionEditorPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = !!id;

  const [session, setSession] = useState<Session | null>(null);
  const [formData, setFormData] = useState<SessionForm>({
    title: '',
    tags: '',
    json_file_url: ''
  });
  const [errors, setErrors] = useState<Partial<SessionForm>>({});
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  /**
   * Auto-save functionality
   */
  const { triggerAutoSave, cancelAutoSave } = useAutoSave({
    onSave: async () => {
      if (!hasUnsavedChanges) return;
      await saveDraft(false);
    },
    delay: 5000,
    enabled: hasUnsavedChanges && !isSaving
  });

  /**
   * Load session for editing
   */
  const loadSession = async () => {
    if (!id) return;

    try {
      const sessionData = await sessionService.getMySession(id);
      setSession(sessionData);
      setFormData({
        title: sessionData.title,
        tags: sessionData.tags,
        json_file_url: sessionData.json_file_url
      });
    } catch (error: any) {
      console.error('Failed to load session:', error);
      toast.error('Failed to load session. Redirecting to sessions page.');
      navigate('/my-sessions');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle form input changes
   */
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setHasUnsavedChanges(true);

    // Clear error for this field
    if (errors[name as keyof SessionForm]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // Trigger auto-save
    triggerAutoSave();
  };

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    const validationErrors = sessionService.validateSessionData(formData);
    
    if (validationErrors.length > 0) {
      const errorObj: Partial<SessionForm> = {};
      validationErrors.forEach(error => {
        if (error.includes('Title')) errorObj.title = error;
        if (error.includes('Tags')) errorObj.tags = error;
        if (error.includes('URL')) errorObj.json_file_url = error;
      });
      setErrors(errorObj);
      return false;
    }

    setErrors({});
    return true;
  };

  /**
   * Save draft
   */
  const saveDraft = async (showToast = true) => {
    if (!validateForm()) {
      if (showToast) {
        toast.error('Please fix validation errors before saving.');
      }
      return;
    }

    try {
      setIsSaving(true);
      const savedSession = await sessionService.saveDraft(
        formData,
        session?._id
      );

      if (!session) {
        // New session created, redirect to edit mode
        navigate(`/sessions/${savedSession._id}/edit`, { replace: true });
      }

      setSession(savedSession);
      setHasUnsavedChanges(false);
      cancelAutoSave();

      if (showToast) {
        toast.success('Draft saved successfully!');
      }
    } catch (error: any) {
      console.error('Failed to save draft:', error);
      if (showToast) {
        toast.error('Failed to save draft. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Publish session
   */
  const publishSession = async () => {
    if (!session) {
      toast.error('Please save the session first.');
      return;
    }

    if (!validateForm()) {
      toast.error('Please fix validation errors before publishing.');
      return;
    }

    try {
      setIsPublishing(true);
      await sessionService.publishSession(session._id);
      toast.success('Session published successfully!');
      navigate('/my-sessions');
    } catch (error: any) {
      console.error('Failed to publish session:', error);
      toast.error('Failed to publish session. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  /**
   * Handle navigation away warning
   */
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      cancelAutoSave();
    };
  }, [hasUnsavedChanges, cancelAutoSave]);

  // Load session on mount if editing
  useEffect(() => {
    if (isEditing) {
      loadSession();
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/my-sessions')}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEditing ? 'Edit Session' : 'Create New Session'}
            </h1>
            <p className="text-gray-600">
              {isEditing 
                ? 'Update your wellness session details'
                : 'Create a new wellness session for your community'
              }
            </p>
          </div>
        </div>

        {/* Status Badge */}
        {session && (
          <span className={`
            status-badge ${session.status === 'published' ? 'status-published' : 'status-draft'}
          `}>
            {session.status === 'published' ? 'Published' : 'Draft'}
          </span>
        )}
      </div>

      {/* Auto-save Status */}
      {hasUnsavedChanges && (
        <div className="mb-6 p-3 bg-warning-50 border border-warning-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-warning-600" />
            <span className="text-sm text-warning-800">
              You have unsaved changes. Auto-save will trigger in 5 seconds.
            </span>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Session Details</span>
            </h2>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label htmlFor="title" className="form-label">
                  Session Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter a descriptive title for your session"
                  className={`form-input ${errors.title ? 'border-error-300 focus:border-error-500 focus:ring-error-500' : ''}`}
                  maxLength={200}
                />
                <div className="flex justify-between mt-1">
                  {errors.title ? (
                    <p className="text-sm text-error-600">{errors.title}</p>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Give your session a clear, engaging title
                    </p>
                  )}
                  <p className="text-sm text-gray-400">
                    {formData.title.length}/200
                  </p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label htmlFor="tags" className="form-label flex items-center space-x-2">
                  <Tag className="h-4 w-4" />
                  <span>Tags</span>
                </label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="meditation, mindfulness, relaxation"
                  className={`form-input ${errors.tags ? 'border-error-300 focus:border-error-500 focus:ring-error-500' : ''}`}
                  maxLength={500}
                />
                <div className="flex justify-between mt-1">
                  {errors.tags ? (
                    <p className="text-sm text-error-600">{errors.tags}</p>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Separate tags with commas to help others find your session
                    </p>
                  )}
                  <p className="text-sm text-gray-400">
                    {formData.tags.length}/500
                  </p>
                </div>
              </div>

              {/* JSON File URL */}
              <div>
                <label htmlFor="json_file_url" className="form-label flex items-center space-x-2">
                  <ExternalLink className="h-4 w-4" />
                  <span>JSON File URL</span>
                </label>
                <input
                  type="url"
                  id="json_file_url"
                  name="json_file_url"
                  value={formData.json_file_url}
                  onChange={handleInputChange}
                  placeholder="https://example.com/session-data.json"
                  className={`form-input ${errors.json_file_url ? 'border-error-300 focus:border-error-500 focus:ring-error-500' : ''}`}
                />
                {errors.json_file_url ? (
                  <p className="text-sm text-error-600 mt-1">{errors.json_file_url}</p>
                ) : (
                  <p className="text-sm text-gray-500 mt-1">
                    Optional: Link to a JSON file containing session data or configuration
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Actions */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Actions
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => saveDraft(true)}
                disabled={isSaving}
                className="w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <div className="flex items-center justify-center space-x-2">
                    <LoadingSpinner size="sm" />
                    <span>Saving...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Save className="h-4 w-4" />
                    <span>Save Draft</span>
                  </div>
                )}
              </button>

              {session && session.status === 'draft' && (
                <button
                  onClick={publishSession}
                  disabled={isPublishing || !formData.title.trim()}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPublishing ? (
                    <div className="flex items-center justify-center space-x-2">
                      <LoadingSpinner size="sm" />
                      <span>Publishing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Globe className="h-4 w-4" />
                      <span>Publish Session</span>
                    </div>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Session Info */}
          {session && (
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Session Info
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">Created</p>
                  <p className="text-gray-900">
                    {new Date(session.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Last Updated</p>
                  <p className="text-gray-900">
                    {new Date(session.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <p className="text-gray-900 capitalize">
                    {session.status}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tips */}
          <div className="card bg-primary-50 border-primary-200">
            <h3 className="text-lg font-medium text-primary-900 mb-4">
              💡 Tips for Great Sessions
            </h3>
            <ul className="space-y-2 text-sm text-primary-800">
              <li>• Use clear, descriptive titles</li>
              <li>• Add relevant tags for discoverability</li>
              <li>• Save frequently (auto-save every 5s)</li>
              <li>• Preview before publishing</li>
              <li>• Include JSON data for rich content</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}