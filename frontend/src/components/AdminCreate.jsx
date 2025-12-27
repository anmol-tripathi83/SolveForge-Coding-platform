import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate } from 'react-router';
import { 
  Plus, Trash2, Code, FileText, Tag, Zap, 
  Play, Eye, EyeOff, Save, ArrowLeft, 
  Cpu, Coffee, Terminal, AlertCircle, HelpCircle, FileCode
} from 'lucide-react';
import Navbar from "./Navbar";

// Zod schema matching the problem schema
const problemSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().min(1, 'Description is required'),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    tags: z.enum(['array', 'maths', 'graph', 'dp']),
    visibleTestCases: z.array(
        z.object({
            input: z.string().min(1, 'Input is required'),
            output: z.string().min(1, 'Output is required'),
            explanation: z.string().optional() // Made optional
        })
    ).min(1, 'At least one visible test case required'),
    hiddenTestCases: z.array(
        z.object({
            input: z.string().min(1, 'Input is required'),
            output: z.string().min(1, 'Output is required')
        })
    ).min(1, 'At least one hidden test case required'),
    startCode: z.array(
        z.object({
            language: z.enum(['cpp', 'java', 'javascript']),
            initialCode: z.string().min(1, 'Initial code is required')
        })
    ).min(1, 'At least one start code required'),
    referenceSolution: z.array(
        z.object({
            language: z.enum(['cpp', 'java', 'javascript']),
            completeCode: z.string().min(1, 'Complete code is required')
        })
    ).min(1, 'At least one reference solution required')
});

