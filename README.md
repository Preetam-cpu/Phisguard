# 🛡️ PhishGuard – AI-Powered Phishing & Threat Detection

PhishGuard is a cybersecurity web application designed to detect potential phishing URLs, analyze suspicious URL patterns, and assess security risks. It provides threat classification, risk scoring, and explainable insights to help users understand potential online threats.

## ✨ Features

- **URL Scanner:** Analyze suspicious URLs without visiting the destination.
- **Threat Classification:** Classifies URLs as Phishing, Suspicious, or Legitimate.
- **Risk Scoring:** Assigns a risk score from 0–100 with corresponding risk levels.
- **Feature Analysis:** Examines URL length, domain structure, suspicious keywords, IP addresses, HTTPS usage, and URL encoding.
- **Explainable AI:** Uses SHAP to explain machine learning predictions (planned backend integration).
- **Security Recommendations:** Provides actionable suggestions based on detected threats.
- **Analytics Dashboard:** Visualizes scan trends, risk distribution, and phishing indicators.
- **Scan History:** Search, filter, inspect, and export previous scan results.
- **Demo Mode:** Provides sample URL analysis using client-side heuristic detection.

## 🛠️ Tech Stack

**Frontend**
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Lucide React

**Planned Backend**
- Python 3.11
- FastAPI
- Scikit-learn
- XGBoost
- SHAP
- PostgreSQL

## ⚙️ Installation

**1. Clone the repository**

```bash
git clone https://github.com/YOUR_USERNAME/PhishGuard.git
```

**2. Navigate to the project directory**

```bash
cd PhishGuard
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000
```

**5. Start the development server**

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## 🔍 Detection Workflow

```text
URL Input
   ↓
URL Validation
   ↓
Feature Extraction
   ↓
Machine Learning Model
   ↓
Threat Classification
   ↓
Risk Scoring
   ↓
Explainable Results
```

## 🚀 Future Improvements

- Integration of a trained phishing detection model.
- Real-time threat intelligence integration.
- Domain reputation and DNS analysis.
- Advanced phishing detection using XGBoost.
- SHAP-based prediction explanations.
- Model performance evaluation and reporting.

## ⚠️ Disclaimer

PhishGuard is an educational and research project. Its predictions should not be treated as definitive proof that a website is safe or malicious.
