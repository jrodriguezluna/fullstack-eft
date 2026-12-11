import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles.css'
import App from './App'
import { CarritoProvider } from './context/CarritoContext'
import { AuthProvider } from './context/AuthContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'sin-configurar'}>
    <BrowserRouter>
      <AuthProvider>
        <CarritoProvider><App /></CarritoProvider>
      </AuthProvider>
    </BrowserRouter>
  </GoogleOAuthProvider>
)
