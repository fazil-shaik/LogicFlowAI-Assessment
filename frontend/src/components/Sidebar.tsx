import React from 'react';
import { MessageSquare, Database, Cpu, Send, Info } from 'lucide-react';

const components = [
    { type: 'userQuery', label: 'User Query', icon: MessageSquare, color: 'text-blue-500' },
    { type: 'knowledgeBase', label: 'Knowledge Base', icon: Database, color: 'text-green-500' },
    { type: 'llmEngine', label: 'LLM Engine', icon: Cpu, color: 'text-purple-500' },
    { type: 'output', label: 'Output', icon: Send, color: 'text-orange-500' },
];

export const Sidebar = () => {
    const onDragStart = (event: React.DragEvent, nodeType: string) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <aside className="w-72 border-r border-border bg-card/20 backdrop-blur-sm p-6 flex flex-col gap-6">
            <div>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Components</h2>
                <div className="grid gap-3">
                    {components.map((comp) => (
                        <div
                            key={comp.type}
                            className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:border-primary/50 cursor-grab active:cursor-grabbing transition-all group"
                            onDragStart={(event) => onDragStart(event, comp.type)}
                            draggable
                        >
                            <comp.icon size={18} className={`${comp.color} group-hover:scale-110 transition-transform`} />
                            <span className="text-sm font-medium">{comp.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-auto p-4 rounded-xl bg-accent/30 border border-border">
                <div className="flex items-start gap-2 text-muted-foreground">
                    <Info size={16} className="mt-0.5 shrink-0" />
                    <p className="text-[11px] leading-relaxed">
                        Drag components onto the canvas and connect them to build your AI logic.
                    </p>
                </div>
            </div>
        </aside>
    );
};
