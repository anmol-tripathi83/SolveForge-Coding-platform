import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send, Bot, User, Sparkles, AlertCircle, Clock, Copy, ThumbsUp, ThumbsDown } from 'lucide-react';

function ChatAI({problem}) {
    const [messages, setMessages] = useState([
        { role: 'model', parts:[{text: "Hi, How I can help you?"}]},
        { role: 'user', parts:[{text: "I need help in solving this question."}]}
    ]);

    const { register, handleSubmit, reset, formState: {errors, isSubmitting} } = useForm();  // reset here clear the input when user has sended the msg
    const messagesEndRef = useRef(null);   // handle the scroll when new msgs comes
    const [isTyping, setIsTyping] = useState(false); // To show typing indicator

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const onSubmit = async (data) => {
        setMessages(prev => [...prev, { role: 'user', parts:[{text: data.message}] }]);
        reset();   // reset the form
        setIsTyping(true);

        try {
            const response = await axiosClient.post("/ai/chat", {
                messages : messages,
                title: problem.title,
                description: problem.description,
                testCases: problem.visibleTestCases,
                startCode: problem.startCode
            });

            setTimeout(() => {
                setMessages(prev => [...prev, { 
                    role: 'model', 
                    parts:[{text: response.data.message || response.data.content }]
                }]);
                setIsTyping(false);
            }, 1000); // Simulate typing delay for better UX
        } catch (error) {
            console.error("API Error:", error);
            setMessages(prev => [...prev, { 
                role: 'model', 
                parts:[{text: "Error From AI Chatbot. Please try again later." }]
            }]);
            setIsTyping(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
    };

    const handleFeedback = (messageIndex, isPositive) => {
        // Here you can add feedback logic
        console.log(`Feedback: ${isPositive ? 'positive' : 'negative'} for message ${messageIndex}`);
    };

    return (
        <div className="flex flex-col h-full bg-base-100 rounded-xl border border-base-300 overflow-hidden shadow-lg">
            {/* Chat Header */}
            <div className="bg-linear-to-r from-primary/10 to-primary/5 border-b border-base-300 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-linear-to-br from-primary to-secondary flex items-center justify-center">
                                <Bot className="w-5 h-5 text-white" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-base-100"></div>
                        </div>
                        <div>
                            <h2 className="font-bold text-lg">AI Assistant</h2>
                            <p className="text-xs text-base-content/70 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                Powered by Gemini AI
                            </p>
                        </div>
                    </div>
                    <div className="badge badge-ghost badge-sm">
                        <Clock className="w-3 h-3 mr-1" />
                        Real-time
                    </div>
                </div>
                <div className="mt-2 text-sm text-base-content/80">
                    Ask for hints, explanations, or code review for: <span className="font-semibold text-primary">{problem.title}</span>
                </div>
            </div>

            {/* Chat Messages Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-base-100/50">
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
                    >
                        <div className={`max-w-[85%] ${msg.role === "user" ? "ml-auto" : "mr-auto"}`}>
                            {/* Message Header */}
                            <div className="flex items-center gap-2 mb-1 px-2">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${msg.role === "user" ? "bg-base-300" : "bg-primary/20"}`}>
                                    {msg.role === "user" ? (
                                        <User className="w-3 h-3" />
                                    ) : (
                                        <Bot className="w-3 h-3 text-primary" />
                                    )}
                                </div>
                                <span className="text-xs font-medium">
                                    {msg.role === "user" ? "You" : "AI Assistant"}
                                </span>
                                <span className="text-xs text-base-content/50">
                                    • Just now
                                </span>
                            </div>
                            
                            {/* Message Bubble */}
                            <div className={`rounded-2xl px-4 py-3 ${msg.role === "user" ? "bg-primary text-primary-content rounded-br-none" : "bg-base-200 border border-base-300 rounded-bl-none"}`}>
                                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                                    {msg.parts[0].text}
                                </div>
                                
                                {/* Message Actions */}
                                {msg.role === "model" && (
                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-base-300/50">
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => copyToClipboard(msg.parts[0].text)}
                                                className="btn btn-ghost btn-xs gap-1"
                                                title="Copy to clipboard"
                                            >
                                                <Copy className="w-3 h-3" />
                                                Copy
                                            </button>
                                        </div>
                                        <div className="flex gap-1">
                                            <button 
                                                onClick={() => handleFeedback(index, true)}
                                                className="btn btn-ghost btn-xs btn-circle"
                                                title="Helpful"
                                            >
                                                <ThumbsUp className="w-3 h-3" />
                                            </button>
                                            <button 
                                                onClick={() => handleFeedback(index, false)}
                                                className="btn btn-ghost btn-xs btn-circle"
                                                title="Not helpful"
                                            >
                                                <ThumbsDown className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Quick Suggestions for AI responses */}
                            {msg.role === "model" && index === messages.length - 1 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <button 
                                        onClick={() => onSubmit({message: "Explain the approach"})}
                                        className="btn btn-xs btn-outline"
                                    >
                                        Explain approach
                                    </button>
                                    <button 
                                        onClick={() => onSubmit({message: "Show me the solution"})}
                                        className="btn btn-xs btn-outline"
                                    >
                                        Show solution
                                    </button>
                                    <button 
                                        onClick={() => onSubmit({message: "Time and space complexity?"})}
                                        className="btn btn-xs btn-outline"
                                    >
                                        Complexity
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                    <div className="flex justify-start animate-fadeIn">
                        <div className="max-w-[85%]">
                            <div className="flex items-center gap-2 mb-1 px-2">
                                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                                    <Bot className="w-3 h-3 text-primary" />
                                </div>
                                <span className="text-xs font-medium">AI Assistant</span>
                            </div>
                            <div className="bg-base-200 border border-base-300 rounded-2xl rounded-bl-none px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-base-content/40 rounded-full animate-pulse"></div>
                                        <div className="w-2 h-2 bg-base-content/40 rounded-full animate-pulse delay-150"></div>
                                        <div className="w-2 h-2 bg-base-content/40 rounded-full animate-pulse delay-300"></div>
                                    </div>
                                    <span className="text-sm text-base-content/70">AI is typing...</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
                <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Area */}
            <form 
                onSubmit={handleSubmit(onSubmit)} 
                className="sticky bottom-0 bg-base-100 border-t border-base-300 p-4"
            >
                <div className="space-y-3">
                    {/* Quick Prompts */}
                    <div className="flex flex-wrap gap-2">
                        <span className="text-xs text-base-content/70 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            Try asking:
                        </span>
                        <button 
                            type="button"
                            onClick={() => onSubmit({message: "What is the brute force approach?"})}
                            className="btn btn-xs btn-ghost"
                        >
                            Brute force?
                        </button>
                        <button 
                            type="button"
                            onClick={() => onSubmit({message: "How to optimize this solution?"})}
                            className="btn btn-xs btn-ghost"
                        >
                            Optimization?
                        </button>
                        <button 
                            type="button"
                            onClick={() => onSubmit({message: "Edge cases for this problem?"})}
                            className="btn btn-xs btn-ghost"
                        >
                            Edge cases?
                        </button>
                    </div>
                    
                    {/* Input with Button */}
                    <div className="relative flex gap-2">
                        <div className="flex-1 relative">
                            <input 
                                placeholder="Ask me anything about this problem..." 
                                className="input input-bordered w-full pl-4 pr-12 bg-base-200 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                disabled={isSubmitting}
                                {...register("message", { 
                                    required: "Message is required", 
                                    minLength: {
                                        value: 2,
                                        message: "Message must be at least 2 characters"
                                    }
                                })}
                            />
                            {errors.message && (
                                <div className="absolute -bottom-6 left-0 flex items-center gap-1 text-xs text-error">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.message.message}
                                </div>
                            )}
                        </div>
                        <button 
                            type="submit" 
                            className="btn btn-primary btn-circle shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50"
                            disabled={isSubmitting || errors.message}
                            title="Send message"
                        >
                            {isSubmitting ? (
                                <span className="loading loading-spinner loading-sm"></span>
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                    
                    {/* Footer Note */}
                    <div className="text-xs text-base-content/50 text-center">
                        <p>AI responses may not always be accurate. Always verify with official solutions.</p>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default ChatAI;