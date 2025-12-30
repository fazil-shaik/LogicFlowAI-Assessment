import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
});

export const workflowApi = {
    uploadDocument: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    runWorkflow: async (query: string, nodes: any[], edges: any[]) => {
        const response = await api.post('/run-workflow', {
            query,
            workflow: {
                nodes: nodes.map(n => ({
                    id: n.id,
                    type: n.type,
                    data: n.data,
                    position: n.position,
                })),
                edges: edges.map(e => ({
                    id: e.id,
                    source: e.source,
                    target: e.target,
                })),
            },
        });
        return response.data;
    },
};
