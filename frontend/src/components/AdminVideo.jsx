import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import { NavLink } from 'react-router';
import SearchBar from './SearchBar'; // Assuming SearchBar is in same directory
import { 
  Video, Trash2, Upload, AlertTriangle, Eye, 
  Filter, RefreshCw, PlayCircle, 
  AlertCircle, CheckCircle, XCircle,
  Loader2, Shield, Search
} from 'lucide-react';
import Navbar from "./Navbar";

const AdminVideo = () => {
  const [problems, setProblems] = useState([]);
  const [filteredProblems, setFilteredProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [problemToDelete, setProblemToDelete] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    withVideo: 0,
    withoutVideo: 0
  });

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    // Calculate statistics
    const total = problems.length;
    const withVideo = problems.filter(p => p.secureUrl).length;
    const withoutVideo = total - withVideo;
    setStats({ total, withVideo, withoutVideo });
  }, [problems]);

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
      await axiosClient.delete(`/video/delete/${id}`);
      // Update problems state
      const updatedProblems = problems.map(problem => {
        if (problem._id === id) {
          return { ...problem, hasVideo: false };
        }
        return problem;
      });
      setProblems(updatedProblems);
      setFilteredProblems(filteredProblems.map(p => 
        p._id === id ? { ...p, hasVideo: false } : p
      ));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete video solution');
      console.log(err);
    } finally {
      setIsDeleting(null);
      setShowConfirmModal(false);
    }
  };

  const getVideoStatus = (problem) => {
    return problem.hasVideo ? {
      text: 'Video Available',
      icon: <PlayCircle className="w-4 h-4 text-success" />,
      badgeClass: 'badge-success',
      tooltip: 'Click to view video solution'
    } : {
      text: 'No Video',
      icon: <Video className="w-4 h-4 text-warning" />,
      badgeClass: 'badge-warning',
      tooltip: 'Upload a video solution'
    };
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
    <div>
      <Navbar />
      <div className="space-y-6 m-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Video className="w-8 h-8 text-primary" />
              Video Solution Manager
            </h1>
            <p className="text-base-content/70 mt-2">
              Upload and manage video solutions for coding problems
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="badge badge-lg badge-outline">
              <Shield className="w-4 h-4 mr-1" />
              Admin Panel
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Total Problems</div>
            <div className="stat-value text-2xl">{stats.total}</div>
            <div className="stat-desc">Available for video upload</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">With Video</div>
            <div className="stat-value text-2xl text-success">{stats.withVideo}</div>
            <div className="stat-desc">
              <div className="flex items-center gap-1">
                <PlayCircle className="w-4 h-4" />
                Video solutions uploaded
              </div>
            </div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Without Video</div>
            <div className="stat-value text-2xl text-warning">{stats.withoutVideo}</div>
            <div className="stat-desc">
              <div className="flex items-center gap-1">
                <Video className="w-4 h-4" />
                Need video upload
              </div>
            </div>
          </div>
        </div>

        {/* Search and Controls */}
        <div className="card bg-base-200 p-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex-1">
              <SearchBar 
                problems={problems}
                onSearchResults={handleSearchResults}
                placeholder="Search problems for video management..."
                className="w-full"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <div className="dropdown dropdown-end">
                <button className="btn btn-outline btn-sm">
                  <Filter className="w-4 h-4 mr-2" />
                  Filter
                </button>
                <ul className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52">
                  <li><button onClick={() => setFilteredProblems(problems)}>All Problems</button></li>
                  <li><button onClick={() => setFilteredProblems(problems.filter(p => p.secureUrl))}>
                    With Video
                  </button></li>
                  <li><button onClick={() => setFilteredProblems(problems.filter(p => !p.secureUrl))}>
                    Without Video
                  </button></li>
                </ul>
              </div>
              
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

        {/* Problems List - Table for desktop, Cards for mobile */}
        <div className="hidden md:block">
          <div className="card bg-base-100 shadow-lg border border-base-300 overflow-hidden">
            <div className="card-body p-0">
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr className="bg-base-200">
                      <th className="font-semibold">Problem</th>
                      <th className="font-semibold">Difficulty</th>
                      <th className="font-semibold">Tag</th>
                      <th className="font-semibold">Video Status</th>
                      <th className="font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProblems.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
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
                      filteredProblems.map((problem, index) => {
                        const videoStatus = getVideoStatus(problem);
                        return (
                          <tr key={problem._id} className="hover">
                            <td>
                              <div className="flex items-center gap-3">
                                <div className="font-medium">
                                  {index + 1}. {problem.title}
                                </div>
                                <button
                                  className="btn btn-ghost btn-xs btn-square"
                                  onClick={() => window.open(`/problem/${problem._id}`, '_blank')}
                                  title="View Problem"
                                >
                                  <Eye className="w-3 h-3" />
                                </button>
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
                              <div className={`badge ${videoStatus.badgeClass} gap-1.5`} title={videoStatus.tooltip}>
                                {videoStatus.icon}
                                {videoStatus.text}
                              </div>
                            </td>
                            <td>
                              <div className="flex justify-end gap-2">
                                <NavLink 
                                  to={`/admin/upload/${problem._id}`}
                                  className={`btn btn-primary btn-sm flex items-center gap-2`}
                                >
                                  <Upload className="w-4 h-4" />
                                  Upload
                                </NavLink>
                                
                                {problem.hasVideo && (
                                  <button
                                    className="btn btn-error btn-sm flex items-center gap-2"
                                    onClick={() => handleDelete(problem._id, problem.title)}
                                    disabled={isDeleting === problem._id}
                                    title="Delete Video Solution"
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
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile View - Cards */}
        <div className="block md:hidden space-y-4">
          {filteredProblems.length === 0 ? (
            <div className="card bg-base-100 shadow-lg">
              <div className="card-body items-center text-center py-12">
                <Search className="w-16 h-16 text-base-content/30 mb-4" />
                <h3 className="text-xl font-bold mb-2">No Problems Found</h3>
                <p className="text-base-content/70">
                  {problems.length === 0 
                    ? "No problems available to manage."
                    : "No problems match your search. Try a different search term."
                  }
                </p>
              </div>
            </div>
          ) : (
            filteredProblems.map((problem, index) => {
              const videoStatus = getVideoStatus(problem);
              return (
                <div key={problem._id} className="card bg-base-100 shadow-lg border border-base-300">
                  <div className="card-body">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="font-bold text-lg">
                          {index + 1}. {problem.title}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <div className={`badge ${getDifficultyColor(problem.difficulty)} flex items-center gap-1`}>
                            {getDifficultyIcon(problem.difficulty)}
                            {problem.difficulty}
                          </div>
                          <div className="badge badge-outline">
                            {problem.tags}
                          </div>
                        </div>
                      </div>
                      <button
                        className="btn btn-ghost btn-sm btn-square"
                        onClick={() => window.open(`/problem/${problem._id}`, '_blank')}
                        title="View Problem"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <div className={`badge ${videoStatus.badgeClass} gap-1.5`}>
                        {videoStatus.icon}
                        {videoStatus.text}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <NavLink 
                        to={`/admin/upload/${problem._id}`}
                        className="btn btn-primary btn-sm flex-1"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Video
                      </NavLink>
                      
                      {problem.secureUrl && (
                        <button
                          className="btn btn-error btn-sm flex-1"
                          onClick={() => handleDelete(problem._id, problem.title)}
                          disabled={isDeleting === problem._id}
                        >
                          {isDeleting === problem._id ? (
                            <span className="loading loading-spinner loading-sm"></span>
                          ) : (
                            <>
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Table Footer */}
        {filteredProblems.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-base-content/70">
            <div>
              Showing {filteredProblems.length} of {problems.length} problems
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <PlayCircle className="w-4 h-4 text-success" />
                <span>{stats.withVideo} with video</span>
              </div>
              <div className="flex items-center gap-1">
                <Video className="w-4 h-4 text-warning" />
                <span>{stats.withoutVideo} without video</span>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Delete Modal */}
        {showConfirmModal && problemToDelete && (
          <div className="modal modal-open">
            <div className="modal-box">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-error" />
                </div>
                
                <h3 className="text-lg font-bold">Delete Video Solution?</h3>
                
                <div className="space-y-2">
                  <p className="text-base-content/70">
                    Are you sure you want to delete the video solution for this problem?
                  </p>
                  <div className="card bg-base-200 p-4">
                    <div className="font-medium">{problemToDelete.title}</div>
                    <div className="text-sm text-base-content/70">
                      This will remove the video solution from the editorial section.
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
                      'Yes, Delete Video'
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

export default AdminVideo;