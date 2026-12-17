# PhishGuard — AI-Powered Phishing & Threat Detection Platform

**PhishGuard** is an enterprise-grade cybersecurity web application designed for Security Operations Center (SOC) teams, threat intelligence researchers, and security analysts to inspect suspicious URLs, quantify threat risk scores (0–100), and explain *why* a web destination is classified as malicious.

---

## 🛡️ Key Features

- **URL Threat Intelligence Scanner (Core Feature)**:
  - Ingests URLs without navigating or triggering client-side remote code execution.
  - Generates classification: `Phishing`, `Suspicious`, or `Legitimate`.
  - Calculates calibrated risk score (0–100) and risk level: `Safe`, `Low`, `Medium`, `High`, `Critical`.
  - Computes model confidence percentage.
  - Defanged URL rendering (`hxxps[://]domain[.]com`) and safe clipboard export.
  - Interactive demonstration presets (PayPal imposter, Raw IP banking portal, typosquatted brands, verified repositories).

- **8-Vector Lexical & Structural Feature Breakdown**:
  1. URL Length & Entropy
  2. Domain Length & Hierarchy
  3. Subdomain Depth (staged subdomain stacking)
  4. Credential Harvester Keywords (`login`, `verify`, `account`, `banking`, `webscr`)
  5. Raw IPv4 / IPv6 Hostname Detection
  6. Transport Layer Security (HTTPS vs HTTP unencrypted)
  7. Special Character Obfuscation Density (`@`, `-`, `_`, `=`, `?`, `%`, `&`, `+`)
  8. Percent-Hex URL Encoding Detection (`%xx`)

- **Explainable Prediction (SHAP Feature Importance)**:
  - Horizontal directional contribution bars derived from SHAP TreeExplainer game-theory attribution.
  - Visualizes positive forces (pushing risk towards Phishing) and negative forces (pulling towards Legitimate).
  - Clear plain-English security context for each decision factor.

- **SOC Actionable Recommendations**:
  - Immediate analyst checklist: session termination, DNS sinkhole blocklisting, abuse reporting, credential verification.

- **Security Analytics & Telemetry**:
  - 14-day threat scan velocity trend chart (Recharts).
  - Risk level distribution donut chart.
  - Most common phishing indicators frequency ranking.
  - Target industry impersonation breakdown (Banking, SaaS, E-Commerce, Social).
  - Transport protocol breakdown (HTTPS TLS vs HTTP Plaintext).

- **Scan & Event History Audit Trail**:
  - Filter by `All`, `Phishing`, `Legitimate`, or `High Risk`.
  - Search by keyword or domain.
  - Inspect full diagnostic report for any historical scan.
  - Export telemetry as CSV or JSON.

- **Architecture & Model Transparency ("About the Model")**:
  - Interactive visualization of the end-to-end detection pipeline:
    `URL Input` → `URL Validation` → `Feature Extraction` → `Machine Learning Model` → `Prediction` → `Risk Scoring` → `Explainable Prediction (SHAP)`.
  - Planned backend technology showcase (Python 3.11, FastAPI, Scikit-learn, XGBoost, SHAP, PostgreSQL).
  - Model evaluation placeholders: clearly structured for actual cross-validation metrics (Accuracy, Precision, Recall, F1, ROC-AUC, Confusion Matrix) once the Python FastAPI ML training backend is connected.

- **System & Backend Configuration**:
  - Configurable `VITE_API_BASE_URL` with health probe tester (`GET /api/v1/health`).
  - Demo Mode switch with zero-config client-side heuristic engine fallback.
  - Adjustable risk classification threshold sliders and strict TLD penalty controls.

---

## 💻 Tech Stack

- **Frontend**: React 18, TypeScript, Vite 5, Tailwind CSS
- **Visualizations**: Recharts
- **Iconography**: Lucide React
- **Typography**: Inter & JetBrains Mono

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```

The application will be accessible at `http://localhost:3000`.

### 3. Production Build
```bash
npm run build
npm run preview
```

---

## 🔌 Backend Integration Specification

PhishGuard frontend contains a dedicated API integration service layer (`src/services/api.ts`).

### Environment Variables (`.env`)
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_DEMO_MODE=true
```

### REST API Endpoints Prepared:

#### 1. Analyze Target URL
- **Endpoint**: `POST /api/v1/analyze`
- **Request Body**:
  ```json
  {
    "url": "https://example.com"
  }
  ```
- **Response Format**:
  ```json
  {
    "url": "https://example.com",
    "prediction": "phishing",
    "risk_score": 87,
    "confidence": 0.96,
    "risk_level": "HIGH",
    "features": {
      "url_length": 65,
      "domain_length": 22,
      "subdomains_count": 3,
      "is_ip_address": false,
      "has_https": true,
      "suspicious_keywords_count": 2
    },
    "explanation": [
      {
        "feature": "suspicious_keywords",
        "label": "Credential Harvester Keywords",
        "value": "login, verify",
        "impact": 0.35,
        "description": "Keywords associated with authentication theft."
      }
    ],
    "recommendation": {
      "status": "danger",
      "headline": "High Likelihood Phishing Vector",
      "advice": "Do not enter credentials or sensitive information."
    }
  }
  ```

#### 2. Scan Telemetry History
- **Endpoint**: `GET /api/v1/history`

#### 3. Security Analytics Summary
- **Endpoint**: `GET /api/v1/analytics`

#### 4. Model Evaluation Metrics
- **Endpoint**: `GET /api/v1/model/metrics`

#### 5. Health Check
- **Endpoint**: `GET /api/v1/health`

---

## 🔒 Security & Safe Engineering Standards

1. **Defensive Sandboxing**: PhishGuard never opens `window.open` or navigates to user-submitted URLs.
2. **Defanged Presentation**: All suspect URLs are defanged (`hxxp[://]`) to prevent accidental clicks.
3. **No Fabricated Model Metrics**: Evaluation metrics (Accuracy, ROC-AUC, Confusion Matrix) explicitly indicate awaiting model training telemetry when backend is not connected.
4. **Input Sanitization**: Malformed inputs, protocols, and port numbers are sanitized before processing.
