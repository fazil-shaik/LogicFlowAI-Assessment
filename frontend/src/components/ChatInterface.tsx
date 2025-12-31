import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { workflowApi } from '../lib/api';
import { X, Send, Bot, User, Loader2, ChevronRight, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
    role: 'user' | 'bot';
    content: string;
    logs?: string[];
}

export const ChatInterface = ({ isOpen, onClose, nodes, edges }: { isOpen: boolean, onClose: () => void, nodes: any[], edges: any[] }) => {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: 'Hello! I am ready to process your query based on the workflow you built. Ask me anything!' }
    ]);
    const [loading, setLoading] = useState(false);
    const [showLogs, setShowLogs] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setLoading(true);

        try {
            const res = await workflowApi.runWorkflow(userMsg, nodes, edges);
            setMessages(prev => [...prev, {
                role: 'bot',
                content: res.result,
                logs: res.logs
            }]);
        } catch (err: any) {
            setMessages(prev => [...prev, {
                role: 'bot',
                content: `Error: ${err.response?.data?.detail || "Failed to execute workflow."}`
            }]);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-end p-4 bg-background/80 backdrop-blur-sm">
            <motion.div
                initial={{ x: 500, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 500, opacity: 0 }}
                className="w-full max-w-lg h-full bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
                {/* Header */}
                <div className="p-4 border-b border-border flex items-center justify-between bg-accent/20">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                            <Bot size={18} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold">Execution Preview</h2>
                            <div className="flex items-center gap-1.5 font-mono text-[10px] text-green-500">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                ACTIVE SESSION
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-accent rounded-lg transition-colors">
                        <X size={18} />
                    </button>
                </div>

                {/* Messages */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${msg.role === 'user' ? 'bg-accent' : 'bg-blue-600/20 text-blue-500'}`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className="space-y-2 max-w-[80%]">
                                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-accent/50 border border-border rounded-tl-none'}`}>
                                    {msg.role === 'user' ? (
                                        msg.content
                                    ) : (
                                        <div className="prose prose-invert prose-sm max-w-none [&>p]:mb-2 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:pl-4 [&>ol]:list-decimal [&>ol]:pl-4">
                                            <ReactMarkdown>
                                                {msg.content}
                                            </ReactMarkdown>
                                        </div>
                                    )}
                                </div>

                                {msg.logs && (
                                    <div className="mt-2">
                                        <button
                                            onClick={() => setShowLogs(!showLogs)}
                                            className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest"
                                        >
                                            <Terminal size={12} />
                                            {showLogs ? 'Hide Execution Logs' : 'View Execution Logs'}
                                        </button>
                                        <AnimatePresence>
                                            {showLogs && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="mt-2 text-[10px] font-mono p-3 bg-black/40 rounded-lg border border-border text-muted-foreground whitespace-pre-wrap overflow-hidden"
                                                >
                                                    {msg.logs.map((log, li) => (
                                                        <div key={li} className="flex gap-2">
                                                            <ChevronRight size={10} className="mt-0.5 text-blue-500" />
                                                            {log}
                                                        </div>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-4">
                            <div className="w-8 h-8 shrink-0 rounded-lg bg-blue-600/20 text-blue-500 flex items-center justify-center">
                                <Bot size={16} />
                            </div>
                            <div className="p-4 rounded-2xl bg-accent/50 border border-border rounded-tl-none">
                                <Loader2 size={16} className="animate-spin" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Input */}
                <div className="p-6 border-t border-border">
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask a question..."
                            className="w-full pl-4 pr-12 py-3 bg-accent/50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all placeholder:text-muted-foreground"
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            <Send size={16} />
                        </button>
                    </div>
                    <p className="text-[10px] text-center text-muted-foreground mt-4 uppercase tracking-tighter">
                        Powered by {nodes.find(n => n.type === 'llmEngine')?.data.modelProvider || 'OpenAI'} & LogicFlow Engine
                    </p>
                </div>
            </motion.div>
        </div>
    );
};
