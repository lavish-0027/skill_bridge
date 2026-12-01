import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Auth Context & Route Guards
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LandingModeProvider } from './context/LandingModeContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/public/Home';
import FeaturesPage from './pages/public/FeaturesPage';
import CareersPage from './pages/public/CareersPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutPage from './pages/public/AboutPage';
import FAQPage from './pages/public/FAQPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Student Portal Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import CareerSelection from './pages/student/CareerSelection';
import SkillAssessment from './pages/student/SkillAssessment';
import AssessmentResult from './pages/student/AssessmentResult';
import SkillGap from './pages/student/SkillGap';
import Roadmap from './pages/student/Roadmap';
import Projects from './pages/student/Projects';
import ProjectDetails from './pages/student/ProjectDetails';
import Opportunities from './pages/student/Opportunities';
import OpportunityDetails from './pages/student/OpportunityDetails';
import CompanyPortal from './pages/student/CompanyPortal';
import ResumeAnalyzer from './pages/student/ResumeAnalyzer';
import AIAssistant from './pages/student/AIAssistant';

// Admin Portal Pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageCareers from './pages/admin/ManageCareers';
import ManageSkills from './pages/admin/ManageSkills';
import ManageProjects from './pages/admin/ManageProjects';
import ManageOpportunities from './pages/admin/ManageOpportunities';
import ManageUsers from './pages/admin/ManageUsers';
import ManageQuestions from './pages/admin/ManageQuestions';
import UserDetails from './pages/admin/UserDetails';

function App() {
  return (
    <ThemeProvider>
      <LandingModeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
            {/* 1. Public Portal Routes (with Navbar & Footer) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/faq" element={<FAQPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* 2. Protected Student Portal Routes (Authenticated Students & Admins) */}
            <Route
              path="/student"
              element={
                <ProtectedRoute>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/student/dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="careers" element={<CareerSelection />} />
              <Route path="assessment" element={<SkillAssessment />} />
              <Route path="assessment-result" element={<AssessmentResult />} />
              <Route path="skill-gap" element={<SkillGap />} />
              <Route path="roadmap" element={<Roadmap />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/:id" element={<ProjectDetails />} />
              <Route path="opportunities" element={<Opportunities />} />
              <Route path="opportunities/:id" element={<OpportunityDetails />} />
              <Route path="opportunities/:id/portal" element={<CompanyPortal />} />
              <Route path="resume-analyzer" element={<ResumeAnalyzer />} />
              <Route path="ai-assistant" element={<AIAssistant />} />
            </Route>

            {/* 3. Protected Admin Portal Routes (Requires role: 'admin') */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="careers" element={<ManageCareers />} />
              <Route path="skills" element={<ManageSkills />} />
              <Route path="assessment-questions" element={<ManageQuestions />} />
              <Route path="projects" element={<ManageProjects />} />
              <Route path="opportunities" element={<ManageOpportunities />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="users/:id" element={<UserDetails />} />
            </Route>

            {/* 4. Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LandingModeProvider>
  </ThemeProvider>
  );
}

export default App;
