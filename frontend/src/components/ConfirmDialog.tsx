import React from 'react';
import { AlertTriangle, Info, X } from 'lucide-react';
import { ConfirmDialogProps } from '../types';

/**
 * Confirm Dialog Component
 * Modal dialog for confirming destructive actions
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger'
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const variantStyles = {
    danger: {
      icon: AlertTriangle,
      iconColor: 'text-error-600',
      iconBg: 'bg-error-100',
      confirmButton: 'btn-danger'
    },
    warning: {
      icon: AlertTriangle,
      iconColor: 'text-warning-600',
      iconBg: 'bg-warning-100',
      confirmButton: 'bg-warning-600 text-white hover:bg-warning-700 focus:ring-warning-500'
    },
    info: {
      icon: Info,
      iconColor: 'text-primary-600',
      iconBg: 'bg-primary-100',
      confirmButton: 'btn-primary'
    }
  };

  const { icon: Icon, iconColor, iconBg, confirmButton } = variantStyles[variant];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${iconBg}`}>
              <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 text-sm leading-relaxed">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${confirmButton}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}