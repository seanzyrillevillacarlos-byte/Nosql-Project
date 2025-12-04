import React from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import RegisterUI from './RegisterUI'
import LoginUI from './LoginUI'
import HomepageUI from './HomepageUI'
import AdminUserlist from './AdminUserlist'
import CreatePostUI from './CreatePostUI'
import Postlist from './Postlist'

function App(){
  const [view, setView] = React.useState(() => {
    const h = (window.location.hash || '').replace('#','')
    const token = localStorage.getItem('token')
    const adminID = localStorage.getItem('adminID')
    
    if (adminID && (h === 'register' || h === 'login' || h === '')) {
      return 'adminusers'
    }
    
    if (token && !adminID && (h === 'register' || h === 'login' || h === '')) {
      return 'homepage'
    }
    
    if (!token && !adminID && (h === 'homepage' || h === 'createpost' || h === 'postlist')) {
      return 'login'
    }
    
    if (!adminID && h === 'adminusers') {
      return 'login'
    }

    return h === 'login' ? 'login' : h === 'homepage' ? 'homepage' : h === 'createpost' ? 'createpost' : h === 'postlist' ? 'postlist' : h === 'adminusers' ? 'adminusers' : 'register'
  })

  React.useEffect(() => {
    const onHash = () => {
      const h = (window.location.hash || '').replace('#','')
      const token = localStorage.getItem('token')
      const adminID = localStorage.getItem('adminID')
      
      if (adminID && (h === 'register' || h === 'login' || h === '')) {
        setView('adminusers')
        window.location.hash = '#adminusers'
        return
      }
      
      if (token && !adminID && (h === 'register' || h === 'login' || h === '')) {
        setView('homepage')
        window.location.hash = '#homepage'
        return
      }
      
      if (!token && !adminID && (h === 'homepage' || h === 'createpost' || h === 'postlist')) {
        setView('login')
        window.location.hash = '#login'
        return
      }
      
      if (!adminID && h === 'adminusers') {
        setView('login')
        window.location.hash = '#login'
        return
      }

      if (h === 'login' || h === 'register' || h === 'homepage' || h === 'createpost' || h === 'postlist' || h === 'adminusers') setView(h)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return (
    <div className="app-container">
      <header className="header">
        <h1>CDIS</h1>
        {(view === 'register' || view === 'login') && (
          <nav className="nav-buttons">
            <button className="btn btn-secondary" onClick={()=>{setView('register'); window.location.hash = '#register'}}>Register</button>
            <button className="btn btn-primary" onClick={()=>{setView('login'); window.location.hash = '#login'}}>Login</button>
          </nav>
        )}
      </header>
      <main>
        {view === 'register' ? <RegisterUI /> : view === 'login' ? <LoginUI /> : view === 'createpost' ? <CreatePostUI /> : view === 'postlist' ? <Postlist /> : view === 'adminusers' ? <AdminUserlist /> : <HomepageUI />}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(React.createElement(App))
