import { apiService } from './api';
import { AuthResponse, User } from '../types';

/**
 * Authentication Service
 * Handles user authentication operations
 */
class AuthService {
  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'user';

  /**
   * Register a new user
   */
  async register(email: string, password: string): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/auth/register', {
      email,
      password,
    });

    if (response.success && response.data) {
      this.setAuthData(response.data.token, response.data.user);
      return response.data;
    }

    throw new Error(response.message || 'Registration failed');
  }

  /**
   * Login user
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/auth/login', {
      email,
      password,
    });

    if (response.success && response.data) {
      this.setAuthData(response.data.token, response.data.user);
      return response.data;
    }

    throw new Error(response.message || 'Login failed');
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<User> {
    const response = await apiService.get<{ user: User }>('/auth/me');

    if (response.success && response.data) {
      // Update stored user data
      this.setUserData(response.data.user);
      return response.data.user;
    }

    throw new Error(response.message || 'Failed to get user data');
  }

  /**
   * Refresh JWT token
   */
  async refreshToken(): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/auth/refresh');

    if (response.success && response.data) {
      this.setAuthData(response.data.token, response.data.user);
      return response.data;
    }

    throw new Error(response.message || 'Token refresh failed');
  }

  /**
   * Logout user
   */
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    apiService.clearAuthToken();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  /**
   * Get stored token
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Get stored user data
   */
  getUser(): User | null {
    const userData = localStorage.getItem(this.USER_KEY);
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch (error) {
        console.error('Failed to parse user data:', error);
        localStorage.removeItem(this.USER_KEY);
        return null;
      }
    }
    return null;
  }

  /**
   * Set authentication data in localStorage
   */
  private setAuthData(token: string, user: User): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    apiService.setAuthToken(token);
  }

  /**
   * Set user data in localStorage
   */
  private setUserData(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  /**
   * Check if token is expired
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Failed to decode token:', error);
      return true;
    }
  }

  /**
   * Initialize service - restore auth state if valid token exists
   */
  init(): void {
    const token = this.getToken();
    if (token && !this.isTokenExpired(token)) {
      apiService.setAuthToken(token);
    } else {
      // Clean up invalid token
      this.logout();
    }
  }
}

// Export singleton instance
export const authService = new AuthService();