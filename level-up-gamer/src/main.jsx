import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles.css'
import App from './App'
import { CarritoProvider } from './context/CarritoContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter><CarritoProvider><App /></CarritoProvider></BrowserRouter>
)
