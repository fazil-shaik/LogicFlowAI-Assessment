import React, { useState } from 'react';
import { workflowApi } from '../lib/api';
import { Upload, CheckCircle2, Loader2, Settings } from 'lucide-react';

export const ConfigPanel = ({ selectedNode, onUpdate }: { selectedNode: any, onUpdate: (data: Record<string, unknown>) => void }) => {
    const [uploading, setUploading] = useState(false);

    if (!selectedNode) {
        return (
            <aside className="w-80 border-l border-border bg-card/20 backdrop-blur-sm p-6 flex items-center justify-center text-center">
                <div className="text-muted-foreground">
                    <Settings size={32} className="mx-auto mb-4 opacity-20" />
                    <p className="text-sm">Select a component to configure its settings</p>
                </div>
            </aside>
        );
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const res = await workflowApi.uploadDocument(file);
            onUpdate({ filename: res.filename });
        } catch (err) {
            alert("Upload failed. Make sure the backend is running.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <aside className="w-80 border-l border-border bg-card/20 backdrop-blur-sm p-6 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
                <Settings size={18} className="text-muted-foreground" />
                <h2 className="text-sm font-semibold uppercase tracking-wider">Settings</h2>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase block mb-2">Node Type</label>
                    <div className="px-3 py-2 rounded-lg bg-accent/50 border border-border text-sm font-medium">
                        {selectedNode.type}
                    </div>
                </div>

                {selectedNode.type === 'knowledgeBase' && (
                    <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase block mb-2">Document (PDF)</label>
                        <div className="space-y-3">
                            <label className={`
                flex flex-col items-center justify-center w-full h-32 
                border-2 border-dashed border-border rounded-xl cursor-pointer
                hover:border-primary/50 hover:bg-accent/30 transition-all
              `}>
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    {uploading ? (
                                        <Loader2 size={24} className="animate-spin text-primary" />
                                    ) : selectedNode.data.filename ? (
                                        <CheckCircle2 size={24} className="text-green-500" />
                                    ) : (
                                        <Upload size={24} className="text-muted-foreground mb-2" />
                                    )}
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {uploading ? "Uploading..." : selectedNode.data.filename || "Click to upload"}
                                    </p>
                                </div>
                                <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} disabled={uploading} />
                            </label>
                        </div>
                    </div>
                )}

                {selectedNode.type === 'llmEngine' && (
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-medium text-muted-foreground uppercase block mb-2">Model Provider</label>
                            <select
                                value={selectedNode.data.modelProvider || 'gemini'}
                                onChange={(e) => onUpdate({ modelProvider: e.target.value })}
                                className="w-full px-3 py-2 rounded-lg bg-accent/50 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                            >
                                <option value="gemini">Google Gemini Pro</option>
                                <option value="openai">OpenAI GPT-3.5</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="use-search"
                                checked={selectedNode.data.useWebSearch || false}
                                onChange={(e) => onUpdate({ useWebSearch: e.target.checked })}
                                className="w-4 h-4 rounded border-border bg-accent text-primary focus:ring-primary/20"
                            />
                            <label htmlFor="use-search" className="text-sm font-medium">Enable Web Search (SerpAPI)</label>
                        </div>
                    </div>
                )}

                {selectedNode.type === 'userQuery' && (
                    <p className="text-xs text-muted-foreground italic leading-relaxed">
                        This is the starting point of your workflow. It will capture the message you type in the chat interface.
                    </p>
                )}

                {selectedNode.type === 'output' && (
                    <p className="text-xs text-muted-foreground italic leading-relaxed">
                        This component sends the final response back to the chat interface.
                    </p>
                )}
            </div>
        </aside>
    );
};
