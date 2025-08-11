import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter,
  Globe,
  Users,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { SessionCard } from '../components/SessionCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { sessionService } from '../services/sessionService';
import { useDebounce } from '../hooks/useDebounce';
import { Session, SessionsResponse } from '../types';
import { toast } from 'react-hot-toast';

/**
 * Dashboard Page Component
 * Displays public sessions and statistics
 */
export function DashboardPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSessions, setTotalSessions] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Debounced search values
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const debouncedTagFilter = useDebounce(tagFilter, 500);

  /**
   * Load public sessions
   */
  const loadSessions = async (page = 1, isSearch = false, append = false) => {
    try {
      if (page === 1 && !append) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      let response: SessionsResponse;

      if (isSearch || debouncedSearchQuery || debouncedTagFilter) {
        response = await sessionService.searchSessions(
          debouncedSearchQuery || undefined,
          debouncedTagFilter || undefined,
          page
        );
      } else {
        response = await sessionService.getPublicSessions(page);
      }

      if (append) {
        setSessions(prev => [...prev, ...response.sessions]);
      } else {
        setSessions(response.sessions);
      }

      setCurrentPage(page);
      setTotalPages(response.pagination?.totalPages || 1);
      setTotalSessions(response.pagination?.totalSessions || 0);
      setHasMore(response.pagination?.hasNext || false);

    } catch (error: any) {
      console.error('Failed to load sessions:', error);
      toast.error('Failed to load sessions. Please try again.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  /**
   * Load more sessions
   */
  const loadMore = () => {
    if (!isLoadingMore && hasMore) {
      loadSessions(
        currentPage + 1,
        !!(debouncedSearchQuery || debouncedTagFilter),
        true
      );
    }
  };

  /**
   * Refresh sessions
   */
  const refreshSessions = () => {
    setCurrentPage(1);
    loadSessions(1, !!(debouncedSearchQuery || debouncedTagFilter), false);
  };

  /**
   * Clear filters
   */
  const clearFilters = () => {
    setSearchQuery('');
    setTagFilter('');
    setCurrentPage(1);
  };

  // Load sessions on mount
  useEffect(() => {
    loadSessions(1);
  }, []);

  // Re-search when debounced values change
  useEffect(() => {
    if (debouncedSearchQuery !== '' || debouncedTagFilter !== '') {
      setCurrentPage(1);
      loadSessions(1, true, false);
    } else if (searchQuery === '' && tagFilter === '') {
      // Reset to normal view when filters are cleared
      setCurrentPage(1);
      loadSessions(1, false, false);
    }
  }, [debouncedSearchQuery, debouncedTagFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Wellness Dashboard
          </h1>
          <p className="mt-2 text-gray-600">
            Discover and explore wellness sessions from our community
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/sessions/new"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Create Session</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Globe className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Public Sessions
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {totalSessions.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-secondary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Active Practitioners
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.ceil(totalSessions / 3).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-accent-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Growth
              </p>
              <p className="text-2xl font-bold text-gray-900">
                +12%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search sessions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input pl-10"
              />
            </div>
          </div>

          {/* Tag Filter */}
          <div className="flex-1">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Filter by tags..."
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="form-input pl-10"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {(searchQuery || tagFilter) && (
              <button
                onClick={clearFilters}
                className="btn-secondary text-sm"
              >
                Clear
              </button>
            )}
            <button
              onClick={refreshSessions}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Sessions Grid */}
      <div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <LoadingSpinner size="lg" />
              <p className="mt-4 text-gray-600">Loading sessions...</p>
            </div>
          </div>
        ) : sessions.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sessions.map((session) => (
                <SessionCard
                  key={session._id}
                  session={session}
                />
              ))}
            </div>

            {/* Load More */}
            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  disabled={isLoadingMore}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoadingMore ? (
                    <div className="flex items-center space-x-2">
                      <LoadingSpinner size="sm" />
                      <span>Loading more...</span>
                    </div>
                  ) : (
                    'Load more sessions'
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <Globe className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">
              {searchQuery || tagFilter ? 'No sessions found' : 'No sessions yet'}
            </h3>
            <p className="mt-2 text-gray-600">
              {searchQuery || tagFilter
                ? 'Try adjusting your search criteria or clear the filters.'
                : 'Be the first to create and publish a wellness session!'}
            </p>
            {(searchQuery || tagFilter) && (
              <button
                onClick={clearFilters}
                className="mt-4 btn-secondary"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}