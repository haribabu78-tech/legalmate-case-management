// AI Agents API Service for Legal AI Assistant
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

// legalAPI: direct mappings to the legal_ai_backend endpoints
export const legalAPI = {
    uploadDocument: async (file, token) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await axios.post(`${API_BASE_URL}/api/legal/upload`, formData, {
            headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
        });
        return response.data;
    },
    getDocuments: async () => {
        const response = await axios.get(`${API_BASE_URL}/api/legal/documents`);
        return response.data.documents || [];
    },
    getDocument: async (filename) => {
        const response = await axios.get(`${API_BASE_URL}/api/legal/documents/${encodeURIComponent(filename)}`);
        return response.data;
    },
    summarize: async () => {
        const response = await axios.get(`${API_BASE_URL}/api/legal/summarize`);
        return response.data;
    },
    clauses: async () => {
        const response = await axios.get(`${API_BASE_URL}/api/legal/clauses`);
        return response.data;
    },
    risk: async () => {
        const response = await axios.get(`${API_BASE_URL}/api/legal/risk-assessment`);
        return response.data;
    },
    chat: async (question) => {
        const response = await axios.post(`${API_BASE_URL}/api/legal/chat`, { question });
        return response.data;
    },
    // Note: Your backend doesn't have a clauseCitations endpoint yet
    // You might need to implement this in the backend first
    clauseCitations: async (filename) => {
        console.warn('clauseCitations endpoint not implemented in backend yet');
        return { citations: [] };
    },
    // Note: Your backend doesn't have a specific IPC endpoint yet
    extractIPC: async (filename) => {
        console.warn('IPC extraction endpoint not implemented in backend yet');
        return { ipc_sections: [], links: [] };
    }
};

// Backwards-compatible named APIs used by the app pages
export const documentAPI = {
    uploadDocument: async (file, token) => {
        return legalAPI.uploadDocument(file, token);
    },
    getMyDocuments: async () => {
        return legalAPI.getDocuments();
    },
    deleteDocument: async (documentId) => {
        throw new Error('Delete document not supported by legal_ai_backend');
    },
    // Optional: Add document details fetch if needed
    getDocumentDetails: async (filename) => {
        // This would require implementing a new endpoint in backend
        console.warn('getDocumentDetails endpoint not implemented in backend yet');
        return null;
    },
    // src/api/legalAPI.js
    getLastUploadedDocument: async (token) => {

        const response = await fetch("http://127.0.0.1:8000/api/legal/last", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            throw new Error("Failed to fetch last document");
        }

        return response.json(); // { file_name: "kotabommali judgement.pdf" }
    },
    getMyDocuments: async () => {
        const res = await fetch("/api/documents/my", {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        return res.json();
    },

    downloadUploaded: (fileName) =>
        fetch(`/api/documents/upload/download/${fileName}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        }),

    downloadPredicted: (fileName) =>
        fetch(`/api/documents/predict/download/${fileName}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        }),

    deleteUploaded: (fileName) =>
        fetch(`/api/documents/upload/delete/${fileName}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        }),

    deletePredicted: (fileName) =>
        fetch(`/api/documents/predict/delete/${fileName}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        }),

};

export const summaryAPI = {
    summarizeLastDocument: async () => legalAPI.summarize(),
    summarizeDocument: async (documentName) => {
        // Note: Your backend summarize endpoint doesn't take documentName parameter
        // It uses the last uploaded document from app state
        console.warn('Backend summarize endpoint uses last uploaded document only');
        return legalAPI.summarize();
    },
};

export const riskAPI = {
    assessLastDocumentRisk: async () => legalAPI.risk(),
    assessDocumentRisk: async (documentName) => {
        // Note: Your backend risk-assessment endpoint doesn't take documentName parameter
        console.warn('Backend risk-assessment endpoint uses last uploaded document only');
        return legalAPI.risk();
    },
};

export const clauseAPI = {
    extractLastDocumentClauses: async () => legalAPI.clauses(),
    extractDocumentClauses: async (documentName) => {
        // Note: Your backend clauses endpoint doesn't take documentName parameter
        console.warn('Backend clauses endpoint uses last uploaded document only');
        return legalAPI.clauses();
    },
    getClauseCitations: async (documentName) => legalAPI.clauseCitations(documentName),
};

export const ipcAPI = {
};

export const lawyerAPI = {
    getAllLawyers: async () => {
        return [];
    },
};

export const chatAPI = {
    ingestDocument: async (documentId) => {
        return { success: true, message: 'Document ingested' };
    },
    askDocument: async (documentId, question, topK = 6, threshold = 0.25) => {
        return await legalAPI.chat(question);
    },
    // Helper for the hardcoded questions in your backend
    getCommonQuestions: () => {
        return [
            "what is your name ?",
            "what is document name ?",
            "who created you ?",
            "what is your purpose ?",
            "how do you work ?",
            "what is the highest court in india ?",
            "how many sections are there in ipc ?",
            "what is the full form of ipc ?",
            "is this information correct ?",
            "can you provide legal advice ?",
            "who is current user?",
            "what is the current date ?"
        ];
    }
};

// Utility function to handle errors
export const handleAPIError = (error) => {
    if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('API Error Response:', {
            status: error.response.status,
            data: error.response.data,
            headers: error.response.headers
        });
        return {
            error: true,
            message: error.response.data.detail || 'API request failed',
            status: error.response.status
        };
    } else if (error.request) {
        // The request was made but no response was received
        console.error('API No Response:', error.request);
        return {
            error: true,
            message: 'No response from server. Please check if the backend is running.',
            status: null
        };
    } else {
        // Something happened in setting up the request that triggered an Error
        console.error('API Setup Error:', error.message);
        return {
            error: true,
            message: error.message,
            status: null
        };
    }
};

// Test connection to backend
export const testBackendConnection = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/documents`);
        return {
            connected: true,
            message: 'Backend connection successful',
            data: response.data
        };
    } catch (error) {
        return handleAPIError(error);
    }
};

export default legalAPI;