import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  ReactFlowProvider,
  type ReactFlowInstance
} from 'reactflow';
import { Sidebar } from './components/Sidebar';
import { ConfigPanel } from './components/ConfigPanel';
import { ChatInterface } from './components/ChatInterface';
import { nodeTypes } from './components/NodeTypes';
import { Play, Terminal, Layout } from 'lucide-react';

const initialNodes = [
  {
    id: 'node_1',
    type: 'userQuery',
    position: { x: 100, y: 100 },
    data: { label: 'User Query' },
  },
];

const App = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance?.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: `node_${Math.random().toString(36).substr(2, 9)}`,
        type,
        position: position || { x: 0, y: 0 },
        data: { label: `${type} node` },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onNodeClick = (_: any, node: any) => setSelectedNode(node);

  const validateWorkflow = () => {
    // Simple validation
    const hasStart = nodes.some(n => n.type === 'userQuery');
    const hasOutput = nodes.some(n => n.type === 'output');
    if (!hasStart || !hasOutput) {
      alert("Workflow must have at least a User Query node and an Output node.");
      return false;
    }
    return true;
  };

  const handleBuild = () => {
    if (validateWorkflow()) {
      alert("Workflow validated successfully!");
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/30 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Layout size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">LogicFlow</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest leading-none">AI Workflow Builder</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleBuild}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent border border-border hover:bg-accent/80 transition-all font-medium text-sm"
          >
            <Terminal size={16} />
            Build Stack
          </button>
          <button
            onClick={() => setIsChatOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all font-medium text-sm shadow-lg shadow-blue-900/20"
          >
            <Play size={16} />
            Chat with Stack
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <div className="flex-1 relative" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background color="#1e293b" gap={20} />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </div>

        <ConfigPanel
          selectedNode={selectedNode}
          onUpdate={(newData: any) => {
            setNodes((nds) =>
              nds.map((node) =>
                node.id === selectedNode.id ? { ...node, data: { ...node.data, ...newData } } : node
              )
            );
          }}
        />
      </div>

      <ChatInterface
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        nodes={nodes}
        edges={edges}
      />
    </div>
  );
};

const AppWithProvider = () => (
  <ReactFlowProvider>
    <App />
  </ReactFlowProvider>
);

export default AppWithProvider;
