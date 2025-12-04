import React, { useState, useEffect, useRef } from 'react'

export default function LoginUI(){
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [response, setResponse] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registeredMessage, setRegisteredMessage] = useState(null)
  const usernameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const validateForm = () => {
    const newErrors = {}

    if (!username || username.trim() === '') {
      newErrors.username = 'Username is required'
    }

    if (!email || email.trim() === '') {
      newErrors.email = 'Email is required'
    } else {
      const emailRegex = /^\S+@\S+\.\S+$/
      if (!emailRegex.test(email)) {
        newErrors.email = 'Please enter a valid email address'
      }
    }

    if (!password || password.trim() === '') {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)

    if (newErrors.username) {
      usernameRef.current?.focus()
      return false
    }
    if (newErrors.email) {
      emailRef.current?.focus()
      return false
    }
    if (newErrors.password) {
      passwordRef.current?.focus()
      return false
    }

    return true
  }

  const submit = async (e) => {
    e.preventDefault()
    setResponse(null)

    if (!validateForm()) {
      return
    }

    const adminEmail = (email || '').toLowerCase()
    if (adminEmail.includes('@admin')) {
      try {
        setIsSubmitting(true)
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminName: username, password })
        })
        
        let body
        try {
          body = await res.json()
        } catch (e) {
          body = { message: 'Server error: invalid response' }
        }
        
        setResponse({ ok: res.ok, body })
        
        if (res.ok && body.admin) {
          localStorage.setItem('adminID', body.admin.adminID)
          localStorage.setItem('adminName', body.admin.adminName)
          if (body.token) {
            localStorage.setItem('token', body.token)
          }
          window.location.hash = '#adminusers'
        }
      } catch (err) {
        console.error('Admin login fetch error:', err)
        setResponse({ ok: false, body: { message: 'Network error: ' + err.message } })
      }
      setIsSubmitting(false)
      return
    }

    try{
      setIsSubmitting(true)
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      })
      
      let body
      try {
        body = await res.json()
      } catch (e) {
        body = { message: 'Server error: invalid response' }
      }
      
      setResponse({ ok: res.ok, body })
      
      if(res.ok && body.token) {
        localStorage.setItem('token', body.token)
        if (body.user && body.user.userName) {
          localStorage.setItem('username', body.user.userName)
        }
        window.location.hash = '#homepage'
      }
    }catch(err){
      console.error('Login fetch error:', err)
      setResponse({ ok:false, body:{ message: 'Network error: ' + err.message } })
    }
    setIsSubmitting(false)
  }

  useEffect(()=>{
    try{
      const msg = localStorage.getItem('registered_message')
      if (msg) {
        setRegisteredMessage(msg)
        localStorage.removeItem('registered_message')
      }
    }catch(e){}
  }, [])

  return (
    <div className="auth-container">
      <div className="form-container">
        <h2 className="form-title">Log In</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" ref={usernameRef} placeholder="Your username" value={username} onChange={e=>setUsername(e.target.value)} />
            {errors.username && <p className="form-error">{errors.username}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" ref={emailRef} placeholder="your.email@domain.org" value={email} onChange={e=>setEmail(e.target.value)} type="email" />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" ref={passwordRef} placeholder="Your account password" value={password} onChange={e=>setPassword(e.target.value)} type="password" />
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" disabled={isSubmitting} type="submit">Log in</button>
          </div>
        </form>

        {registeredMessage && (
          <div className="message message-success" style={{marginTop: 16}}>{registeredMessage}</div>
        )}

        {response && !response.ok && response.body && response.body.message && (
          <div className="message message-error" style={{marginTop: 16}}>{response.body.message}</div>
        )}

        {response && response.ok && (
          <div className="message message-success" style={{marginTop: 16}}>{response.body.message || 'Login successful.'}</div>
        )}
      </div>
    </div>
  )
}
