import React, { useState, useRef } from 'react'

export default function RegisterUI(){
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [response, setResponse] = useState(null)
  const [validation, setValidation] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const usernameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const submit = async (e) => {
    e.preventDefault()
    setResponse(null)
    setValidation(null)

    const emailRegex = /^\S+@\S+\.\S+$/
    const usernameRegex = /^[A-Za-z0-9\s.'-]{3,}$/

    if (!username || !usernameRegex.test(username.trim())) {
      setValidation('Please enter a valid full name (letters, numbers, spaces, 3+ characters).')
      usernameRef.current && usernameRef.current.focus()
      return
    }
    if (!email || !emailRegex.test(email)) {
      setValidation('Please enter a valid community email address.')
      emailRef.current && emailRef.current.focus()
      return
    }
    if (!password || password.length < 6) {
      setValidation('Please choose a password with at least 6 characters.')
      passwordRef.current && passwordRef.current.focus()
      return
    }
    try{
      setIsSubmitting(true)
      const res = await fetch('/api/auth/register', {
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
      if (!res.ok && body && body.field) {
        setValidation(body.message || 'Please choose a different ' + body.field)
        if (body.field === 'email') emailRef.current && emailRef.current.focus()
        if (body.field === 'username') usernameRef.current && usernameRef.current.focus()
        return
      }
      if(res.ok) {
        try { localStorage.setItem('registered_message', body.message || 'Registration successful. Please sign in.') } catch(e) {}
      }
      if (res.ok) {
        window.location.hash = '#login'
      }
    }catch(err){
      console.error('Register fetch error:', err)
      setResponse({ ok:false, body:{ message: 'Network error: ' + err.message } })
    }
    setIsSubmitting(false)
  }

  return (
    <div className="auth-container">
      <div className="form-container">
        <h2 className="form-title">Register Account</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" ref={usernameRef} placeholder="Your username" value={username} onChange={e=>setUsername(e.target.value)} required minLength={3} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" ref={emailRef} placeholder="your.email@domain.org" value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" ref={passwordRef} placeholder="At least 6 characters" value={password} onChange={e=>setPassword(e.target.value)} type="password" required minLength={6} />
          </div>
          <div className="form-actions">
            <button className="btn btn-success" disabled={isSubmitting} type="submit">Create account</button>
          </div>
        </form>

        {validation && (
          <div className="message message-error" style={{marginTop: 16}}>{validation}</div>
        )}

        {response && !response.ok && response.body && response.body.message && (
          <div className="message message-error" style={{marginTop: 16}}>{response.body.message}</div>
        )}

        {response && response.ok && (
          <div className="message message-success" style={{marginTop: 16}}>{response.body.message || 'Registration successful. Redirecting to login...'}</div>
        )}
      </div>
    </div>
  )
}
