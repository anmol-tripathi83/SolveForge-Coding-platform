import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import SearchBar from './SearchBar';
import Navbar from './Navbar';
import {
    Edit, Search, RefreshCw,
    CheckCircle, AlertCircle, FileText,
    Save, X, Code, Tag, Zap, Plus, Trash2,
    Play, Eye, EyeOff, ArrowLeft, Terminal,
    Cpu, Coffee, Loader2, Hash,
    Eye as EyeIcon, FileCode
} from 'lucide-react';

// Zod schema matching the problem schema - UPDATED based on your data structure
const problemSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().min(1, 'Description is required'),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    tags: z.enum(['array', 'maths', 'graph', 'dp']),
    visibleTestCases: z.array(
        z.object({
        input: z.string().min(1, 'Input is required'),
        output: z.string().min(1, 'Output is required'),
        explanation: z.string().optional()
        })
    ).min(1, 'At least one visible test case required'),
    hiddenTestCases: z.array(
        z.object({
        input: z.string(),
        output: z.string()
        })
    ).optional().default([]),
    startCode: z.array(
        z.object({
        language: z.string(),
        initialCode: z.string()
        })
    ),
    referenceSolution: z.array(
        z.object({
        language: z.string(),
        completeCode: z.string()
        })
    )
});

const AdminUpdate = () => {
  // State for problems list
    const [problems, setProblems] = useState([]);
    const [filteredProblems, setFilteredProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedProblem, setSelectedProblem] = useState(null);
    const [updateSuccess, setUpdateSuccess] = useState(false);
    const [fetchingProblem, setFetchingProblem] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    // React Hook Form
    const { 
        register, 
        control, 
        handleSubmit, 
        formState: { errors, isSubmitting }, 
        reset,
        setValue,
        watch 
    } = useForm({
        resolver: zodResolver(problemSchema),
        defaultValues: {
        title: '',
        description: '',
        difficulty: 'easy',
        tags: 'array',
        visibleTestCases: [{ input: '', output: '', explanation: '' }],
        hiddenTestCases: [],
        startCode: [],
        referenceSolution: []
        }
    });

    // Field arrays for dynamic form fields
    const {
        fields: visibleFields,
        append: appendVisible,
        remove: removeVisible
    } = useFieldArray({
        control,
        name: 'visibleTestCases'
    });

    const {
        fields: hiddenFields,
        append: appendHidden,
        remove: removeHidden
    } = useFieldArray({
        control,
        name: 'hiddenTestCases'
    });

    // Fetch all problems on component mount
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
            setError('Failed to fetch problems. Please try again.');
            console.error('Error fetching problems:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProblemDetails = async (problemId) => {
        try {
            setFetchingProblem(true);
            console.log(`Fetching problem details for ID: ${problemId}`);
            const { data } = await axiosClient.get(`/problem/problemById/${problemId}`);
            console.log("Problem details fetched:", data);
        
            // Map the data to form structure - CRITICAL FIX HERE
            const formData = {
                title: data.title || '',
                description: data.description || '',
                difficulty: data.difficulty || 'easy',
                tags: data.tags || 'array',
                visibleTestCases: data.visibleTestCases || [{ input: '', output: '', explanation: '' }],
                hiddenTestCases: data.hiddenTestCases || [],
                startCode: data.startCode || [],
                referenceSolution: data.referenceSolution || []
            };

            console.log("Form data prepared:", formData);
            
            // Reset form with new data
            reset(formData);
            setSelectedProblem(data);
            setError(null);
        } catch (err) {
            console.error("Error fetching problem details:", err);
            setError('Failed to fetch problem details. Please try again.');
        } finally {
            setFetchingProblem(false);
        }
    };

    const handleSearchResults = (searchResults) => {
        setFilteredProblems(searchResults);
    };

    const handleSelectProblem = (problem) => {
        setSelectedProblem(problem);
        setUpdateSuccess(false);
        setError(null);
        fetchProblemDetails(problem._id);
    };

    const onSubmit = async (data) => {
        console.log("Form submission started");
        
        if (!selectedProblem) {
            console.error("No problem selected");
            return;
        }

        try {
        setIsUpdating(true);
        setError(null);
        
        // Format the data exactly as your backend expects
        const formattedData = {
            title: data.title,
            description: data.description,
            difficulty: data.difficulty,
            tags: data.tags,
            visibleTestCases: data.visibleTestCases.map(testCase => ({
            ...testCase,
            explanation: testCase.explanation || ""
            })),
            hiddenTestCases: data.hiddenTestCases.filter(tc => 
            tc.input.trim() !== '' && tc.output.trim() !== ''
            ),
            startCode: data.startCode,
            referenceSolution: data.referenceSolution
        };

        console.log("Sending update data:", formattedData);
        
        const response = await axiosClient.put(
            `/problem/update/${selectedProblem._id}`, 
            formattedData
        );
        
        console.log("API Response:", response.data);
        
        if (response.status === 200 && response.data.message) {
            setUpdateSuccess(true);
            
            // Update the problem in local state
            const updatedProblems = problems.map(p => 
            p._id === selectedProblem._id 
                ? { ...p, ...formattedData }
                : p
            );
            
            setProblems(updatedProblems);
            setFilteredProblems(updatedProblems);
            
            // Reset after 3 seconds
            setTimeout(() => {
            setUpdateSuccess(false);
            setSelectedProblem(null);
            reset();
            }, 3000);
            
        }
        } catch (error) {
            console.error("Update error:", error);
            
            let errorMessage = 'Failed to update problem';
            if (error.response?.data) {
                errorMessage = error.response.data.message || JSON.stringify(error.response.data);
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            setError(`Error: ${errorMessage}`);
            
            setTimeout(() => {
                setError(null);
            }, 5000);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleCancel = () => {
        setSelectedProblem(null);
        setUpdateSuccess(false);
        setError(null);
        reset();
    };

    // Get difficulty color
    const getDifficultyColor = (difficulty) => {
        if (!difficulty) return 'badge-neutral';
        switch (difficulty.toLowerCase()) {
            case 'easy': return 'badge-success';
            case 'medium': return 'badge-warning';
            case 'hard': return 'badge-error';
            default: return 'badge-neutral';
        }
    };

    // Get difficulty text
    const getDifficultyText = (difficulty) => {
        if (!difficulty) return 'Unknown';
        return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    };

    // Get language icon
    const getLanguageIcon = (language) => {
        switch (language?.toLowerCase()) {
        case 'cpp': return <Cpu className="w-5 h-5 text-blue-500" />;
        case 'java': return <Coffee className="w-5 h-5 text-orange-500" />;
        case 'javascript': return <Code className="w-5 h-5 text-yellow-500" />;
        case 'python': return <FileCode className="w-5 h-5 text-green-500" />;
        default: return <Terminal className="w-5 h-5 text-gray-500" />;
        }
    };

    // Loading state
    if (loading) {
        return (
        <div>
            <Navbar />
            <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-base-content/70">Loading problems...</p>
            </div>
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
                <div className="p-3 rounded-xl bg-warning/20">
                    <Edit className="w-8 h-8 text-warning" />
                </div>
                Update Problems
                </h1>
                <p className="text-base-content/70 mt-2">
                Search for problems and update their details. All fields are pre-filled for editing.
                </p>
            </div>
            
            <div className="flex items-center gap-2">
                <div className="badge badge-lg badge-outline">
                <FileText className="w-4 h-4 mr-1" />
                {problems.length} problems
                </div>
                {selectedProblem && (
                <button
                    className="btn btn-ghost btn-sm gap-2"
                    onClick={handleCancel}
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to List
                </button>
                )}
            </div>
            </div>

            {/* Error Display */}
            {error && (
            <div className="alert alert-error shadow-lg">
                <AlertCircle className="w-6 h-6" />
                <div>
                <h3 className="font-bold">Error</h3>
                <div className="text-sm">{error}</div>
                </div>
                <button 
                className="btn btn-sm btn-ghost"
                onClick={() => setError(null)}
                >
                Dismiss
                </button>
            </div>
            )}

            {/* Main Content */}
            {selectedProblem ? (
            fetchingProblem ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-base-content/70">Loading problem details...</p>
                </div>
            ) : (
                <div className="space-y-6">
                {/* Success Message */}
                {updateSuccess && (
                    <div className="alert alert-success shadow-lg">
                    <CheckCircle className="w-6 h-6" />
                    <div>
                        <h3 className="font-bold">Update Successful!</h3>
                        <div className="text-sm">Problem "{watch('title')}" has been updated.</div>
                    </div>
                    </div>
                )}

                {/* Problem Info Card */}
                <div className="card bg-base-200 border border-base-300">
                    <div className="card-body p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center">
                            <Hash className="w-6 h-6 text-warning" />
                        </div>
                        <div>
                            <div className="font-bold">Problem ID: {selectedProblem._id}</div>
                            <div className="text-sm text-base-content/70">
                            Last updated: {new Date(selectedProblem.updatedAt || Date.now()).toLocaleDateString()}
                            </div>
                        </div>
                        </div>
                        <div className={`badge badge-lg gap-1.5 ${getDifficultyColor(watch('difficulty'))}`}>
                        {getDifficultyText(watch('difficulty'))}
                        </div>
                    </div>
                    </div>
                </div>

                {/* Update Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                    {/* Basic Information Card */}
                    <div className="card bg-base-100 shadow-lg border border-base-300">
                    <div className="card-body">
                        <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <FileText className="w-6 h-6 text-primary" />
                        </div>
                        <h2 className="card-title text-xl">Basic Information</h2>
                        </div>
                        
                        <div className="space-y-6">
                        <div className="form-control">
                            <label className="label">
                            <span className="label-text font-semibold flex items-center gap-2">
                                <span>Title</span>
                                {errors.title && <AlertCircle className="w-4 h-4 text-error" />}
                            </span>
                            </label>
                            <input
                            {...register('title')}
                            className={`input input-bordered w-full ${errors.title ? 'input-error' : ''}`}
                            placeholder="Enter problem title"
                            />
                            {errors.title && (
                            <p className="text-error text-sm mt-2 flex items-center gap-1">
                                <AlertCircle className="w-4 h-4" />
                                {errors.title.message}
                            </p>
                            )}
                        </div>

                        <div className="form-control">
                            <label className="label">
                            <span className="label-text font-semibold flex items-center gap-2">
                                <span>Description</span>
                                {errors.description && <AlertCircle className="w-4 h-4 text-error" />}
                            </span>
                            </label>
                            <textarea
                            {...register('description')}
                            className={`textarea textarea-bordered w-full h-48 ${errors.description ? 'textarea-error' : ''}`}
                            placeholder="Enter problem description with examples and constraints..."
                            />
                            {errors.description && (
                            <p className="text-error text-sm mt-2 flex items-center gap-1">
                                <AlertCircle className="w-4 h-4" />
                                {errors.description.message}
                            </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="form-control">
                            <label className="label">
                                <span className="label-text font-semibold flex items-center gap-2">
                                <Zap className="w-4 h-4" />
                                Difficulty
                                </span>
                            </label>
                            <div className="join">
                                {['easy', 'medium', 'hard'].map((level) => (
                                <input
                                    key={level}
                                    type="radio"
                                    value={level}
                                    {...register('difficulty')}
                                    className={`join-item btn ${getDifficultyColor(level)} btn-sm`}
                                    aria-label={level}
                                />
                                ))}
                            </div>
                            {errors.difficulty && (
                                <p className="text-error text-sm mt-2">{errors.difficulty.message}</p>
                            )}
                            </div>

                            <div className="form-control">
                            <label className="label">
                                <span className="label-text font-semibold flex items-center gap-2">
                                <Tag className="w-4 h-4" />
                                Tag
                                </span>
                            </label>
                            <select
                                {...register('tags')}
                                className="select select-bordered w-full"
                            >
                                <option value="array">Array</option>
                                <option value="maths">Maths</option>
                                <option value="graph">Graph</option>
                                <option value="dp">Dynamic Programming</option>
                            </select>
                            {errors.tags && (
                                <p className="text-error text-sm mt-2">{errors.tags.message}</p>
                            )}
                            </div>
                        </div>
                        </div>
                    </div>
                    </div>

                    {/* Test Cases Card */}
                    <div className="card bg-base-100 shadow-lg border border-base-300">
                    <div className="card-body">
                        <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-secondary/10">
                            <Play className="w-6 h-6 text-secondary" />
                        </div>
                        <h2 className="card-title text-xl">Test Cases</h2>
                        </div>
                        
                        {/* Visible Test Cases */}
                        <div className="mb-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                            <Eye className="w-5 h-5 text-success" />
                            <h3 className="font-semibold text-lg">Visible Test Cases</h3>
                            <div className="badge badge-success badge-sm">
                                {visibleFields.length} cases
                            </div>
                            </div>
                            <button
                            type="button"
                            onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                            className="btn btn-primary btn-sm"
                            >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Visible Case
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            {visibleFields.map((field, index) => (
                            <div key={field.id} className="card bg-base-200 border border-base-300">
                                <div className="card-body p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-2">
                                    <div className="badge badge-neutral">
                                        Test Case {index + 1}
                                    </div>
                                    {index === 0 && (
                                        <div className="badge badge-info badge-sm">
                                        Example
                                        </div>
                                    )}
                                    </div>
                                    {visibleFields.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeVisible(index)}
                                        className="btn btn-error btn-sm btn-square"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                    )}
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium">Input</span>
                                    </label>
                                    <textarea
                                        {...register(`visibleTestCases.${index}.input`)}
                                        placeholder="e.g., nums = [1,2,3], target = 4"
                                        className="textarea textarea-bordered w-full font-mono"
                                        rows="2"
                                    />
                                    {errors.visibleTestCases?.[index]?.input && (
                                        <p className="text-error text-sm mt-1">{errors.visibleTestCases[index].input.message}</p>
                                    )}
                                    </div>
                                    
                                    <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium">Output</span>
                                    </label>
                                    <textarea
                                        {...register(`visibleTestCases.${index}.output`)}
                                        placeholder="e.g., [0,1]"
                                        className="textarea textarea-bordered w-full font-mono"
                                        rows="2"
                                    />
                                    {errors.visibleTestCases?.[index]?.output && (
                                        <p className="text-error text-sm mt-1">{errors.visibleTestCases[index].output.message}</p>
                                    )}
                                    </div>
                                </div>
                                
                                <div className="form-control mt-4">
                                    <label className="label">
                                    <span className="label-text font-medium flex items-center gap-2">
                                        <EyeIcon className="w-4 h-4" />
                                        Explanation (Optional)
                                    </span>
                                    </label>
                                    <textarea
                                    {...register(`visibleTestCases.${index}.explanation`)}
                                    placeholder="Explain the test case to help users understand..."
                                    className="textarea textarea-bordered w-full"
                                    rows="2"
                                    />
                                </div>
                                </div>
                            </div>
                            ))}
                            {errors.visibleTestCases && typeof errors.visibleTestCases.message === 'string' && (
                            <div className="alert alert-error mt-4">
                                <AlertCircle className="w-5 h-5" />
                                <span>{errors.visibleTestCases.message}</span>
                            </div>
                            )}
                        </div>
                        </div>

                        {/* Hidden Test Cases - OPTIONAL */}
                        <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                            <EyeOff className="w-5 h-5 text-warning" />
                            <h3 className="font-semibold text-lg">Hidden Test Cases (Optional)</h3>
                            <div className="badge badge-warning badge-sm">
                                {hiddenFields.length} cases
                            </div>
                            </div>
                            <button
                            type="button"
                            onClick={() => appendHidden({ input: '', output: '' })}
                            className="btn btn-warning btn-sm"
                            >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Hidden Case
                            </button>
                        </div>
                        
                        {hiddenFields.length === 0 ? (
                            <div className="alert alert-info">
                            <EyeOff className="w-5 h-5" />
                            <div>
                                <h4 className="font-semibold">No Hidden Test Cases</h4>
                                <p className="text-sm">These are optional. Add if you want to test user submissions with hidden test cases.</p>
                            </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                            {hiddenFields.map((field, index) => (
                                <div key={field.id} className="card bg-base-200 border border-base-300">
                                <div className="card-body p-4">
                                    <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="badge badge-neutral">
                                        Hidden Test {index + 1}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeHidden(index)}
                                        className="btn btn-error btn-sm btn-square"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                        <span className="label-text font-medium">Input</span>
                                        </label>
                                        <textarea
                                        {...register(`hiddenTestCases.${index}.input`)}
                                        placeholder="Input for hidden test case"
                                        className="textarea textarea-bordered w-full font-mono"
                                        rows="2"
                                        />
                                    </div>
                                    
                                    <div className="form-control">
                                        <label className="label">
                                        <span className="label-text font-medium">Output</span>
                                        </label>
                                        <textarea
                                        {...register(`hiddenTestCases.${index}.output`)}
                                        placeholder="Expected output"
                                        className="textarea textarea-bordered w-full font-mono"
                                        rows="2"
                                        />
                                    </div>
                                    </div>
                                </div>
                                </div>
                            ))}
                            </div>
                        )}
                        </div>
                    </div>
                    </div>

                    {/* Code Templates Card */}
                    <div className="card bg-base-100 shadow-lg border border-base-300">
                    <div className="card-body">
                        <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-accent/10">
                            <Terminal className="w-6 h-6 text-accent" />
                        </div>
                        <h2 className="card-title text-xl">Code Templates</h2>
                        </div>
                        
                        <div className="space-y-8">
                        {/* Dynamic language sections based on actual data */}
                        {watch('startCode')?.map((code, index) => (
                            <div key={index} className="card bg-base-200 border border-base-300">
                            <div className="card-body p-6">
                                <div className="flex items-center gap-3 mb-4">
                                {getLanguageIcon(code.language)}
                                <h3 className="font-semibold text-lg">
                                    {code.language.charAt(0).toUpperCase() + code.language.slice(1)}
                                </h3>
                                <div className="badge badge-outline badge-sm">
                                    {code.language.toLowerCase() === 'cpp' && 'OOP Language'}
                                    {code.language.toLowerCase() === 'java' && 'Platform Independent'}
                                    {code.language.toLowerCase() === 'javascript' && 'Browser Compatible'}
                                    {code.language.toLowerCase() === 'python' && 'Easy Syntax'}
                                    {!['cpp', 'java', 'javascript', 'python'].includes(code.language.toLowerCase()) && 'Programming Language'}
                                </div>
                                </div>
                                
                                <div className="space-y-6">
                                <div className="form-control">
                                    <label className="label">
                                    <span className="label-text font-medium">Initial Code Template</span>
                                    </label>
                                    <textarea
                                    {...register(`startCode.${index}.initialCode`)}
                                    className="textarea textarea-bordered w-full font-mono h-40"
                                    placeholder={`// ${code.language} starting code template`}
                                    />
                                </div>
                                
                                <div className="form-control">
                                    <label className="label">
                                    <span className="label-text font-medium">Reference Solution</span>
                                    </label>
                                    <textarea
                                    {...register(`referenceSolution.${index}.completeCode`)}
                                    className="textarea textarea-bordered w-full font-mono h-40"
                                    placeholder={`// Complete ${code.language} solution`}
                                    />
                                </div>
                                </div>
                            </div>
                            </div>
                        ))}
                        
                        {/* Show message if no code templates */}
                        {(!watch('startCode') || watch('startCode').length === 0) && (
                            <div className="alert alert-warning">
                            <Terminal className="w-5 h-5" />
                            <div>
                                <h4 className="font-semibold">No Code Templates</h4>
                                <p className="text-sm">This problem doesn't have any code templates defined.</p>
                            </div>
                            </div>
                        )}
                        </div>
                    </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="sticky bottom-6 bg-base-100/80 backdrop-blur-sm p-4 rounded-xl border border-base-300 shadow-lg">
                    <div className="flex justify-between items-center">
                        <div className="text-sm text-base-content/70">
                        Edit the problem details and click Update to save changes
                        </div>
                        <div className="flex gap-3">
                        <button 
                            type="button" 
                            onClick={handleCancel}
                            className="btn btn-outline"
                            disabled={isUpdating}
                        >
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="btn btn-warning gap-2"
                            disabled={isUpdating || isSubmitting}
                        >
                            {isUpdating ? (
                            <>
                                <span className="loading loading-spinner loading-sm"></span>
                                Updating...
                            </>
                            ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Update Problem
                            </>
                            )}
                        </button>
                        </div>
                    </div>
                    </div>
                </form>
                </div>
            )
            ) : (
            /* Problem List View */
            <>
                {/* Search and Controls */}
                <div className="card bg-base-200 p-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                    <SearchBar 
                        problems={problems}
                        onSearchResults={handleSearchResults}
                        placeholder="Search problems to update..."
                        className="w-full"
                    />
                    </div>
                    
                    <div className="flex items-center gap-2">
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
                            <th className="font-semibold">#</th>
                            <th className="font-semibold">Problem</th>
                            <th className="font-semibold">Difficulty</th>
                            <th className="font-semibold">Tag</th>
                            <th className="font-semibold text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredProblems.length === 0 ? (
                            <tr>
                            <td colSpan="5">
                                <div className="flex flex-col items-center justify-center py-12">
                                <Search className="w-16 h-16 text-base-content/30 mb-4" />
                                <h3 className="text-xl font-bold mb-2">No Problems Found</h3>
                                <p className="text-base-content/70">
                                    {problems.length === 0 
                                    ? "No problems available to update."
                                    : "No problems match your search. Try a different search term."
                                    }
                                </p>
                                </div>
                            </td>
                            </tr>
                        ) : (
                            filteredProblems.map((problem, index) => (
                            <tr key={problem._id} className="hover">
                                <td className="font-mono">{index + 1}</td>
                                <td>
                                <div className="flex items-center gap-3">
                                    <div className="font-medium max-w-xs truncate">
                                    {problem.title}
                                    </div>
                                </div>
                                </td>
                                <td>
                                <div className={`badge ${getDifficultyColor(problem.difficulty)} gap-1.5`}>
                                    {getDifficultyText(problem.difficulty)}
                                </div>
                                </td>
                                <td>
                                <span className="badge badge-outline capitalize">
                                    {problem.tags || 'No Tag'}
                                </span>
                                </td>
                                <td>
                                <div className="flex justify-end gap-2">
                                    <button
                                    className="btn btn-warning btn-sm gap-2"
                                    onClick={() => handleSelectProblem(problem)}
                                    >
                                    <Edit className="w-4 h-4" />
                                    Update
                                    </button>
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
                        <div className="text-sm text-base-content/70">
                        Click "Update" to edit a problem
                        </div>
                    </div>
                    )}
                </div>
                </div>

                {/* Stats Footer */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="stat bg-base-200 rounded-lg">
                    <div className="stat-title">Total Problems</div>
                    <div className="stat-value text-2xl">{problems.length}</div>
                    <div className="stat-desc">Available for update</div>
                </div>
                
                <div className="stat bg-base-200 rounded-lg">
                    <div className="stat-title">Filtered</div>
                    <div className="stat-value text-2xl">{filteredProblems.length}</div>
                    <div className="stat-desc">Matching search</div>
                </div>
                
                <div className="stat bg-base-200 rounded-lg">
                    <div className="stat-title">Selected</div>
                    <div className="stat-value text-2xl">
                    {selectedProblem ? '1' : '0'}
                    </div>
                    <div className="stat-desc">For editing</div>
                </div>
                </div>
            </>
            )}
        </div>
        </div>
    );
};

export default AdminUpdate;