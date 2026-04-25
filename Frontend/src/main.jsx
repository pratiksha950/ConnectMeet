import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"

import './index.css'

// Pages
import Authentication from './pages/authentication'
import LandingPage from './pages/landing'
import VideoMeet from './pages/VideoMeet'

// ✅ IMPORT CONTEXT
import { AuthProvider } from './contexts/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>

      {/* ✅ WRAP HERE */}
      <AuthProvider>

        <Routes>
          <Route path='/' element={<LandingPage />} />
          <Route path='/auth' element={<Authentication />} />
          <Route path='/video-meet' element={<VideoMeet />} />
        </Routes>

      </AuthProvider>

    </Router>
  </StrictMode>
)