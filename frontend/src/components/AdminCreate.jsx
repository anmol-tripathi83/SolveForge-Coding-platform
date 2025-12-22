import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate } from 'react-router';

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

    return (
        <div className="container mx-auto p-6 max-w-6xl">
            <h1 className="text-3xl font-bold mb-6">Create New Problem</h1>
        
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Basic Information */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
                    <div className="space-y-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text font-medium">Title</span>
                            </label>
                            <input
                                {...register('title')}
                                className={`input input-bordered w-full ${errors.title ? 'input-error' : ''}`}
                                placeholder="Enter problem title"
                            />
                            {errors.title && (
                                <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
                            )}
                        </div>

                        <div className="form-control">
                            <label className="label">
                                <span className="label-text font-medium">Description</span>
                            </label>
                            <textarea
                                {...register('description')}
                                className={`textarea textarea-bordered w-full h-48 ${errors.description ? 'textarea-error' : ''}`}
                                placeholder="Enter problem description with examples and constraints"
                            />
                            {errors.description && (
                                <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium">Difficulty</span>
                                </label>
                                <select
                                    {...register('difficulty')}
                                    className={`select select-bordered w-full ${errors.difficulty ? 'select-error' : ''}`}
                                >
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>
                                {errors.difficulty && (
                                    <p className="text-red-500 text-sm mt-1">{errors.difficulty.message}</p>
                                )}
                            </div>

                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium">Tag</span>
                                </label>
                                <select
                                    {...register('tags')}
                                    className={`select select-bordered w-full ${errors.tags ? 'select-error' : ''}`}
                                >
                                    <option value="array">Array</option>
                                    <option value="maths">Maths</option>
                                    <option value="graph">Graph</option>
                                    <option value="dp">Dynamic Programming</option>
                                </select>
                                {errors.tags && (
                                    <p className="text-red-500 text-sm mt-1">{errors.tags.message}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Test Cases */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h2 className="text-xl font-semibold mb-4">Test Cases</h2>
                    
                    {/* Visible Test Cases */}
                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-medium text-lg">Visible Test Cases</h3>
                            <button
                                type="button"
                                onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                                className="btn btn-sm btn-primary"
                            >
                                + Add Visible Case
                            </button>
                        </div>
                        
                        {visibleFields.map((field, index) => (
                            <div key={field.id} className="border border-gray-300 p-4 rounded-lg space-y-3 bg-gray-50">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-medium">Test Case {index + 1}</h4>
                                    {visibleFields.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeVisible(index)}
                                            className="btn btn-xs btn-error"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                
                                <div className="space-y-2">
                                    <div>
                                        <label className="label-text text-sm">Input</label>
                                        <input
                                            {...register(`visibleTestCases.${index}.input`)}
                                            placeholder="e.g., nums = [1,2,3], target = 4"
                                            className="input input-bordered w-full"
                                        />
                                        {errors.visibleTestCases?.[index]?.input && (
                                            <p className="text-red-500 text-sm mt-1">{errors.visibleTestCases[index].input.message}</p>
                                        )}
                                    </div>
                                    
                                    <div>
                                        <label className="label-text text-sm">Output</label>
                                        <input
                                            {...register(`visibleTestCases.${index}.output`)}
                                            placeholder="e.g., [0,1]"
                                            className="input input-bordered w-full"
                                        />
                                        {errors.visibleTestCases?.[index]?.output && (
                                            <p className="text-red-500 text-sm mt-1">{errors.visibleTestCases[index].output.message}</p>
                                        )}
                                    </div>
                                    
                                    <div>
                                        <label className="label-text text-sm">Explanation (Optional)</label>
                                        <textarea
                                            {...register(`visibleTestCases.${index}.explanation`)}
                                            placeholder="Explain the test case..."
                                            className="textarea textarea-bordered w-full"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                        {errors.visibleTestCases && typeof errors.visibleTestCases.message === 'string' && (
                            <p className="text-red-500 text-sm mt-1">{errors.visibleTestCases.message}</p>
                        )}
                    </div>

                    {/* Hidden Test Cases */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-medium text-lg">Hidden Test Cases</h3>
                            <button
                                type="button"
                                onClick={() => appendHidden({ input: '', output: '' })}
                                className="btn btn-sm btn-primary"
                            >
                                + Add Hidden Case
                            </button>
                        </div>
                        
                        {hiddenFields.map((field, index) => (
                            <div key={field.id} className="border border-gray-300 p-4 rounded-lg space-y-3 bg-gray-50">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-medium">Hidden Test {index + 1}</h4>
                                    {hiddenFields.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeHidden(index)}
                                            className="btn btn-xs btn-error"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                
                                <div className="space-y-2">
                                    <div>
                                        <label className="label-text text-sm">Input</label>
                                        <input
                                            {...register(`hiddenTestCases.${index}.input`)}
                                            placeholder="Input for hidden test case"
                                            className="input input-bordered w-full"
                                        />
                                        {errors.hiddenTestCases?.[index]?.input && (
                                            <p className="text-red-500 text-sm mt-1">{errors.hiddenTestCases[index].input.message}</p>
                                        )}
                                    </div>
                                    
                                    <div>
                                        <label className="label-text text-sm">Output</label>
                                        <input
                                            {...register(`hiddenTestCases.${index}.output`)}
                                            placeholder="Expected output"
                                            className="input input-bordered w-full"
                                        />
                                        {errors.hiddenTestCases?.[index]?.output && (
                                            <p className="text-red-500 text-sm mt-1">{errors.hiddenTestCases[index].output.message}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {errors.hiddenTestCases && typeof errors.hiddenTestCases.message === 'string' && (
                            <p className="text-red-500 text-sm mt-1">{errors.hiddenTestCases.message}</p>
                        )}
                    </div>
                </div>

                {/* Code Templates */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h2 className="text-xl font-semibold mb-4">Code Templates</h2>
                    
                    <div className="space-y-6">
                        {/* C++ */}
                        <div className="space-y-3">
                            <h3 className="font-medium text-lg">C++</h3>
                            
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium">Initial Code (Template)</span>
                                </label>
                                <textarea
                                    {...register(`startCode.0.initialCode`)}
                                    className="textarea textarea-bordered w-full font-mono h-40"
                                    placeholder="// C++ starting code template"
                                />
                                {errors.startCode?.[0]?.initialCode && (
                                    <p className="text-red-500 text-sm mt-1">{errors.startCode[0].initialCode.message}</p>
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
                                    <p className="text-red-500 text-sm mt-1">{errors.referenceSolution[0].completeCode.message}</p>
                                )}
                            </div>
                        </div>

                        {/* Java */}
                        <div className="space-y-3">
                            <h3 className="font-medium text-lg">Java</h3>
                            
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium">Initial Code (Template)</span>
                                </label>
                                <textarea
                                    {...register(`startCode.1.initialCode`)}
                                    className="textarea textarea-bordered w-full font-mono h-40"
                                    placeholder="// Java starting code template"
                                />
                                {errors.startCode?.[1]?.initialCode && (
                                    <p className="text-red-500 text-sm mt-1">{errors.startCode[1].initialCode.message}</p>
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
                                    <p className="text-red-500 text-sm mt-1">{errors.referenceSolution[1].completeCode.message}</p>
                                )}
                            </div>
                        </div>

                        {/* JavaScript */}
                        <div className="space-y-3">
                            <h3 className="font-medium text-lg">JavaScript</h3>
                            
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium">Initial Code (Template)</span>
                                </label>
                                <textarea
                                    {...register(`startCode.2.initialCode`)}
                                    className="textarea textarea-bordered w-full font-mono h-40"
                                    placeholder="// JavaScript starting code template"
                                />
                                {errors.startCode?.[2]?.initialCode && (
                                    <p className="text-red-500 text-sm mt-1">{errors.startCode[2].initialCode.message}</p>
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
                                    <p className="text-red-500 text-sm mt-1">{errors.referenceSolution[2].completeCode.message}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end space-x-4">
                    <button 
                        type="button" 
                        onClick={() => navigate(-1)}
                        className="btn btn-outline"
                    >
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
                                Creating...
                            </>
                        ) : (
                            'Create Problem'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AdminCreate;