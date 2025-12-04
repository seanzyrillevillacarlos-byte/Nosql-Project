import React, { useState, useRef } from 'react'

export default function CreatePostUI(){
  const [note, setNote] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [location, setLocation] = useState('')
  const [type, setType] = useState('')
  const [errors, setErrors] = useState({})
  const [response, setResponse] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const noteRef = useRef(null)
  const imageRef = useRef(null)
  const locationRef = useRef(null)
  const typeRef = useRef(null)

  const validateForm = () => {
    const newErrors = {}

    if (!note || note.trim() === '') {
      newErrors.note = 'Note is required'
    } else if (note.trim().length < 10) {
      newErrors.note = 'Note must be at least 10 characters'
    }

    if (!imageFile) {
      newErrors.imageFile = 'Image file is required'
    } else if (!['image/jpeg', 'image/png', 'image/gif'].includes(imageFile.type)) {
      newErrors.imageFile = 'Image must be JPEG, PNG, or GIF format'
    } else if (imageFile.size > 5 * 1024 * 1024) {
      newErrors.imageFile = 'Image file must be smaller than 5MB'
    }

    if (!location || location.trim() === '') {
      newErrors.location = 'Location is required'
    } else if (location.trim().length < 3) {
      newErrors.location = 'Location must be at least 3 characters'
    }

    setErrors(newErrors)

    if (!type || type.trim() === '') {
      newErrors.type = 'Disaster type is required'
    }

    if (newErrors.note) {
      noteRef.current?.focus()
      return false
    }
    if (newErrors.imageFile) {
      imageRef.current?.focus()
      return false
    }
    if (newErrors.location) {
      locationRef.current?.focus()
      return false
    }
    if (newErrors.type) {
      typeRef.current?.focus()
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

    try {
      setIsSubmitting(true)
      
      const formData = new FormData()
      formData.append('disasterNote', note)
      formData.append('disasterImage', imageFile)
      formData.append('disasterLocation', location)
      formData.append('disasterType', type)
      
      const username = localStorage.getItem('username')
      if (username) {
        formData.append('createdBy', username)
      }

      const res = await fetch('/api/posts/create', {
        method: 'POST',
        body: formData
      })

      let body
      try {
        body = await res.json()
      } catch (e) {
        body = { message: 'Server error: invalid response' }
      }

      setResponse({ ok: res.ok, body })

      if (res.ok) {
        setNote('')
        setImageFile(null)
        setLocation('')
        setType('')
        setTimeout(() => {
          window.location.hash = '#homepage'
        }, 1500)
      }
    } catch (err) {
      console.error('Create post fetch error:', err)
      setResponse({ ok: false, body: { message: 'Network error: ' + err.message } })
    }
    setIsSubmitting(false)
  }

  return (
    <div className="form-container">
      <h2 className="form-title">Post a Disaster</h2>
      <form onSubmit={submit}>
        <div className="form-group">
          <label className="form-label">Disaster Description</label>
          <textarea 
            className="form-textarea"
            ref={noteRef} 
            placeholder="Describe the disaster situation (minimum 10 characters)" 
            value={note} 
            onChange={e=>setNote(e.target.value)} 
            required 
            minLength={10}
          />
          {errors.note && <p className="form-error">{errors.note}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Upload Photo</label>
          <input 
            className="form-input"
            ref={imageRef} 
            type="file" 
            accept="image/jpeg,image/png,image/gif"
            onChange={e=>setImageFile(e.target.files?.[0] || null)} 
            required 
          />
          {errors.imageFile && <p className="form-error">{errors.imageFile}</p>}
          {imageFile && <p className="form-success">File selected: {imageFile.name}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Location</label>
          <input 
            className="form-input"
            ref={locationRef} 
            placeholder="Enter the location of the disaster" 
            value={location} 
            onChange={e=>setLocation(e.target.value)} 
            required 
            minLength={3}
          />
          {errors.location && <p className="form-error">{errors.location}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Disaster Type</label>
          <input 
            className="form-input"
            ref={typeRef}
            list="disaster-types"
            placeholder="Select or type a disaster type"
            value={type}
            onChange={e=>setType(e.target.value)}
            required
          />
          <datalist id="disaster-types">
            <option value="Typhoon" />
            <option value="Flood" />
            <option value="Earthquake" />
            <option value="Landslide" />
            <option value="Wildfire" />
            <option value="Tornado" />
            <option value="Volcanic Eruption" />
            <option value="Power Outage" />
            <option value="Gas Leak" />
            <option value="Building Collapse" />
            <option value="Water Contamination" />
            <option value="Pandemic" />
            <option value="Explosion" />
            <option value="Storm Surge" />
            <option value="Other" />
          </datalist>
          {errors.type && <p className="form-error">{errors.type}</p>}
        </div>

        <div className="form-actions">
          <button className="btn btn-warning" disabled={isSubmitting} type="submit">Submit Post</button>
          <button className="btn btn-outline" type="button" onClick={() => window.location.hash = '#homepage'}>Cancel</button>
        </div>
      </form>

      {response && !response.ok && response.body && response.body.message && (
        <div className="message message-error" style={{marginTop: 16}}>{response.body.message}</div>
      )}

      {response && response.ok && (
        <div className="message message-success" style={{marginTop: 16}}>{response.body.message || 'Post submitted successfully. Redirecting...'}</div>
      )}
    </div>
  )
}
