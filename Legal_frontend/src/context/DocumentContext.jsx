import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { documentAPI } from '../services/api';

const DocumentContext = createContext(null);

export const DocumentProvider = ({ children }) => {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState(null);

  const fetchPromiseRef = useRef(null);

  // ----------------------------
  // Load documents once
  // ----------------------------
  useEffect(() => {
    if (!hasLoaded && !isLoadingDocuments) {
      loadDocuments();
    }
  }, [hasLoaded, isLoadingDocuments]);

  const loadDocuments = async () => {
    if (fetchPromiseRef.current) return fetchPromiseRef.current;

    setIsLoadingDocuments(true);
    setError(null);

    const promise = (async () => {
      try {
        const docs = await documentAPI.getMyDocuments();
        setDocuments(docs || []);
        setHasLoaded(true);

        // cache for safety
        localStorage.setItem('cachedDocuments', JSON.stringify(docs || []));
      } catch (err) {
        console.error('Failed to load documents:', err);
        setError(err.message || 'Failed to load documents');

        // fallback to cache
        const cached = localStorage.getItem('cachedDocuments');
        if (cached) {
          try {
            setDocuments(JSON.parse(cached));
          } catch {}
        }
      } finally {
        setIsLoadingDocuments(false);
        fetchPromiseRef.current = null;
      }
    })();

    fetchPromiseRef.current = promise;
    return promise;
  };

  // ----------------------------
  // Document actions
  // ----------------------------
  const addDocument = (doc) => {
    setDocuments(prev => {
      const updated = [doc, ...prev];
      localStorage.setItem('cachedDocuments', JSON.stringify(updated));
      return updated;
    });
    setSelectedDocument(doc);
  };

  const removeDocument = (docId) => {
    setDocuments(prev => {
      const updated = prev.filter(d => d.id !== docId);
      localStorage.setItem('cachedDocuments', JSON.stringify(updated));
      return updated;
    });

    if (selectedDocument?.id === docId) {
      setSelectedDocument(null);
    }
  };

  const setCurrentDocument = (doc) => {
    setSelectedDocument(doc);
  };

  const clearSelectedDocument = () => {
    setSelectedDocument(null);
  };

  // ----------------------------
  // Context value
  // ----------------------------
  const value = {
    documents,
    selectedDocument,
    isLoadingDocuments,
    hasLoaded,
    error,

    loadDocuments,
    addDocument,
    removeDocument,
    setCurrentDocument,
    clearSelectedDocument,
  };

  return (
    <DocumentContext.Provider value={value}>
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocument = () => {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error('useDocument must be used within DocumentProvider');
  }
  return context;
};
