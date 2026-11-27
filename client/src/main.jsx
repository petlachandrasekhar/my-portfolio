import React, { lazy, Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

const AdminApp = lazy(() => import('./AdminApp.jsx'))
const Root = /^\/admin\/?$/.test(window.location.pathname) ? AdminApp : App

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<main className="admin-page"><p role="status">Loading page...</p></main>}>
      <Root />
    </Suspense>
  </React.StrictMode>,
)
