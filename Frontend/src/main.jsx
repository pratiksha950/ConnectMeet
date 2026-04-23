import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"

import './index.css'

// Pages
// import Authentication from './pages/authentication'
// import VideoMeetComponent from './pages/VideoMeet'
// import HomeComponent from './pages/home'
// import History from './pages/history'
import LandingPage from './pages/landing'

// Context
// import { AuthProvider } from './contexts/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
     
        <Routes>

          <Route path='/' element={<LandingPage />} />
          {/* <Route path='/auth' element={<Authentication />} />
          <Route path='/home' element={<HomeComponent />} />
          <Route path='/history' element={<History />} />
          <Route path='/:url' element={<VideoMeetComponent />} /> */}

        </Routes>
     
    </Router>
  </StrictMode>
)