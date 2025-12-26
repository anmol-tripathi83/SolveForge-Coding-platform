import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { NavLink } from 'react-router';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import { CheckCircle, Filter } from 'lucide-react';

function Homepage() {
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all'
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [problemsRes, solvedRes] = await Promise.all([
          axiosClient.get('/problem/getAllProblems'),
          user ? axiosClient.get('/problem/problemsSolvedByUser') : Promise.resolve({ data: [] })
        ]);
        setProblems(problemsRes.data);
        setSolvedProblems(solvedRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

    const filteredProblems = problems.filter(problem => {
        const difficultyMatch = filters.difficulty === 'all' || problem.difficulty === filters.difficulty;
        const tagMatch = filters.tag === 'all' || problem.tags === filters.tag;
        const statusMatch = filters.status === 'all' ||
        (filters.status === 'solved' && solvedProblems.some(sp => sp._id === problem._id)) ||
        (filters.status === 'unsolved' && !solvedProblems.some(sp => sp._id === problem._id));
        return difficultyMatch && tagMatch && statusMatch;
    });

    const getDifficultyColor = (difficulty) => {
        switch (difficulty.toLowerCase()) {
        case 'easy': return 'text-success';
        case 'medium': return 'text-warning';
        case 'hard': return 'text-error';
        default: return 'text-base-content';
        }
    };

    return (
        <div className="min-h-screen">
        <Navbar />

        <div className="container mx-auto px-4 py-6">
            {/* Stats */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-center">Problem List</h1>
                <div className="flex gap-4 text-sm opacity-70 mt-2">
                    <span>Total: {problems.length}</span>
                    <span>•</span>
                    <span>Solved: {solvedProblems.length}</span>
                    <span>•</span>
                    <span>Progress: {problems.length > 0 ? Math.round((solvedProblems.length / problems.length) * 100) : 0}%</span>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-6 flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    <span className="font-medium">Filter by:</span>
                </div>
            
                <select
                    className="select select-bordered select-sm"
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                    <option value="all">All Problems</option>
                    <option value="solved">Solved</option>
                    <option value="unsolved">Unsolved</option>
                </select>

                <select
                    className="select select-bordered select-sm"
                    value={filters.difficulty}
                    onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                >
                    <option value="all">All Difficulty</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                </select>

                <select
                    className="select select-bordered select-sm"
                    value={filters.tag}
                    onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
                >
                    <option value="all">All Tags</option>
                    <option value="array">Array</option>
                    <option value="maths">Maths</option>
                    <option value="graph">Graph</option>
                    <option value="dp">DP</option>
                </select>
            </div>

            {/* Problems Table */}
            <div className="overflow-x-auto">
            <table className="table w-full">
                <thead>
                <tr>
                    <th className="w-12">Status</th>
                    <th>Title</th>
                    <th className="w-32">Difficulty</th>
                    <th className="w-40">Tag</th>
                </tr>
                </thead>
                <tbody>
                {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                        <td><div className="h-4 bg-base-200 rounded w-4 mx-auto"></div></td>
                        <td><div className="h-4 bg-base-200 rounded w-3/4"></div></td>
                        <td><div className="h-6 bg-base-200 rounded w-16"></div></td>
                        <td><div className="h-6 bg-base-200 rounded w-24"></div></td>
                    </tr>
                    ))
                ) : filteredProblems.length > 0 ? (
                    filteredProblems.map((problem) => {
                    const isSolved = solvedProblems.some(sp => sp._id === problem._id);
                    
                    return (
                        <tr key={problem._id} className="hover">
                        <td>
                            {isSolved ? (
                            <CheckCircle className="w-5 h-5 text-success mx-auto" />
                            ) : (
                            <div className="w-5 h-5 rounded-full border border-base-300 mx-auto"></div>
                            )}
                        </td>
                        <td>
                            <NavLink
                            to={`/problem/${problem._id}`}
                            className="link link-hover font-medium"
                            >
                            {problem.title}
                            </NavLink>
                        </td>
                        <td>
                            <span className={`font-medium ${getDifficultyColor(problem.difficulty)}`}>
                            {problem.difficulty}
                            </span>
                        </td>
                        <td>
                            <span className="badge badge-outline">
                            {problem.tags}
                            </span>
                        </td>
                        </tr>
                    );
                    })
                ) : (
                    <tr>
                    <td colSpan="4" className="text-center py-12">
                        <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center">
                            <span className="text-2xl">🔍</span>
                        </div>
                        <p className="font-medium">No problems found</p>
                        <p className="text-sm opacity-70">Try adjusting your filters</p>
                        </div>
                    </td>
                    </tr>
                )}
                </tbody>
            </table>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-base-300">
            <p className="text-center text-sm opacity-70">
                © {new Date().getFullYear()} SolveForge. All rights reserved.
            </p>
            </div>
        </div>
        </div>
    );
}

export default Homepage;