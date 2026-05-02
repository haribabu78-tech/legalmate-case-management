// import { createContext, useContext, useEffect, useRef, useState } from 'react';
// import { documentAPI } from '../services/api';

// const DocumentContext = createContext(null);

// export const DocumentProvider = ({ children }) => {
//   const [documents, setDocuments] = useState([]);
//   const [selectedDocument, setSelectedDocument] = useState(null);
//   const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
//   const [hasLoaded, setHasLoaded] = useState(false);
//   const [error, setError] = useState(null);

//   const fetchPromiseRef = useRef(null);

//   // ----------------------------
//   // Load documents once
//   // ----------------------------
//   useEffect(() => {
//     if (!hasLoaded && !isLoadingDocuments) {
//       loadDocuments();
//     }
//   }, [hasLoaded, isLoadingDocuments]);

//   const loadDocuments = async () => {
//     if (fetchPromiseRef.current) return fetchPromiseRef.current;

//     setIsLoadingDocuments(true);
//     setError(null);

//     const promise = (async () => {
//       try {
//         const docs = await documentAPI.getMyDocuments();
//         setDocuments(docs || []);
//         setHasLoaded(true);

//         // cache for safety
//         localStorage.setItem('cachedDocuments', JSON.stringify(docs || []));
//       } catch (err) {
//         console.error('Failed to load documents:', err);
//         setError(err.message || 'Failed to load documents');

//         // fallback to cache
//         const cached = localStorage.getItem('cachedDocuments');
//         if (cached) {
//           try {
//             setDocuments(JSON.parse(cached));
//           } catch {}
//         }
//       } finally {
//         setIsLoadingDocuments(false);
//         fetchPromiseRef.current = null;
//       }
//     })();

//     fetchPromiseRef.current = promise;
//     return promise;
//   };

//   // ----------------------------
//   // Document actions
//   // ----------------------------
//   const addDocument = (doc) => {
//     setDocuments(prev => {
//       const updated = [doc, ...prev];
//       localStorage.setItem('cachedDocuments', JSON.stringify(updated));
//       return updated;
//     });
//     setSelectedDocument(doc);
//   };

//   const removeDocument = (docId) => {
//     setDocuments(prev => {
//       const updated = prev.filter(d => d.id !== docId);
//       localStorage.setItem('cachedDocuments', JSON.stringify(updated));
//       return updated;
//     });

//     if (selectedDocument?.id === docId) {
//       setSelectedDocument(null);
//     }
//   };

//   const setCurrentDocument = (doc) => {
//     setSelectedDocument(doc);
//   };

//   const clearSelectedDocument = () => {
//     setSelectedDocument(null);
//   };

//   // ----------------------------
//   // Context value
//   // ----------------------------
//   const value = {
//     documents,
//     selectedDocument,
//     isLoadingDocuments,
//     hasLoaded,
//     error,

//     loadDocuments,
//     addDocument,
//     removeDocument,
//     setCurrentDocument,
//     clearSelectedDocument,
//   };

//   return (
//     <DocumentContext.Provider value={value}>
//       {children}
//     </DocumentContext.Provider>
//   );
// };

// export const useDocument = () => {
//   const context = useContext(DocumentContext);
//   if (!context) {
//     throw new Error('useDocument must be used within DocumentProvider');
//   }
//   return context;
// };



import { createContext, useContext, useEffect, useRef, useState } from 'react';

const DocumentContext = createContext(null);

