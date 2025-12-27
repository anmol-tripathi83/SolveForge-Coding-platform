import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { NavLink } from 'react-router';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';
import { CheckCircle, Filter, Search } from 'lucide-react';

    function Homepage() {
    const { user } = useSelector((state) => state.auth);
    const [allProblems, setAllProblems] = useState([]);
    const [displayedProblems, setDisplayedProblems] = useState([]);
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
            setAllProblems(problemsRes.data);
            setDisplayedProblems(problemsRes.data);
            setSolvedProblems(solvedRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
        };

        fetchData();
    }, [user]);

    // Handle search results
    const handleSearchResults = (searchResults) => {
        // Apply other filters on top of search results
        const filtered = applyFilters(searchResults, filters);
        setDisplayedProblems(filtered);
    };

    // Apply all filters to a given problem list
    const applyFilters = (problemList, currentFilters) => {
        return problemList.filter(problem => {
        const difficultyMatch = currentFilters.difficulty === 'all' || problem.difficulty === currentFilters.difficulty;
        const tagMatch = currentFilters.tag === 'all' || problem.tags === currentFilters.tag;
        const statusMatch = currentFilters.status === 'all' ||
            (currentFilters.status === 'solved' && solvedProblems.some(sp => sp._id === problem._id)) ||
            (currentFilters.status === 'unsolved' && !solvedProblems.some(sp => sp._id === problem._id));
        return difficultyMatch && tagMatch && statusMatch;
        });
    };

    // Update displayed problems when filters change
    useEffect(() => {
        const filtered = applyFilters(allProblems, filters);
        setDisplayedProblems(filtered);
    }, [filters, allProblems, solvedProblems]);

    const getDifficultyColor = (difficulty) => {
        switch (difficulty.toLowerCase()) {
        case 'easy': return 'text-success';
        case 'medium': return 'text-warning';
        case 'hard': return 'text-error';
        default: return 'text-base-content';
        }
    };

    return (
        <div className="min-h-screen bg-base-100">
            <Navbar />

        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
            <h1 className="text-3xl font-bold text-center mb-2">Problem List</h1>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex flex-wrap gap-4 text-sm text-base-content/70">
                <div className="badge badge-lg badge-outline">
                    Total: <span className="font-bold ml-1">{allProblems.length}</span>
                </div>
                <div className="badge badge-lg badge-outline badge-success">
                    Solved: <span className="font-bold ml-1">{solvedProblems.length}</span>
                </div>
                <div className="badge badge-lg badge-outline badge-info">
                    Progress: <span className="font-bold ml-1">
                    {allProblems.length > 0 ? Math.round((solvedProblems.length / allProblems.length) * 100) : 0}%
                    </span>
                </div>
                </div>
                
                {/* Search Bar */}
                <div className="w-full md:w-96">
                <SearchBar 
                    problems={allProblems}
                    onSearchResults={handleSearchResults}
                    placeholder="Search problems by title..."
                />
                </div>
            </div>
            </div>

            {/* Filters Section */}
            <div className="mb-8 p-4 bg-base-200 rounded-lg">
            <div className="flex items-center mb-3">
                <Filter className="w-4 h-4 mr-2" />
                <span className="font-semibold">Filters</span>
            </div>
            <div className="flex flex-wrap gap-3">
                <select
                className="select select-bordered select-sm w-full sm:w-auto"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                <option value="all">All Problems</option>
                <option value="solved">Solved</option>
                <option value="unsolved">Unsolved</option>
                </select>

                <select
                className="select select-bordered select-sm w-full sm:w-auto"
                value={filters.difficulty}
                onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                >
                <option value="all">All Difficulty</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
                </select>

                <select
                className="select select-bordered select-sm w-full sm:w-auto"
                value={filters.tag}
                onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
                >
                <option value="all">All Tags</option>
                <option value="array">Array</option>
                <option value="maths">Maths</option>
                <option value="graph">Graph</option>
                <option value="dp">DP</option>
                <option value="string">String</option>
                <option value="tree">Tree</option>
                <option value="sorting">Sorting</option>
                </select>
            </div>
            </div>

            {/* Problems Table */}
            <div className="card bg-base-100 shadow-lg">
            <div className="card-body p-0">
                <div className="overflow-x-auto">
                <table className="table table-zebra w-full">
                    <thead className="bg-base-200">
                    <tr>
                        <th className="w-16 text-center">Status</th>
                        <th>Title</th>
                        <th className="w-32">Difficulty</th>
                        <th className="w-40">Tag</th>
                    </tr>
                    </thead>
                    <tbody>
                    {loading ? (
                        Array.from({ length: 8 }).map((_, index) => (
                        <tr key={index} className="animate-pulse">
                            <td><div className="h-4 bg-base-300 rounded w-4 mx-auto"></div></td>
                            <td><div className="h-4 bg-base-300 rounded w-3/4"></div></td>
                            <td><div className="h-6 bg-base-300 rounded w-16"></div></td>
                            <td><div className="h-6 bg-base-300 rounded w-24"></div></td>
                        </tr>
                        ))
                    ) : displayedProblems.length > 0 ? (
                        displayedProblems.map((problem) => {
                        const isSolved = solvedProblems.some(sp => sp._id === problem._id);
                        
                        return (
                            <tr key={problem._id} className="hover">
                            <td className="text-center">
                                {isSolved ? (
                                <CheckCircle className="w-5 h-5 text-success mx-auto" />
                                ) : (
                                <div className="w-5 h-5 rounded-full border-2 border-base-300 mx-auto"></div>
                                )}
                            </td>
                            <td>
                                <NavLink
                                to={`/problem/${problem._id}`}
                                className="link link-hover font-medium hover:link-primary"
                                >
                                {problem.title}
                                </NavLink>
                            </td>
                            <td>
                                <span className={`font-semibold ${getDifficultyColor(problem.difficulty)}`}>
                                {problem.difficulty}
                                </span>
                            </td>
                            <td>
                                <span className="badge badge-outline badge-sm">
                                {problem.tags}
                                </span>
                            </td>
                            </tr>
                        );
                        })
                    ) : (
                        <tr>
                        <td colSpan="4" className="text-center py-12">
                            <div className="flex flex-col items-center gap-4">
                            <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center">
                                <Search className="w-10 h-10 text-base-content/40" />
                            </div>
                            <div>
                                <p className="font-semibold text-lg">No problems found</p>
                                <p className="text-base-content/60 mt-1">Try adjusting your filters or search term</p>
                            </div>
                            </div>
                        </td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </div>
            </div>
            
            {/* Table Footer */}
            {!loading && displayedProblems.length > 0 && (
                <div className="px-6 py-4 border-t border-base-300">
                <p className="text-sm text-base-content/70">
                    Showing {displayedProblems.length} of {allProblems.length} problems
                </p>
                </div>
            )}
            </div>

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-base-300">
            <p className="text-center text-sm text-base-content/70">
                © {new Date().getFullYear()} SolveForge. All rights reserved.
            </p>
            </div>
        </div>
        </div>
    );
}

export default Homepage;