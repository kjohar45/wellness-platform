/**
 * TypeScript type definitions for the wellness platform
 */

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
  timestamp: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalSessions: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// User Types
export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Session Types
export interface Session {
  _id: string;
  user_id: string | User;
  title: string;
  tags: string;
  json_file_url: string;
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
  tagsArray?: string[];
}

export interface SessionStats {
  total: number;
  drafts: number;
  published: number;
}

export interface SessionsResponse {
  sessions: Session[];
  stats?: SessionStats;
  pagination?: PaginationInfo;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface SessionForm {
  title: string;
  tags: string;
  json_file_url: string;
}

// Error Types
export interface ApiError {
  success: false;
  message: string;
  errors?: Array<{
    field?: string;
    message: string;
    value?: any;
  }>;
  timestamp: string;
}

// Component Props Types
export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

// Hook Types
export interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

// Utility Types
export type SessionStatus = 'draft' | 'published' | 'all';
export type SortDirection = 'asc' | 'desc';
export type SortField = 'title' | 'created_at' | 'updated_at' | 'status';

// Environment Variables
export interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_NODE_ENV: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}