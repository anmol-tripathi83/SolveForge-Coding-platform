import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import { 
  CheckCircle, XCircle, Clock, AlertCircle, Code, 
  Cpu, MemoryStick, BarChart3, Calendar, Eye, 
  Copy, ExternalLink, ChevronDown, ChevronUp, 
  Filter, SortAsc, Download, RefreshCw 
} from 'lucide-react';

const SubmissionHistory = ({ problemId }) => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [expandedRow, setExpandedRow] = useState(null);
    const [filter, setFilter] = useState('all'); // all, accepted, wrong, error, pending
    const [sortBy, setSortBy] = useState('newest'); // newest, oldest, runtime, memory

    useEffect(() => {
      const fetchSubmissions = async () => {
        try {
          setLoading(true);
          const response = await axiosClient.get(`/problem/getAllSubmissions/${problemId}`);
          console.log(response);
          setSubmissions(response.data.result);
          setError(null);
        } catch (err) {
          setError('Failed to fetch submission history');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };  

      fetchSubmissions();
    }, [problemId]);

    const getStatusColor = (status) => {
      switch (status) {
        case 'accepted': return 'bg-success/10 text-success border-success/20';
        case 'wrong': return 'bg-error/10 text-error border-error/20';
        case 'error': return 'bg-warning/10 text-warning border-warning/20';
        case 'pending': return 'bg-info/10 text-info border-info/20';
        default: return 'bg-base-300 text-base-content border-base-300';
      }
    };

    const getStatusIcon = (status) => {
      switch (status) {
        case 'accepted': return <CheckCircle className="w-4 h-4" />;
        case 'wrong': return <XCircle className="w-4 h-4" />;
        case 'error': return <AlertCircle className="w-4 h-4" />;
        case 'pending': return <Clock className="w-4 h-4" />;
        default: return <AlertCircle className="w-4 h-4" />;
      }
    };

    const formatMemory = (memory) => {
      if (memory < 1024) return `${memory} kB`;
      return `${(memory / 1024).toFixed(2)} MB`;
    };

    const formatDate = (dateString) => {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const formatDateTime = (dateString) => {
      return new Date(dateString).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    const copyCodeToClipboard = (code) => {
      navigator.clipboard.writeText(code);
    };

    const filteredSubmissions = submissions.filter(sub => {
      if (filter === 'all') return true;
      return sub.status === filter;
    });

    const sortedSubmissions = [...filteredSubmissions].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'runtime':
          return a.runtime - b.runtime;
        case 'memory':
          return a.memory - b.memory;
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <RefreshCw className="w-12 h-12 text-primary animate-spin" />
          <p className="text-base-content/70">Loading submission history...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="alert alert-error shadow-lg">
          <AlertCircle className="w-6 h-6" />
          <div>
            <h3 className="font-bold">Error Loading Submissions</h3>
            <div className="text-sm">{error}</div>
          </div>
          <button 
            className="btn btn-sm btn-ghost"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Submission History</h2>
            <p className="text-sm text-base-content/70 mt-1">
              Track your progress and review previous attempts
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="text-sm text-base-content/70">
              {submissions.length} total submissions
            </div>
            <div className="badge badge-lg badge-outline">
              <BarChart3 className="w-4 h-4 mr-1" />
              {submissions.filter(s => s.status === 'accepted').length} accepted
            </div>
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="card bg-base-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <span className="text-sm font-medium">Filter:</span>
              </div>
              {['all', 'accepted', 'wrong', 'error', 'pending'].map((status) => (
                <button
                  key={status}
                  className={`btn btn-sm ${filter === status ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setFilter(status)}
                >
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <SortAsc className="w-4 h-4" />
                <span className="text-sm font-medium">Sort by:</span>
              </div>
              <select 
                className="select select-bordered select-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="runtime">Runtime (Fastest)</option>
                <option value="memory">Memory (Lowest)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submissions List */}
        {sortedSubmissions.length === 0 ? (
          <div className="card bg-base-200">
            <div className="card-body items-center text-center py-16">
              <Code className="w-16 h-16 text-base-content/30 mb-4" />
              <h3 className="text-xl font-bold mb-2">No Submissions Found</h3>
              <p className="text-base-content/70 mb-6">
                {filter === 'all' 
                  ? "You haven't submitted any solutions for this problem yet."
                  : `No ${filter} submissions found. Try a different filter.`
                }
              </p>
              <button 
                className="btn btn-primary"
                onClick={() => setFilter('all')}
              >
                View All Submissions
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedSubmissions.map((sub, index) => (
              <div key={sub._id} className="card bg-base-100 border border-base-300 overflow-hidden">
                {/* Submission Header */}
                <div className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`badge badge-lg flex items-center gap-1.5 ${getStatusColor(sub.status)}`}>
                        {getStatusIcon(sub.status)}
                        <span className="font-semibold">
                          {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="flex flex-col">
                        <div className="font-mono text-sm bg-base-200 px-2 py-1 rounded">
                          {sub.language}
                        </div>
                        <div className="text-xs text-base-content/70 mt-1">
                          #{submissions.length - index}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm text-base-content/70">Submitted</div>
                        <div className="font-medium flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(sub.createdAt)}
                        </div>
                      </div>
                      
                      <button
                        className="btn btn-ghost btn-circle"
                        onClick={() => setExpandedRow(expandedRow === sub._id ? null : sub._id)}
                      >
                        {expandedRow === sub._id ? 
                          <ChevronUp className="w-5 h-5" /> : 
                          <ChevronDown className="w-5 h-5" />
                        }
                      </button>
                    </div>
                  </div>
                  
                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div className="stat">
                      <div className="stat-title flex items-center gap-1">
                        <Cpu className="w-4 h-4" />
                        Runtime
                      </div>
                      <div className="stat-value text-lg font-mono">{sub.runtime}s</div>
                    </div>
                    
                    <div className="stat">
                      <div className="stat-title flex items-center gap-1">
                        <MemoryStick className="w-4 h-4" />
                        Memory
                      </div>
                      <div className="stat-value text-lg font-mono">{formatMemory(sub.memory)}</div>
                    </div>
                    
                    <div className="stat">
                      <div className="stat-title">Test Cases</div>
                      <div className="stat-value text-lg font-mono">
                        {sub.testCasesPassed}/{sub.testCasesTotal}
                      </div>
                      <div className="stat-desc">
                        <progress 
                          className="progress progress-primary w-full" 
                          value={sub.testCasesPassed} 
                          max={sub.testCasesTotal}
                        ></progress>
                      </div>
                    </div>
                    
                    <div className="stat">
                      <div className="stat-title">Submitted At</div>
                      <div className="stat-value text-sm">{formatDateTime(sub.createdAt)}</div>
                    </div>
                  </div>
                </div>
                
                {/* Expanded Details */}
                {expandedRow === sub._id && (
                  <div className="border-t border-base-300 p-4 bg-base-200/50">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold">Submission Details</h4>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-sm btn-ghost"
                          onClick={() => copyCodeToClipboard(sub.code)}
                          title="Copy code"
                        >
                          <Copy className="w-4 h-4" />
                          Copy Code
                        </button>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => setSelectedSubmission(sub)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Full Code
                        </button>
                      </div>
                    </div>
                    
                    {sub.errorMessage && (
                      <div className="alert alert-error mb-4">
                        <AlertCircle className="w-5 h-5" />
                        <div>
                          <span className="font-medium">Error Message:</span>
                          <pre className="mt-1 text-sm whitespace-pre-wrap">{sub.errorMessage}</pre>
                        </div>
                      </div>
                    )}
                    
                    <div className="bg-base-300 rounded-lg p-4">
                      <pre className="text-sm overflow-x-auto">
                        <code className="font-mono">{sub.code}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* Pagination/Info */}
            <div className="flex items-center justify-between text-sm text-base-content/70">
              <div>
                Showing {sortedSubmissions.length} of {submissions.length} submissions
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-success"></div>
                  <span>Accepted</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-error"></div>
                  <span>Wrong Answer</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-warning"></div>
                  <span>Runtime Error</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Code View Modal */}
        {selectedSubmission && (
          <div className="modal modal-open">
            <div className="modal-box w-11/12 max-w-6xl p-0 overflow-hidden">
              <div className="bg-base-300 px-6 py-4 border-b border-base-300">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">Submission Details</h3>
                  <button 
                    className="btn btn-sm btn-circle btn-ghost"
                    onClick={() => setSelectedSubmission(null)}
                  >
                    ✕
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <div className={`badge badge-lg ${getStatusColor(selectedSubmission.status)}`}>
                    {getStatusIcon(selectedSubmission.status)}
                    {selectedSubmission.status}
                  </div>
                  <div className="badge badge-outline">
                    <Code className="w-4 h-4 mr-1" />
                    {selectedSubmission.language}
                  </div>
                  <div className="badge badge-outline">
                    <Cpu className="w-4 h-4 mr-1" />
                    {selectedSubmission.runtime}s
                  </div>
                  <div className="badge badge-outline">
                    <MemoryStick className="w-4 h-4 mr-1" />
                    {formatMemory(selectedSubmission.memory)}
                  </div>
                  <div className="badge badge-outline">
                    <BarChart3 className="w-4 h-4 mr-1" />
                    {selectedSubmission.testCasesPassed}/{selectedSubmission.testCasesTotal} passed
                  </div>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                {selectedSubmission.errorMessage && (
                  <div className="alert alert-error">
                    <AlertCircle className="w-5 h-5" />
                    <div className="w-full">
                      <div className="font-bold">Error Message</div>
                      <pre className="mt-1 text-sm whitespace-pre-wrap">{selectedSubmission.errorMessage}</pre>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold">Submitted Code</h4>
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => copyCodeToClipboard(selectedSubmission.code)}
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    Copy Code
                  </button>
                </div>
                
                <div className="bg-base-300 rounded-lg p-4 max-h-100 overflow-auto">
                  <pre className="text-sm">
                    <code className="font-mono whitespace-pre">{selectedSubmission.code}</code>
                  </pre>
                </div>
              </div>
              
              <div className="modal-action p-6 border-t border-base-300">
                <button 
                  className="btn btn-ghost"
                  onClick={() => setSelectedSubmission(null)}
                >
                  Close
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    copyCodeToClipboard(selectedSubmission.code);
                    setSelectedSubmission(null);
                  }}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy & Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
};

export default SubmissionHistory;