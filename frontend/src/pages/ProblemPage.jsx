import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useNavigate, useParams } from 'react-router';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory"
import ChatAI from '../components/ChatAI';
import Editorial from '../components/Editorial';
import {
  Code, FileText, BookOpen, ListCheck, MessageSquare, 
  Play, Send, CheckCircle, XCircle, Clock,
  Cpu, Zap, AlertCircle, Info,
  ArrowLeft
} from 'lucide-react';


const ProblemPage = () => {
    const [problem, setProblem] = useState(null);    // problem - actual problem data fetched from backend
    const [selectedLanguage, setSelectedLanguage] = useState('javascript');
    const [code, setCode] = useState('');    // written code on editor
    const [loading, setLoading] = useState(false);  
    const [runResult, setRunResult] = useState(null);     // store the run result
    const [submitResult, setSubmitResult] = useState(null);  // store the submit result
    const [activeLeftTab, setActiveLeftTab] = useState('description');  // help to switch tab on leftside
    const [activeRightTab, setActiveRightTab] = useState('code');  // help to switch tab on Rightside
    const editorRef = useRef(null);    // ref to editor value
    let {problemId}  = useParams();
    const navigate = useNavigate();


    // Fetch problem data by using problemId present at param
    useEffect(() => {
      const fetchProblem = async () => {
        setLoading(true);
        try {
          const response = await axiosClient.get(`/problem/problemById/${problemId}`);
          
          const initialCode = response.data.startCode.find(sc => sc.language.toLowerCase() === selectedLanguage.toLowerCase()).initialCode || "";

          setProblem(response.data); 
          

          setCode(initialCode);
          setLoading(false);
          
        } catch (error) {
          console.error('Error fetching problem:', error);
          setLoading(false);
          navigate("/login");   // to handle if user got unauthenticated then it should go to login page if it is auth then it go to home then can again open that problem
        }
      };

      fetchProblem();
    }, [problemId]);

    // Update code when language changes
    useEffect(() => {
      if (problem) {
        const initialCode = problem.startCode.find(sc => sc.language.toLowerCase() === selectedLanguage.toLowerCase())?.initialCode || '';
        setCode(initialCode) || "";
      }
    }, [selectedLanguage, problem]);

    // update editor value at code
    const handleEditorChange = (value) => {
      setCode(value || '');
    };

    // runs once when editorRef started pointed to editor value
    const handleEditorDidMount = (editor) => {
      editorRef.current = editor;
    };

    // language change tab
    const handleLanguageChange = (language) => {
      setSelectedLanguage(language);
    };

    const handleRun = async () => {
      setLoading(true);
      setRunResult(null);
      
      try {
        const response = await axiosClient.post(`/submission/run/${problemId}`, {
          code,
          language: selectedLanguage
        });

        setRunResult(response.data);
        setLoading(false);
        setActiveRightTab('testcase');
        
      } catch (error) {
        console.error('Error running code:', error);
        setRunResult({
          success: false,
          error: 'Internal server error'
        });
        setLoading(false);
        setActiveRightTab('testcase');
      }
    };

    const handleSubmitCode = async () => {
      setLoading(true);
      setSubmitResult(null);
      
      try {
          const response = await axiosClient.post(`/submission/submit/${problemId}`, {
          code:code,
          language: selectedLanguage
        });

        setSubmitResult(response.data);
        setLoading(false);
        setActiveRightTab('result');
        
      } catch (error) {
        console.error('Error submitting code:', error);
        setSubmitResult(null);
        setLoading(false);
        setActiveRightTab('result');
      }
    };

    const getLanguageForMonaco = (lang) => {
      switch (lang) {
        case 'javascript': return 'javascript';
        case 'java': return 'java';
        case 'cpp': return 'cpp';
        default: return 'javascript';
      }
    };

    const getDifficultyColor = (difficulty) => {
      switch (difficulty) {
        case 'easy': return 'text-green-500';
        case 'medium': return 'text-yellow-500';
        case 'hard': return 'text-red-500';
        default: return 'text-gray-500';
      }
    };

    if (loading && !problem) {
      return (
        <div className="flex justify-center items-center min-h-screen">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      );
    }

    return (
      <div className="h-screen flex flex-col lg:flex-row bg-base-100">
        {/* Left Panel */}
        <div className="lg:w-1/2 flex flex-col border-r border-base-300">
          {/* Left Panel Header */}
          <div className="border-b border-base-300 px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {/**Back button */}
                <div 
                  onClick={() => navigate(-1)}
                  className="btn btn-ghost btn-sm border-gray-500 rounded-1xl"
                >
                  <ArrowLeft className="w-4 h-4" />
                </div>
                <h1 className="text-2xl font-bold">{problem?.title || 'Loading...'}</h1>
                {problem && (
                  <div className={`badge badge-lg ${getDifficultyColor(problem.difficulty)}`}>
                    {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                  </div>
                )}
              </div>
              {problem && (
                <div className="flex gap-2">
                  <div className="badge badge-outline badge-lg">
                    {problem?.tags || 'No Tag'}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Left Tabs */}
          <div className="flex border-b border-base-300 bg-base-100 px-6">
            {[
              { key: 'description', icon: FileText, label: 'Description' },
              { key: 'editorial', icon: BookOpen, label: 'Editorial' },
              { key: 'solutions', icon: Code, label: 'Solutions' },
              { key: 'submissions', icon: ListCheck, label: 'Submissions' },
              { key: 'chatAI', icon: MessageSquare, label: 'ChatAI' }
            ].map((tab) => (
              <button
                key={tab.key}
                className={`flex items-center gap-2 px-4 py-3 font-medium transition-all ${activeLeftTab === tab.key ? 'text-primary border-b-2 border-primary' : 'text-base-content/70 hover:text-base-content'}`}
                onClick={() => setActiveLeftTab(tab.key)}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Left Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {problem && (
              <>
                {/* Description */}
                {activeLeftTab === 'description' && (
                  <div className="space-y-6">
                    <div className="prose prose-sm max-w-none">
                      <div className="text-base-content/90 leading-relaxed whitespace-pre-wrap">
                        {problem.description}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Info className="w-5 h-5" />
                        Examples
                      </h3>
                      <div className="space-y-4">
                        {problem.visibleTestCases.map((example, index) => (
                          <div key={index} className="card bg-base-200 border border-base-300">
                            <div className="card-body p-4">
                              <h4 className="font-semibold mb-3 text-base-content/90">
                                Example {index + 1}
                              </h4>
                              <div className="space-y-3">
                                <div>
                                  <div className="text-sm font-medium text-base-content/70 mb-1">Input:</div>
                                  <div className="font-mono text-sm bg-base-300 px-3 py-2 rounded">
                                    {example.input}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-base-content/70 mb-1">Output:</div>
                                  <div className="font-mono text-sm bg-base-300 px-3 py-2 rounded">
                                    {example.output}
                                  </div>
                                </div>
                                {example.explanation && (
                                  <div>
                                    <div className="text-sm font-medium text-base-content/70 mb-1">Explanation:</div>
                                    <div className="text-sm text-base-content/80">
                                      {example.explanation}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Editorial */}
                {activeLeftTab === 'editorial' && (
                  <div className="space-y-6">
                    <div className="text-center space-y-2">
                      {problem.secureUrl && (
                        <div className="text-sm text-base-content/70 flex items-center justify-center gap-2">
                          <Clock className="w-4 h-4" />
                          Duration: {problem.duration}
                        </div>
                      )}
                    </div>
                    {problem.secureUrl ? (
                      <Editorial 
                        secureUrl={problem.secureUrl} 
                        thumbnailUrl={problem.thumbnailUrl}
                        duration={problem.duration}
                      />
                    ) : (
                      <div className="card bg-base-200 border border-base-300">
                        <div className="card-body text-center py-12">
                          <BookOpen className="w-12 h-12 mx-auto text-base-content/40 mb-4" />
                          <p className="text-base-content/70">Video solution not available</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Solutions */}
                {activeLeftTab === 'solutions' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold">Solutions</h2>
                    {problem.referenceSolution?.length > 0 ? (
                      <div className="space-y-4">
                        {problem.referenceSolution.map((solution, index) => (
                          <div key={index} className="card border border-base-300">
                            <div className="card-body p-0">
                              <div className="flex items-center justify-between bg-base-200 px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <Code className="w-4 h-4" />
                                  <span className="font-semibold">{solution?.language}</span>
                                </div>
                              </div>
                              <pre className="p-4 text-sm overflow-x-auto bg-base-300">
                                <code>{solution?.completeCode}</code>
                              </pre>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="card bg-base-200 border border-base-300">
                        <div className="card-body text-center py-12">
                          <AlertCircle className="w-12 h-12 mx-auto text-base-content/40 mb-4" />
                          <p className="text-base-content/70">Solutions will be available after solving</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Submissions */}
                {activeLeftTab === 'submissions' && (
                  <div className="space-y-6">
                    <div className="bg-base-100 rounded-lg">
                      <SubmissionHistory problemId={problemId} />
                    </div>
                  </div>
                )}

                {/* ChatAI */}
                {activeLeftTab === 'chatAI' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold">Chat with AI</h2>
                    <div className="card border border-base-300">
                      <div className="card-body p-0">
                        <ChatAI problem={problem}/>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:w-1/2 flex flex-col">
          {/* Right Panel Header */}
          <div className="flex items-center justify-between border-b border-base-300 px-6 py-4">
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {['javascript', 'java', 'cpp'].map((lang) => (
                  <button
                    key={lang}
                    className={`btn btn-sm ${selectedLanguage === lang ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => handleLanguageChange(lang)}
                  >
                    {lang === 'cpp' ? 'C++' : lang === 'javascript' ? 'JavaScript' : 'Java'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Tabs */}
          <div className="flex border-b border-base-300 bg-base-100 px-6">
            {[
              { key: 'code', icon: Code, label: 'Code' },
              { key: 'testcase', icon: Play, label: 'Test Results' },
              { key: 'result', icon: Send, label: 'Result' }
            ].map((tab) => (
              <button
                key={tab.key}
                className={`flex items-center gap-2 px-4 py-3 font-medium transition-all ${activeRightTab === tab.key ? 'text-primary border-b-2 border-primary' : 'text-base-content/70 hover:text-base-content'}`}
                onClick={() => setActiveRightTab(tab.key)}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Right Content */}
          <div className="flex-1 flex flex-col">
            {/* Code Editor */}
            {activeRightTab === 'code' && (
              <div className="flex-1 flex flex-col">
                <div className="flex-1 relative">
                  <Editor
                    height="100%"
                    language={getLanguageForMonaco(selectedLanguage)}
                    value={code}
                    onChange={handleEditorChange}
                    onMount={handleEditorDidMount}
                    theme="vs-dark"
                    options={{
                      fontSize: 14,
                      minimap: { enabled: true },
                      scrollBeyondLastLine: true,
                      automaticLayout: true,
                      tabSize: 2,
                      insertSpaces: true,
                      wordWrap: 'on',
                      lineNumbers: 'on',
                      folding: true,
                      renderLineHighlight: 'all',
                      cursorStyle: 'line',
                      mouseWheelZoom: true,
                      padding: { top: 16 },
                    }}
                  />
                </div>

                {/* Action Buttons */}
                <div className="border-t border-base-300 p-4 bg-base-100">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-base-content/70">
                      {code.length} characters
                    </div>
                    <div className="flex gap-3">
                      <button
                        className={`btn btn-outline btn-sm ${loading ? 'loading' : ''}`}
                        onClick={handleRun}
                        disabled={loading}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Run
                      </button>
                      <button
                        className={`btn btn-primary btn-sm ${loading ? 'loading' : ''}`}
                        onClick={handleSubmitCode}
                        disabled={loading}
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Submit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Test Results */}
            {activeRightTab === 'testcase' && (
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Test Results</h3>
                    {runResult && (
                      <div className={`badge ${runResult.success ? 'badge-success' : 'badge-error'}`}>
                        {runResult.success ? 'All Tests Passed' : 'Tests Failed'}
                      </div>
                    )}
                  </div>

                  {runResult ? (
                    <div className="space-y-6">
                      <div className={`card ${runResult.success ? 'border-success' : 'border-error'} border`}>
                        <div className="card-body p-6">
                          <div className="flex items-center gap-4 mb-4">
                            {runResult.success ? (
                              <CheckCircle className="w-8 h-8 text-success" />
                            ) : (
                              <XCircle className="w-8 h-8 text-error" />
                            )}
                            <div>
                              <h4 className="font-bold text-lg">
                                {runResult.success ? 'All test cases passed!' : 'Some test cases failed'}
                              </h4>
                              <div className="flex gap-4 mt-2 text-sm">
                                <div className="flex items-center gap-1">
                                  <Cpu className="w-4 h-4" />
                                  Runtime: {runResult.runtime} sec
                                </div>
                                <div className="flex items-center gap-1">
                                  <Zap className="w-4 h-4" />
                                  Memory: {runResult.memory} KB
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="divider my-2"></div>

                          <div className="space-y-3">
                            {runResult.testCases.map((tc, i) => (
                              <div key={i} className="card bg-base-200">
                                <div className="card-body p-4">
                                  <div className="flex items-center justify-between mb-3">
                                    <div className="font-medium">Test Case {i + 1}</div>
                                    <div className={tc.status_id === 3 ? 'text-success' : 'text-error'}>
                                      {tc.status_id === 3 ? (
                                        <CheckCircle className="w-5 h-5" />
                                      ) : (
                                        <XCircle className="w-5 h-5" />
                                      )}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                      <div className="text-xs text-base-content/70 mb-1">Input</div>
                                      <div className="font-mono text-sm bg-base-300 px-3 py-2 rounded">
                                        {tc.stdin}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-xs text-base-content/70 mb-1">Expected</div>
                                      <div className="font-mono text-sm bg-base-300 px-3 py-2 rounded">
                                        {tc.expected_output}
                                      </div>
                                    </div>
                                  </div>
                                  {tc.stdout && (
                                    <div className="mt-3">
                                      <div className="text-xs text-base-content/70 mb-1">Output</div>
                                      <div className="font-mono text-sm bg-base-300 px-3 py-2 rounded">
                                        {tc.stdout}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="card bg-base-200">
                      <div className="card-body text-center py-12">
                        <Play className="w-12 h-12 mx-auto text-base-content/40 mb-4" />
                        <p className="text-base-content/70">Click "Run" to test your code with example test cases</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Submission Result */}
            {activeRightTab === 'result' && (
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Submission Result</h3>

                  {submitResult ? (
                    <div className={`card ${submitResult.accepted ? 'border-success' : 'border-error'} border`}>
                      <div className="card-body p-6">
                        <div className="flex items-center gap-4 mb-4">
                          {submitResult.accepted ? (
                            <CheckCircle className="w-12 h-12 text-success" />
                          ) : (
                            <XCircle className="w-12 h-12 text-error" />
                          )}
                          <div>
                            <h4 className={`font-bold text-xl ${submitResult.accepted ? 'text-success' : 'text-error'}`}>
                              {submitResult.accepted ? 'Accepted!' : submitResult.error}
                            </h4>
                            <p className="text-base-content/70 mt-1">
                              {submitResult.accepted ? 'Congratulations! Your solution is correct.' : 'Your solution needs some adjustments.'}
                            </p>
                          </div>
                        </div>

                        <div className="divider my-2"></div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="stat bg-base-200 rounded-lg p-4">
                            <div className="stat-title">Test Cases</div>
                            <div className="stat-value text-2xl">
                              {submitResult.passedTestCases}/{submitResult.totalTestCases}
                            </div>
                            <div className="stat-desc">
                              {Math.round((submitResult.passedTestCases / submitResult.totalTestCases) * 100)}% passed
                            </div>
                          </div>

                          <div className="stat bg-base-200 rounded-lg p-4">
                            <div className="stat-title">Runtime</div>
                            <div className="stat-value text-2xl">
                              {submitResult.runtime}s
                            </div>
                            <div className="stat-desc">
                              <Cpu className="w-4 h-4 inline mr-1" />
                              Execution time
                            </div>
                          </div>

                          <div className="stat bg-base-200 rounded-lg p-4">
                            <div className="stat-title">Memory</div>
                            <div className="stat-value text-2xl">
                              {submitResult.memory}KB
                            </div>
                            <div className="stat-desc">
                              <Zap className="w-4 h-4 inline mr-1" />
                              Memory used
                            </div>
                          </div>
                        </div>

                        {!submitResult.accepted && submitResult.error && (
                          <div className="mt-6">
                            <div className="alert alert-error">
                              <AlertCircle className="w-6 h-6" />
                              <span>{submitResult.error}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="card bg-base-200">
                      <div className="card-body text-center py-12">
                        <Send className="w-12 h-12 mx-auto text-base-content/40 mb-4" />
                        <p className="text-base-content/70">Click "Submit" to evaluate your solution</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
};

export default ProblemPage;