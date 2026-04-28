import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"

import './index.css'
import {Authentication} from './pages/Authentication'
import LandingPage from './pages/landing'
import VideoMeet from './pages/VideoMeet'
import HomeComponent from './pages/HomeComponent'
import History from './pages/History'

import { AuthProvider } from './contexts/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>

    
      <AuthProvider>

        <Routes>
          
          <Route path='/' element={<HomeComponent />} />
          <Route path='/auth' element={<Authentication />} />
         <Route path='/video-meet' element={<VideoMeet />} />
          <Route path='*' element={<h1>404 Not Found</h1>} />
          <Route path='/home' element={<LandingPage />} />
          <Route path='/history' element={<History />} />
        </Routes>

      </AuthProvider>

    </Router>
  </StrictMode>
)