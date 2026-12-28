import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"

import './index.css'
import {Authentication} from './pages/Authentication'
import Landing from './pages/Landing'
import VideoMeet from './pages/VideoMeet'
import HomeComponent from './pages/HomeComponent'
import History from './pages/History'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

import { AuthProvider } from './contexts/AuthProvider'
import ThemeProvider from './contexts/ThemeProvider'
import './main.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Navbar />

          <Routes>
            <Route path='/' element={<Landing />} />
            <Route path='/auth' element={<Authentication />} />
            <Route path='/video-meet' element={<VideoMeet />} />
            <Route path='/home' element={<HomeComponent />} />
            <Route path='/history' element={<History />} />
            <Route path='*' element={<h1 className="not-found">404 Not Found</h1>} />
          </Routes>

          <Footer />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  </StrictMode>
)