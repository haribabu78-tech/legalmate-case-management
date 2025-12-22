# LEGALMATE - AI-Powered Legal Assistant

## 📋 Project Statement

**LEGALMATE** is an intelligent legal assistance platform that leverages cutting-edge AI and machine learning to help users analyze legal documents, predict case outcomes, find relevant lawyers, and get instant answers to legal queries.

The platform provides:
- 📄 **Smart Document Analysis**: Upload and automatically analyze legal documents (PDFs, Word docs, etc.)
- 🤖 **AI-Powered Chat**: Get answers to legal questions with context from your documents
- 📊 **Case Outcome Prediction**: Machine learning models predict case outcomes based on historical judgments
- 👨‍⚖️ **Lawyer Recommendation**: Find relevant lawyers matching your legal needs
- 📝 **Document Summarization**: Auto-generate concise summaries of complex legal documents
- 🔐 **Secure & Private**: User authentication and secure document storage

---

## 🎨 Frontend Technologies & Features

### **Tech Stack**
- **Framework**: React 19.1.1
- **Build Tool**: Vite
- **Routing**: React Router DOM 7.9.4
- **Styling**: CSS3 with Framer Motion animations
- **HTTP Client**: Axios
- **Chat Component**: React-Chatbotify
- **Markdown Support**: React-Markdown
- **Icons**: Lucide React
- **Authentication**: bcryptjs

### **Key Features**
- User authentication (Login/Register)
- Interactive dashboard for document management
- Document upload and chat interface
- AI Legal Team assistant
- Case prediction interface
- Lawyer finder/recommendation
- User profile management
- Responsive design with modern UI
- Real-time document analysis feedback

### **Main Pages**
- Home, About, Contact
- Login/Register
- User Dashboard
- Document Upload & Analysis
- AI Legal Assistant Chat
- Case Prediction
- Lawyer Finder
- Summarization Tool

---

## 🧠 Backend Technologies & Models Used

### **Tech Stack**
- **Framework**: FastAPI 0.115.2
- **Server**: Uvicorn 0.30.6
- **Database ORM**: SQLModel 0.0.27 + SQLAlchemy
- **Validation**: Pydantic 2.5.0
- **Authentication**: Python-Jose (JWT), Passlib
- **Security**: Argon2-cffi for password hashing

### **AI/ML Models**
- **Sentence Embeddings**: Sentence-Transformers (all-MiniLM-L6-v2)
- **NLP**: Transformers (HuggingFace models)
- **Deep Learning**: PyTorch 2.6+
- **Case Prediction**: XGBoost classifier
- **Text Classification**: Scikit-learn
- **Vector Search**: Chroma DB + FAISS-CPU
- **NLP Processing**: NLTK

### **Document Processing**
- **PDF Extraction**: PyPDF2, pdfplumber
- **Document Reading**: python-docx
- **Data Processing**: Pandas, NumPy

### **API Endpoints**
- Authentication (Login, Register, Token refresh)
- Document Management (Upload, retrieve, delete)
- Document Chat & Q&A
- Case Outcome Prediction
- Lawyer Recommendation
- Document Summarization

---

## 🗄️ Database Schema

### **Users Table**
| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer (PK) | Unique user identifier |
| `email` | String (Unique) | User email address |
| `full_name` | String | User's full name |
| `hashed_password` | String | Secure password hash |
| `is_active` | Boolean | Account status |
| `created_at` | DateTime | Account creation timestamp |

### **Documents Table**
| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer (PK) | Document ID |
| `title` | String | Document title |
| `original_filename` | String | Original file name |
| `file_path` | String | Storage path |
| `content` | Text | Extracted text content |
| `summary` | Text | AI-generated summary |
| `processed` | Boolean | Processing status |
| `language` | String | Document language |
| `embeddings` | JSON | Sentence embeddings |
| `owner_id` | Integer (FK) | User who uploaded it |
| `uploaded_at` | DateTime | Upload timestamp |

### **ChatMessages Table**
| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer (PK) | Message ID |
| `user_id` | Integer (FK) | User who asked |
| `document_id` | Integer (FK) | Related document |
| `question` | String | User question |
| `answer` | String | AI answer |
| `source_passages` | JSON | Citation sources |
| `used_fallback` | Boolean | Fallback response used |
| `confidence` | Float | Answer confidence score |
| `input_type` | String | "text" or "voice" |
| `created_at` | DateTime | Message timestamp |

---

## 🚀 How to Run from Git

### **Prerequisites**
- Python 3.12+
- Node.js 18+
- Git

### **1. Clone the Repository**
```bash
git clone https://github.com/Pallibhaskararao/LEGAL_AI_ASSISTANT.git
cd LEGAL_AI_ASSISTANT
```

### **2. Backend Setup**

#### **Create Virtual Environment**
```bash
cd legal_backend
python -m venv venv
```

#### **Activate Virtual Environment**
**Windows:**
```powershell
.\venv\Scripts\Activate.ps1
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

#### **Install Dependencies**
```bash
pip install -r requirements.txt
```

#### **Set Environment Variables**
Create `.env` file in `legal_backend/`:
```
DATABASE_URL=sqlite:///legal_ai.db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
GOOGLE_API_KEY=your-google-api-key
```

#### **Run Backend Server**
```bash
python -m uvicorn app.main:app --reload
```

Backend will be available at: `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### **3. Frontend Setup**

#### **Install Dependencies**
```bash
cd Legal_frontend
npm install
```

#### **Create Environment File**
Create `.env` in `Legal_frontend/`:
```
VITE_API_URL=http://localhost:8000
```

#### **Run Frontend Development Server**
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

#### **Build for Production**
```bash
npm run build
```

---

## 📁 Project Structure

```
LEGAL_AI_ASSISTANT/
├── legal_backend/              # Backend API
│   ├── app/
│   │   ├── main.py            # FastAPI app
│   │   ├── models.py          # Database models
│   │   ├── schemas.py         # Pydantic schemas
│   │   ├── auth.py            # Authentication
│   │   ├── database.py        # DB config
│   │   ├── api/               # API endpoints
│   │   │   ├── documents.py
│   │   │   ├── lawyers.py
│   │   │   ├── predict.py
│   │   │   └── legal_ai_backend.py
│   │   └── services/          # Business logic
│   │       ├── text_extractor.py
│   │       ├── summarizer.py
│   │       ├── predictor.py
│   │       └── lawyer_retriever.py
│   ├── models/                # ML model training
│   ├── requirements.txt
│   └── venv/                  # Virtual environment
│
├── Legal_frontend/            # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API calls
│   │   ├── context/           # Context API
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🔧 Key Features in Detail

### **Document Analysis**
- Upload legal documents (PDF, DOCX)
- Automatic text extraction
- Semantic search using embeddings
- Context-aware Q&A

### **AI Chat Assistant**
- RAG (Retrieval-Augmented Generation) based responses
- Multi-turn conversations
- Source citation
- Voice and text input support

### **Case Outcome Prediction**
- XGBoost trained on historical cases
- Judgment analysis
- Confidence scoring
- Case outcome probability

### **Lawyer Recommendation**
- Semantic matching with case details
- Lawyer expertise ranking
- Contact information

### **Document Summarization**
- AI-powered abstractive summaries
- Key points extraction
- Multi-language support

---

## 🔐 Security

- JWT-based authentication
- Password hashing with Argon2
- CORS protection
- User document isolation
- Secure API endpoints

---

## 📝 License

This project is proprietary. All rights reserved.

---

## 👥 Support

For issues or questions, contact the development team.

---

**Last Updated**: December 2025
