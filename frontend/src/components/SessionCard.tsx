import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Tag, 
  ExternalLink, 
  Edit,
  Eye,
  Globe,
  FileText
} from 'lucide-react';
import { Session } from '../types';
import { sessionService } from '../services/sessionService';

/**
 * Session Card Props
 */
interface SessionCardProps {
  session: Session;
  showActions?: boolean;
  onEdit?: (session: Session) => void;
  onPublish?: (session: Session) => void;
  onUnpublish?: (session: Session) => void;
  onDelete?: (session: Session) => void;
}

/**
 * Session Card Component
 * Displays session information in a card format
 */
export function SessionCard({
  session,
  showActions = false,
  onEdit,
  onPublish,
  onUnpublish,
  onDelete
}: SessionCardProps) {
  const statusInfo = sessionService.getStatusBadgeInfo(session.status);
  const tagsArray = sessionService.parseTagsToArray(session.tags);
  
  // Format dates
  const createdDate = new Date(session.created_at).toLocaleDateString();
  const updatedDate = new Date(session.updated_at).toLocaleDateString();

  // Get user email if available
  const userEmail = typeof session.user_id === 'object' && session.user_id 
    ? session.user_id.email 
    : null;

  return (
    <div className="card hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
            {session.title}
          </h3>
          {userEmail && (
            <p className="text-sm text-gray-500">
              by {userEmail}
            </p>
          )}
        </div>
        <span className={statusInfo.className}>
          {statusInfo.text}
        </span>
      </div>

      {/* Tags */}
      {tagsArray.length > 0 && (
        <div className="flex items-center space-x-2 mb-3">
          <Tag className="h-4 w-4 text-gray-400" />
          <div className="flex flex-wrap gap-1">
            {tagsArray.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
            {tagsArray.length > 3 && (
              <span className="text-xs text-gray-500">
                +{tagsArray.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* JSON File URL */}
      {session.json_file_url && (
        <div className="flex items-center space-x-2 mb-3">
          <ExternalLink className="h-4 w-4 text-gray-400" />
          <a
            href={session.json_file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary-600 hover:text-primary-800 truncate"
          >
            View JSON File
          </a>
        </div>
      )}

      {/* Dates */}
      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <div className="flex items-center space-x-1">
          <Calendar className="h-4 w-4" />
          <span>Created {createdDate}</span>
        </div>
        {createdDate !== updatedDate && (
          <span>Updated {updatedDate}</span>
        )}
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            {onEdit && (
              <button
                onClick={() => onEdit(session)}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <Edit className="h-4 w-4" />
                <span>Edit</span>
              </button>
            )}
            
            {session.status === 'published' && (
              <Link
                to={`/sessions/${session._id}`}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <Eye className="h-4 w-4" />
                <span>View</span>
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {session.status === 'draft' && onPublish && (
              <button
                onClick={() => onPublish(session)}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm bg-success-600 text-white hover:bg-success-700 rounded-md transition-colors"
              >
                <Globe className="h-4 w-4" />
                <span>Publish</span>
              </button>
            )}
            
            {session.status === 'published' && onUnpublish && (
              <button
                onClick={() => onUnpublish(session)}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <FileText className="h-4 w-4" />
                <span>Unpublish</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}