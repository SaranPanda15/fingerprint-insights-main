# Software Requirements Specification (SRS)
## 1. Introduction
### 1.1 Purpose
The purpose of this document is to provide a comprehensive Software Requirements Specification (SRS) for the **Fingerprint Insights** project. It outlines the system architecture, technology stack, features, and modules implemented within the application.

### 1.2 Project Overview
Fingerprint Insights is an interactive web-based platform that leverages Artificial Intelligence (AI) to analyze fingerprint images. The platform enables users to upload fingerprint scans, predicts analytical insights/history based on patterns using the Google Gemini AI model, and maintains user specific histories of reports, bookmarks, and dashboard analytics.

## 2. Technology Stack
The application is built leveraging a modern, scalable, and responsive ecosystem:

### 2.1 Frontend
- **Framework:** React 18, Vite (for blazing fast builds)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Utility-first framework)
- **UI Components:** shadcn-ui, Radix UI (accessible, unstyled UI primitives)
- **State Management & Data Fetching:** React Query (@tanstack/react-query)
- **Routing:** React Router DOM
- **Forms & Validation:** React Hook Form, Zod (Schema-validation)
- **Data Visualization:** Recharts
- **PDF Generation (Client-Side):** jsPDF

### 2.2 Backend & Infrastructure
- **Backend as a Service (BaaS):** Supabase
- **Authentication:** Supabase Auth
- **Database:** Supabase PostgreSQL
- **Serverless Functions:** Supabase Edge Functions (Deno/TypeScript)

### 2.3 Artificial Intelligence / Machine Learning
- **AI Engine:** Google Gemini API (gemini-1.5-flash)
- **Use Case:** Analyzing uploaded fingerprint characteristics to generate predictive insights.

## 3. System Architecture
The platform is designed following a decoupled client-serverless architecture:
- the **React Client** serves the user interface and coordinates State Management.
- the **Supabase Backend** manages Authentication, PostgreSQL database interactions securely via Row Level Security (RLS).
- **Edge Functions** (Supabase) handle sensitive logic, specifically formatting and querying the Gemini API safely without exposing keys to the client.

## 4. Modules and Packages
### 4.1 Core Application Modules (src/pages)
- **Authentication:** `Login.tsx`, `Signup.tsx` for secure onboarding.
- **Dashboard (`Dashboard.tsx`):** The main interface surfacing key functionality.
- **Bookmarks (`Bookmarks.tsx`):** Allowing users to save and easily access specific fingerprint reports.
- **Profile (`Profile.tsx`):** User settings and management.
- **Reports (`Reports.tsx`):** Detailed historical records of past fingerprint insights.

### 4.2 Dashboard Sub-components (src/components/dashboard)
- **FingerprintUpload (`FingerprintUpload.tsx`):** A sophisticated drag-and-drop area handling image selection and multipart form upload flows.
- **PredictionHistory (`PredictionHistory.tsx`):** Interface element displaying previous AI predictions.
- **Dashboard Sidebar & Layout:** Structural UI elements providing seamless navigation.

### 4.3 Supabase Edge Functions (supabase/functions)
- **predict-fingerprint:** Receives image payload from the client, constructs the prompt, communicates with the Gemini API to analyze the fingerprint, and returns the AI-generated report.

## 5. Functional Requirements
1. **User Authentication:** Users can register, log in, and manage their profile securely.
2. **Fingerprint Upload:** Users can upload images of fingerprints natively via the browser.
3. **AI Analysis:** The system safely passes the uploaded image through a secure Edge Function to the Gemini AI model, parsing the received insights.
4. **History & Reports:** The system chronologically documents past analyses, viewable through dedicated report interfaces.
5. **Insights Bookmarking:** Allowing marking insights for faster retrieval later.

## 6. Non-Functional Requirements
- **Security:** All user data, including biometric imagery, is governed by stringent Supabase Auth and database RLS policies. API keys for Gemini are strictly retained within serverless edge nodes.
- **Responsiveness:** Ensuring usability across mobile and desktop clients utilizing Tailwind CSS constraints.
- **Performance:** Optimized bundle sizing and dynamic data reloading strategies driven by Vite and React Query.
