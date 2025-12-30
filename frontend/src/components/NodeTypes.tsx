import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { MessageSquare, Database, Cpu, Send } from 'lucide-react';

const NodeWrapper = ({ children, title, icon: Icon, color }: { children: React.ReactNode, title: string, icon: any, color: string }) => (
    <div className={`min-w-[200px] shadow-2xl rounded-xl border-2 border-border bg-card overflow-hidden`}>
        <div className={`p-2 flex items-center gap-2 border-b border-border bg-accent/50`}>
            <Icon size={16} className={color} />
            <span className="text-sm font-semibold">{title}</span>
        </div>
        <div className="p-4 bg-card/50">
            {children}
        </div>
    </div>
);

export const UserQueryNode = memo(({ data }: NodeProps) => {
    return (
        <NodeWrapper title="User Query" icon={MessageSquare} color="text-blue-500">
            <div className="text-[10px] text-muted-foreground italic truncate">
                Entry Point: Accepts user input
            </div>
            <Handle type="source" position={Position.Right} />
        </NodeWrapper>
    );
});

export const KnowledgeBaseNode = memo(({ data }: NodeProps) => {
    return (
        <NodeWrapper title="Knowledge Base" icon={Database} color="text-green-500">
            <div className="text-[10px] text-muted-foreground truncate">
                {data.filename || "No file uploaded"}
            </div>
            <Handle type="target" position={Position.Left} />
            <Handle type="source" position={Position.Right} />
        </NodeWrapper>
    );
});

export const LLMEngineNode = memo(({ data }: NodeProps) => {
    return (
        <NodeWrapper title="LLM Engine" icon={Cpu} color="text-purple-500">
            <div className="text-[10px] text-muted-foreground capitalize">
                Model: {data.modelProvider || "OpenAI"}
            </div>
            <Handle type="target" position={Position.Left} />
            <Handle type="source" position={Position.Right} />
        </NodeWrapper>
    );
});

export const OutputNode = memo(({ data }: NodeProps) => {
    return (
        <NodeWrapper title="Output" icon={Send} color="text-orange-500">
            <div className="text-[10px] text-muted-foreground">
                Returns response to chat
            </div>
            <Handle type="target" position={Position.Left} />
        </NodeWrapper>
    );
});

export const nodeTypes = {
    userQuery: UserQueryNode,
    knowledgeBase: KnowledgeBaseNode,
    llmEngine: LLMEngineNode,
    output: OutputNode,
};
