import React, { useState, useEffect } from 'react'

export default function Postlist() {
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchMyPosts = async () => {
    setIsLoading(true)
    try {
      const username = localStorage.getItem('username')
      if (!username) {
        alert('Please log in to view your posts')
        window.location.hash = '#login'
        return
      }
      
      const res = await fetch(`/api/posts/my?username=${encodeURIComponent(username)}`)
      const data = await res.json()
      setPosts(data.posts || [])
    } catch (e) {
      console.error('Fetch my posts error:', e)
      alert('Failed to load your posts')
    }
    setIsLoading(false)
  }

  useEffect(() => {
    fetchMyPosts()
  }, [])

  const handleArchive = async (postID) => {
    try {
      const res = await fetch('/api/posts/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postID })
      })
      const body = await res.json()
      if (res.ok) {
        alert(body.message || 'Post archived successfully')
        setPosts(prev => prev.map(p => p.postID === postID ? { ...p, archiveStatus: true } : p))
      } else {
        alert(body.message || 'Failed to archive post')
      }
    } catch (e) {
      alert('Network error: ' + e.message)
    }
  }

  const handleDelete = async (postID) => {
    if (!confirm('Delete this post? This action cannot be undone.')) return
    
    try {
      const res = await fetch(`/api/posts/${postID}`, {
        method: 'DELETE'
      })
      const body = await res.json()
      if (res.ok) {
        alert(body.message || 'Post deleted successfully')
        setPosts(prev => prev.filter(p => p.postID !== postID))
      } else {
        alert(body.message || 'Failed to delete post')
      }
    } catch (e) {
      alert('Network error: ' + e.message)
    }
  }

  return (
    <div>
      <div className="homepage-header">
        <h2 style={{margin: 0}}>My Posts</h2>
        <div className="homepage-actions">
          <button className="btn btn-outline" onClick={() => window.location.hash = '#homepage'}>Back to Feed</button>
        </div>
      </div>

      <div className="posts-container">
        {isLoading && <p>Loading your posts...</p>}
        
        {!isLoading && posts.length === 0 && (
          <div className="posts-empty">
            <p>You haven't created any posts yet.</p>
            <p>Go back to the homepage and post a disaster in your community.</p>
          </div>
        )}

        {posts.map(p => (
          <div key={p.postID} className="card">
            <div className="card-header" style={{flexDirection:'column', alignItems:'stretch'}}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <span className="card-title">{p.disasterType || 'Disaster Post'}</span>
                <span className="card-author">by {p.createdBy || 'Unknown'}</span>
              </div>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8}}>
                <span className={`card-badge ${p.archiveStatus ? 'badge-archived' : 'badge-active'}`}>{p.archiveStatus ? 'Archived' : 'Active'}</span>
                <div>
                  <button 
                    className="btn btn-outline" 
                    onClick={() => !p.archiveStatus && handleArchive(p.postID)}
                    style={{marginRight: 8}}
                    disabled={p.archiveStatus}
                    title={p.archiveStatus ? 'This post is already archived' : 'Archive this post'}
                  >
                    {p.archiveStatus ? 'Archived' : 'Archive'}
                  </button>
                  <button 
                    className="btn btn-outline" 
                    onClick={() => handleDelete(p.postID)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
            <div className="card-location">{p.disasterLocation}</div>
            <p className="card-note">{p.disasterNote}</p>
            {p.disasterImage && (
              <img 
                className="card-image" 
                src={p.disasterImage.startsWith('http') ? p.disasterImage : `/uploads/${p.disasterImage}`} 
                alt="disaster" 
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