function AdminCreate() {
    const navigate = useNavigate();
    const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(problemSchema),
        defaultValues: {
            title: '',
            description: '',
            difficulty: 'easy',
            tags: 'array',
            visibleTestCases: [{ input: '', output: '', explanation: '' }],
            hiddenTestCases: [{ input: '', output: '' }],
            startCode: [
                { language: 'cpp', initialCode: '// C++ starting code here' }, // Changed from 'C++'
                { language: 'java', initialCode: '// Java starting code here' },
                { language: 'javascript', initialCode: '// JavaScript starting code here' }
            ],
            referenceSolution: [
                { language: 'cpp', completeCode: '// C++ solution here' }, // Changed from 'C++'
                { language: 'java', completeCode: '// Java solution here' },
                { language: 'javascript', completeCode: '// JavaScript solution here' }
            ]
        }
    });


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

    const onSubmit = async (data) => {
        console.log("Submitting data:", data);
        try {
            // Format the data properly
            const formattedData = {
                ...data,
                // Ensure arrays are properly structured
                visibleTestCases: data.visibleTestCases.map(testCase => ({
                    ...testCase,
                    explanation: testCase.explanation || ""
                })),
                // Log to see what's being sent
                createdAt: new Date().toISOString()
            };
            
            console.log("Formatted data for API:", formattedData);
            
            const response = await axiosClient.post('/problem/create', formattedData);
            console.log("API Response:", response);
            
            if (response.status === 201 || response.status === 200) {
                alert('Problem created successfully!');
                navigate('/admin'); // Navigate to admin page or problem list
            }
        } catch (error) {
            console.error("Full error details:", error);
            const errorMessage = error.response?.data?.message || 
                               error.response?.data?.error ||
                               error.message ||
                               'Failed to create problem';
            alert(`Error: ${errorMessage}`);
        }
    };

    const difficultyColors = {
        easy: 'badge-success',
        medium: 'badge-warning',
        hard: 'badge-error'
    };

    return (
        <div>
            <Navbar/>
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            {/* Header */}
            <div className="mb-8">
                <button 
                    onClick={() => navigate(-1)}
                    className="btn btn-ghost btn-sm mb-4"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </button>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3">
                            <FileCode className="w-8 h-8 text-primary" />
                            Create New Problem
                        </h1>
                        <p className="text-base-content/70 mt-2">
                            Add a new coding challenge to the platform
                        </p>
                    </div>
                    <div className="badge badge-lg badge-outline">
                        <Code className="w-4 h-4 mr-2" />
                        Admin Panel
                    </div>
                </div>
            </div>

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
                                                className={`join-item btn ${difficultyColors[level]} btn-sm`}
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
                                                        <HelpCircle className="w-4 h-4" />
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

                        {/* Hidden Test Cases */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <EyeOff className="w-5 h-5 text-warning" />
                                    <h3 className="font-semibold text-lg">Hidden Test Cases</h3>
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
                                                {hiddenFields.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeHidden(index)}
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
                                                        {...register(`hiddenTestCases.${index}.input`)}
                                                        placeholder="Input for hidden test case"
                                                        className="textarea textarea-bordered w-full font-mono"
                                                        rows="2"
                                                    />
                                                    {errors.hiddenTestCases?.[index]?.input && (
                                                        <p className="text-error text-sm mt-1">{errors.hiddenTestCases[index].input.message}</p>
                                                    )}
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
                                                    {errors.hiddenTestCases?.[index]?.output && (
                                                        <p className="text-error text-sm mt-1">{errors.hiddenTestCases[index].output.message}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {errors.hiddenTestCases && typeof errors.hiddenTestCases.message === 'string' && (
                                    <div className="alert alert-error mt-4">
                                        <AlertCircle className="w-5 h-5" />
                                        <span>{errors.hiddenTestCases.message}</span>
                                    </div>
                                )}
                            </div>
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
                            {/* C++ */}
                            <div className="card bg-base-200 border border-base-300">
                                <div className="card-body p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <Cpu className="w-5 h-5 text-blue-500" />
                                        <h3 className="font-semibold text-lg">C++</h3>
                                        <div className="badge badge-outline badge-sm">
                                            OOP Language
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-medium">Initial Code Template</span>
                                            </label>
                                            <textarea
                                                {...register(`startCode.0.initialCode`)}
                                                className="textarea textarea-bordered w-full font-mono h-40"
                                                placeholder="// C++ starting code template"
                                            />
                                            {errors.startCode?.[0]?.initialCode && (
                                                <p className="text-error text-sm mt-2">{errors.startCode[0].initialCode.message}</p>
                                            )}
                                        </div>
                                        
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-medium">Reference Solution</span>
                                            </label>
                                            <textarea
                                                {...register(`referenceSolution.0.completeCode`)}
                                                className="textarea textarea-bordered w-full font-mono h-40"
                                                placeholder="// Complete C++ solution"
                                            />
                                            {errors.referenceSolution?.[0]?.completeCode && (
                                                <p className="text-error text-sm mt-2">{errors.referenceSolution[0].completeCode.message}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Java */}
                            <div className="card bg-base-200 border border-base-300">
                                <div className="card-body p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <Coffee className="w-5 h-5 text-orange-500" />
                                        <h3 className="font-semibold text-lg">Java</h3>
                                        <div className="badge badge-outline badge-sm">
                                            Platform Independent
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-medium">Initial Code Template</span>
                                            </label>
                                            <textarea
                                                {...register(`startCode.1.initialCode`)}
                                                className="textarea textarea-bordered w-full font-mono h-40"
                                                placeholder="// Java starting code template"
                                            />
                                            {errors.startCode?.[1]?.initialCode && (
                                                <p className="text-error text-sm mt-2">{errors.startCode[1].initialCode.message}</p>
                                            )}
                                        </div>
                                        
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-medium">Reference Solution</span>
                                            </label>
                                            <textarea
                                                {...register(`referenceSolution.1.completeCode`)}
                                                className="textarea textarea-bordered w-full font-mono h-40"
                                                placeholder="// Complete Java solution"
                                            />
                                            {errors.referenceSolution?.[1]?.completeCode && (
                                                <p className="text-error text-sm mt-2">{errors.referenceSolution[1].completeCode.message}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* JavaScript */}
                            <div className="card bg-base-200 border border-base-300">
                                <div className="card-body p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <Code className="w-5 h-5 text-yellow-500" />
                                        <h3 className="font-semibold text-lg">JavaScript</h3>
                                        <div className="badge badge-outline badge-sm">
                                            Browser Compatible
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-medium">Initial Code Template</span>
                                            </label>
                                            <textarea
                                                {...register(`startCode.2.initialCode`)}
                                                className="textarea textarea-bordered w-full font-mono h-40"
                                                placeholder="// JavaScript starting code template"
                                            />
                                            {errors.startCode?.[2]?.initialCode && (
                                                <p className="text-error text-sm mt-2">{errors.startCode[2].initialCode.message}</p>
                                            )}
                                        </div>
                                        
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-medium">Reference Solution</span>
                                            </label>
                                            <textarea
                                                {...register(`referenceSolution.2.completeCode`)}
                                                className="textarea textarea-bordered w-full font-mono h-40"
                                                placeholder="// Complete JavaScript solution"
                                            />
                                            {errors.referenceSolution?.[2]?.completeCode && (
                                                <p className="text-error text-sm mt-2">{errors.referenceSolution[2].completeCode.message}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="sticky bottom-6 bg-base-100/80 backdrop-blur-sm p-4 rounded-xl border border-base-300 shadow-lg">
                    <div className="flex justify-between items-center">
                        <div className="text-sm text-base-content/70">
                            Fill all required fields to create problem
                        </div>
                        <div className="flex gap-3">
                            <button 
                                type="button" 
                                onClick={() => navigate(-1)}
                                className="btn btn-outline"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="loading loading-spinner"></span>
                                        Creating Problem...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        Create Problem
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
        </div>
    );
}

export default AdminCreate;