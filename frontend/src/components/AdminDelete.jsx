import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import SearchBar from './SearchBar'; // Assuming SearchBar is in same directory
import { 
  Trash2, AlertTriangle, Filter, Search, Shield, 
  Eye, RefreshCw, AlertCircle, CheckCircle,
  XCircle, FileText, Loader2
} from 'lucide-react';
import Navbar from "./Navbar";

const AdminDelete = () => {
  const [problems, setProblems] = useState([]);
  const [filteredProblems, setFilteredProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(null);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [problemToDelete, setProblemToDelete] = useState(null);
  const [bulkDeleteMode, setBulkDeleteMode] = useState(false);

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/problem/getAllProblems');
      setProblems(data);
      setFilteredProblems(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch problems');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchResults = (searchResults) => {
    setFilteredProblems(searchResults);
  };

  const getDifficultyColor = (difficulty) => {
    const difficultyLower = difficulty.toLowerCase();
    switch (difficultyLower) {
      case 'easy': return 'bg-success/10 text-success border-success/20';
      case 'medium': return 'bg-warning/10 text-warning border-warning/20';
      case 'hard': return 'bg-error/10 text-error border-error/20';
      default: return 'bg-base-300 text-base-content border-base-300';
    }
  };

  const getDifficultyIcon = (difficulty) => {
    const difficultyLower = difficulty.toLowerCase();
    switch (difficultyLower) {
      case 'easy': return <CheckCircle className="w-3 h-3" />;
      case 'medium': return <AlertCircle className="w-3 h-3" />;
      case 'hard': return <XCircle className="w-3 h-3" />;
      default: return <AlertCircle className="w-3 h-3" />;
    }
  };

  const handleDelete = async (id, title = null) => {
    if (title) {
      setProblemToDelete({ id, title });
      setShowConfirmModal(true);
      return;
    }

    setIsDeleting(id);
    try {
      await axiosClient.delete(`/problem/delete/${id}`);
      setProblems(problems.filter(problem => problem._id !== id));
      setFilteredProblems(filteredProblems.filter(problem => problem._id !== id));
      setSelectedProblems(selectedProblems.filter(pid => pid !== id));
    } catch (err) {
      setError('Failed to delete problem');
      console.error(err);
    } finally {
      setIsDeleting(null);
      setShowConfirmModal(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProblems.length === 0) return;
    
    if (!window.confirm(`Are you sure you want to delete ${selectedProblems.length} problem(s)? This action cannot be undone.`)) {
      return;
    }

    setIsDeleting('bulk');
    try {
      // Delete each selected problem
      await Promise.all(
        selectedProblems.map(id => 
          axiosClient.delete(`/problem/delete/${id}`)
        )
      );
      
      // Update the problems list
      const updatedProblems = problems.filter(problem => !selectedProblems.includes(problem._id));
      setProblems(updatedProblems);
      setFilteredProblems(updatedProblems);
      setSelectedProblems([]);
      setBulkDeleteMode(false);
    } catch (err) {
      setError('Failed to delete some problems');
      console.error(err);
    } finally {
      setIsDeleting(null);
    }
  };

  const toggleProblemSelection = (id) => {
    if (selectedProblems.includes(id)) {
      setSelectedProblems(selectedProblems.filter(pid => pid !== id));
    } else {
      setSelectedProblems([...selectedProblems, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedProblems.length === filteredProblems.length) {
      setSelectedProblems([]);
    } else {
      setSelectedProblems(filteredProblems.map(p => p._id));
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-100 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-base-content/70">Loading problems...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error shadow-lg">
        <AlertCircle className="w-6 h-6" />
        <div>
          <h3 className="font-bold">Error Loading Problems</h3>
          <div className="text-sm">{error}</div>
        </div>
        <button 
          className="btn btn-sm btn-ghost"
          onClick={fetchProblems}
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100">
      <Navbar />
    
      <div className="space-y-6 m-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Shield className="w-8 h-8 text-error" />
              Manage Problems
            </h1>
            <p className="text-base-content/70 mt-2">
              Delete problems from the platform. This action is irreversible.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="badge badge-lg badge-outline">
              <FileText className="w-4 h-4 mr-1" />
              {problems.length} total problems
            </div>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {bulkDeleteMode && (
          <div className="card bg-error/10 border border-error/20">
            <div className="card-body py-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-error" />
                  <div>
                    <div className="font-semibold">Bulk Delete Mode</div>
                    <div className="text-sm text-base-content/70">
                      {selectedProblems.length} problem(s) selected
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setBulkDeleteMode(false);
                      setSelectedProblems([]);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-error btn-sm"
                    onClick={handleBulkDelete}
                    disabled={selectedProblems.length === 0 || isDeleting === 'bulk'}
                  >
                    {isDeleting === 'bulk' ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Selected ({selectedProblems.length})
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search and Controls */}
        <div className="card bg-base-200 p-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex-1">
              <SearchBar 
                problems={problems}
                onSearchResults={handleSearchResults}
                placeholder="Search problems by title..."
                className="w-full"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setBulkDeleteMode(!bulkDeleteMode)}
              >
                <Filter className="w-4 h-4 mr-2" />
                {bulkDeleteMode ? 'Exit Bulk Mode' : 'Bulk Delete'}
              </button>
              
              <button
                className="btn btn-ghost btn-sm"
                onClick={fetchProblems}
                disabled={loading}
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Problems Table */}
        <div className="card bg-base-100 shadow-lg border border-base-300 overflow-hidden">
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr className="bg-base-200">
                    {bulkDeleteMode && (
                      <th className="w-12">
                        <input
                          type="checkbox"
                          className="checkbox checkbox-sm"
                          checked={selectedProblems.length === filteredProblems.length && filteredProblems.length > 0}
                          onChange={toggleSelectAll}
                          disabled={filteredProblems.length === 0}
                        />
                      </th>
                    )}
                    <th className="font-semibold">Problem</th>
                    <th className="font-semibold">Difficulty</th>
                    <th className="font-semibold">Tag</th>
                    <th className="font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProblems.length === 0 ? (
                    <tr>
                      <td colSpan={bulkDeleteMode ? 5 : 4}>
                        <div className="flex flex-col items-center justify-center py-12">
                          <Search className="w-16 h-16 text-base-content/30 mb-4" />
                          <h3 className="text-xl font-bold mb-2">No Problems Found</h3>
                          <p className="text-base-content/70">
                            {problems.length === 0 
                              ? "No problems available to manage."
                              : "No problems match your search. Try a different search term."
                            }
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredProblems.map((problem, index) => (
                      <tr key={problem._id} className="hover">
                        {bulkDeleteMode && (
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox checkbox-sm"
                              checked={selectedProblems.includes(problem._id)}
                              onChange={() => toggleProblemSelection(problem._id)}
                            />
                          </td>
                        )}
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="font-medium">
                              {index + 1}. {problem.title}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className={`badge badge-lg flex items-center gap-1.5 ${getDifficultyColor(problem.difficulty)}`}>
                            {getDifficultyIcon(problem.difficulty)}
                            {problem.difficulty}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-outline">
                            {problem.tags || 'No Tag'}
                          </span>
                        </td>
                        <td>
                          <div className="flex justify-end gap-2">
                            <button
                              className="btn btn-ghost btn-sm btn-square"
                              onClick={() => window.open(`/problem/${problem._id}`, '_blank')}
                              title="View Problem"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            
                            {!bulkDeleteMode && (
                              <button
                                className="btn btn-error btn-sm"
                                onClick={() => handleDelete(problem._id, problem.title)}
                                disabled={isDeleting === problem._id}
                                title="Delete Problem"
                              >
                                {isDeleting === problem._id ? (
                                  <span className="loading loading-spinner loading-sm"></span>
                                ) : (
                                  <>
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Table Footer */}
            {filteredProblems.length > 0 && (
              <div className="flex items-center justify-between p-4 border-t border-base-300">
                <div className="text-sm text-base-content/70">
                  Showing {filteredProblems.length} of {problems.length} problems
                </div>
                {!bulkDeleteMode && (
                  <div className="text-sm text-base-content/70">
                    Click the delete button to remove a problem
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Stats Footer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Total Problems</div>
            <div className="stat-value text-2xl">{problems.length}</div>
            <div className="stat-desc">Available for deletion</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Filtered</div>
            <div className="stat-value text-2xl">{filteredProblems.length}</div>
            <div className="stat-desc">Matching search</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Selected</div>
            <div className="stat-value text-2xl">{selectedProblems.length}</div>
            <div className="stat-desc">For bulk deletion</div>
          </div>
        </div>

        {/* Confirm Delete Modal */}
        {showConfirmModal && problemToDelete && (
          <div className="modal modal-open">
            <div className="modal-box">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-error" />
                </div>
                
                <h3 className="text-lg font-bold">Confirm Deletion</h3>
                
                <div className="space-y-2">
                  <p className="text-base-content/70">
                    Are you sure you want to delete this problem?
                  </p>
                  <div className="card bg-base-200 p-4">
                    <div className="font-medium">{problemToDelete.title}</div>
                    <div className="text-sm text-base-content/70">
                      This action cannot be undone.
                    </div>
                  </div>
                </div>
                
                <div className="modal-action">
                  <button 
                    className="btn btn-ghost"
                    onClick={() => {
                      setShowConfirmModal(false);
                      setProblemToDelete(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-error"
                    onClick={() => handleDelete(problemToDelete.id)}
                    disabled={isDeleting === problemToDelete.id}
                  >
                    {isDeleting === problemToDelete.id ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        Deleting...
                      </>
                    ) : (
                      'Yes, Delete Problem'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDelete;