import os
from typing import Dict, Any, List, Optional
from .models import WorkflowDefinition, Node, Edge
from .rag import query_kb
import openai
import google.generativeai as genai
import requests

# Load keys
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
SERPAPI_KEY = os.getenv("SERPAPI_KEY")

if OPENAI_API_KEY:
    openai.api_key = OPENAI_API_KEY
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)


class WorkflowEngine:
    def __init__(self, workflow: WorkflowDefinition):
        self.workflow = workflow
        self.nodes_map = {node.id: node for node in self.workflow.nodes}
        self.edges_source_map = {} # source_id -> [target_id]
        
        for edge in self.workflow.edges:
            if edge.source not in self.edges_source_map:
                self.edges_source_map[edge.source] = []
            self.edges_source_map[edge.source].append(edge.target)

    def execute(self, initial_query: str) -> Dict[str, Any]:
        """
        Executes the workflow starting from the User Query node.
        This is a simplified execution model assuming a linear or tree-like flow 
        driven by the 'User Query' start node.
        """
        logs = []
        context = {}
        
        # dynamic state passed between nodes
        state = {
            "query": initial_query,
            "context": "",
            "history": [],
            "final_response": ""
        }

        # 1. Find Start Node (User Query)
        start_node = self._find_start_node()
        if not start_node:
            return {"result": "Error: No User Query node found.", "logs": logs}
        
        logs.append(f"Starting execution at node: {start_node.data.get('label', 'User Query')}")
        
        # BFS / Queue for execution
        queue = [start_node.id]
        visited = set()

        while queue:
            current_id = queue.pop(0)
            if current_id in visited:
                continue
            visited.add(current_id)
            
            node = self.nodes_map.get(current_id)
            if not node:
                continue

            # Execute Node Logic
            try:
                self._execute_node(node, state, logs)
            except Exception as e:
                logs.append(f"Error executing node {current_id}: {str(e)}")
                return {"result": "Error during execution", "logs": logs}

            # Add next nodes to queue
            next_nodes = self.edges_source_map.get(current_id, [])
            queue.extend(next_nodes)

        return {"result": state["final_response"], "logs": logs, "final_state": state}

    def _find_start_node(self) -> Optional[Node]:
        for node in self.workflow.nodes:
            # Assuming the React Flow node type is 'userQuery' for the start
            if node.type == 'userQuery':
                return node
        return None

    def _execute_node(self, node: Node, state: Dict[str, Any], logs: List[str]):
        node_type = node.type
        logs.append(f"Executing {node_type} node: {node.id}")

        if node_type == 'userQuery':
            # Pass query through
            pass 

        elif node_type == 'knowledgeBase':
            query = state.get("query", "")
            if query:
                docs = query_kb(query)
                retrieved_context = "\n\n".join(docs)
                state["context"] += f"\nRelevant Documents:\n{retrieved_context}"
                logs.append(f"Retrieved {len(docs)} chunks from Knowledge Base.")

        elif node_type == 'llmEngine':
            self._execute_llm(node, state, logs)

        elif node_type == 'output':
             # Handled as the final result of the flow
             # In a more complex graph, this might format the output
             pass

    def _execute_llm(self, node: Node, state: Dict[str, Any], logs: List[str]):
        query = state.get("query")
        context = state.get("context", "")
        # Set gemini as default provider
        model_provider = node.data.get("modelProvider", "gemini") 
        
        # Check for web search tool usage
        use_search = node.data.get("useWebSearch", False)
        search_context = ""
        if use_search and SERPAPI_KEY:
             logs.append("Performing Web Search...")
             try:
                 params = {
                    "q": query,
                    "api_key": SERPAPI_KEY
                 }
                 search_res = requests.get("https://serpapi.com/search", params=params).json()
                 # Extract standard snippets
                 snippets = []
                 if "organic_results" in search_res:
                     for result in search_res["organic_results"][:3]:
                         snippets.append(result.get("snippet", ""))
                 search_context = "\nWeb Search Results:\n" + "\n".join(snippets)
             except Exception as e:
                 logs.append(f"Web Search failed: {e}")

        
        full_prompt = f"""
        User Query: {query}
        
        Context from Knowledge Base:
        {context}
        
        Context from Web Search:
        {search_context}
        
        Please answer the user query based on the context above.
        """
        
        response_text = ""
        
        if model_provider == "gemini" and GEMINI_API_KEY:
            try:
                # Switched to gemini-1.5-flash as gemini-pro (v1) is deprecated/unavailable
                model = genai.GenerativeModel('gemini-2.5-flash')
                response = model.generate_content(full_prompt)
                response_text = response.text
            except Exception as e:
                response_text = f"Gemini Error: {e}"
        else:
            # Default to OpenAI
            if not OPENAI_API_KEY:
                response_text = "Analysis complete (Mock). API Key missing for real LLM generation."
            else:
                try:
                    client = openai.OpenAI()
                    chat_completion = client.chat.completions.create(
                        messages=[
                            {"role": "system", "content": "You are a helpful assistant."},
                            {"role": "user", "content": full_prompt}
                        ],
                        model="gpt-3.5-turbo",
                    )
                    response_text = chat_completion.choices[0].message.content
                except Exception as e:
                    response_text = f"OpenAI Error: {e}"

        state["final_response"] = response_text
        logs.append("LLM Response Generated.")

