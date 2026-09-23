import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Mount failed: #root element is missing from index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)