export const DocumentProvider = ({ children }) => {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState(null);

  const fetchPromiseRef = useRef(null);

  // Helper function to check if response is JSON
  const isJsonResponse = (response) => {
    const contentType = response.headers.get('content-type');
    return contentType && contentType.includes('application/json');
  };

  const getMyDocuments = async () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch('http://127.0.0.1:8000/api/documents/my', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    // Check if response is JSON
    if (!isJsonResponse(response)) {
      const text = await response.text();
      console.error('Non-JSON response received:', text.substring(0, 200));
      throw new Error(`Server returned HTML instead of JSON. Status: ${response.status}`);
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch documents: ${response.status}`);
    }

    const data = await response.json();
    return data;
  };

  // Load documents once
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
        console.log('Loading documents from API...');
        const data = await getMyDocuments();
        
        // Transform API response to match our expected format
        const uploadedDocs = (data.uploaded_documents || []).map((doc, index) => ({
          id: `uploaded_${doc.file_name}_${index}_${Date.now()}`,
          name: doc.file_name,
          type: 'uploaded',
          status: 'processed',
          uploadDate: doc.uploaded_at,
          category: 'analyzed',
          originalType: 'uploaded',
          ...doc
        }));

        const predictedDocs = (data.predicted_documents || []).map((doc, index) => ({
          id: `predicted_${doc.file_name}_${index}_${Date.now()}`,
          name: doc.file_name,
          type: 'predicted',
          status: 'analyzed',
          uploadDate: doc.uploaded_at,
          category: 'predicted',
          originalType: 'predicted',
          ...doc
        }));

        const allDocs = [...uploadedDocs, ...predictedDocs];
        setDocuments(allDocs);
        setHasLoaded(true);

        // Cache the raw API response
        localStorage.setItem('cachedDocuments', JSON.stringify(data));
        console.log('Loaded', allDocs.length, 'documents');

      } catch (err) {
        console.error('Failed to load documents:', err);
        setError(err.message || 'Failed to load documents');

        // Fallback to cache
        const cached = localStorage.getItem('cachedDocuments');
        if (cached) {
          try {
            const parsedData = JSON.parse(cached);
            
            const uploadedDocs = (parsedData.uploaded_documents || []).map((doc, index) => ({
              id: `uploaded_${doc.file_name}_${index}_cached`,
              name: doc.file_name,
              type: 'uploaded',
              status: 'processed',
              uploadDate: doc.uploaded_at,
              category: 'analyzed',
              originalType: 'uploaded',
              ...doc
            }));

            const predictedDocs = (parsedData.predicted_documents || []).map((doc, index) => ({
              id: `predicted_${doc.file_name}_${index}_cached`,
              name: doc.file_name,
              type: 'predicted',
              status: 'analyzed',
              uploadDate: doc.uploaded_at,
              category: 'predicted',
              originalType: 'predicted',
              ...doc
            }));

            const allDocs = [...uploadedDocs, ...predictedDocs];
            setDocuments(allDocs);
            console.log('Loaded', allDocs.length, 'documents from cache');
          } catch (cacheErr) {
            console.error('Failed to parse cached documents:', cacheErr);
          }
        }
      } finally {
        setIsLoadingDocuments(false);
        fetchPromiseRef.current = null;
      }
    })();

    fetchPromiseRef.current = promise;
    return promise;
  };

  // Document actions
  const addDocument = (doc) => {
    setDocuments(prev => {
      const updated = [doc, ...prev];
      // Cache the updated list
      const cachedData = {
        uploaded_documents: updated.filter(d => d.originalType === 'uploaded').map(d => ({
          file_name: d.name,
          uploaded_at: d.uploadDate
        })),
        predicted_documents: updated.filter(d => d.originalType === 'predicted').map(d => ({
          file_name: d.name,
          uploaded_at: d.uploadDate
        }))
      };
      localStorage.setItem('cachedDocuments', JSON.stringify(cachedData));
      return updated;
    });
    setSelectedDocument(doc);
  };

  const removeDocument = (docId) => {
    setDocuments(prev => {
      const updated = prev.filter(d => d.id !== docId);
      // Update cache
      const cachedData = {
        uploaded_documents: updated.filter(d => d.originalType === 'uploaded').map(d => ({
          file_name: d.name,
          uploaded_at: d.uploadDate
        })),
        predicted_documents: updated.filter(d => d.originalType === 'predicted').map(d => ({
          file_name: d.name,
          uploaded_at: d.uploadDate
        }))
      };
      localStorage.setItem('cachedDocuments', JSON.stringify(cachedData));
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

  const refreshDocuments = async () => {
    setHasLoaded(false);
    setError(null);
    fetchPromiseRef.current = null;
    return loadDocuments();
  };

  // Context value
  const value = {
    documents,
    selectedDocument,
    isLoadingDocuments,
    hasLoaded,
    error,

    loadDocuments,
    refreshDocuments,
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