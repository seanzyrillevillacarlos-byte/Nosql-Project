import React, { useEffect, useState } from 'react'

export default function AdminUserlist(){
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const loadUsers = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/admin/users')
      const data = await res.json()
      setUsers(Array.isArray(data.users) ? data.users : [])
    } catch (e) {
      alert('Failed to load users')
    }
    setIsLoading(false)
  }

  useEffect(() => { loadUsers() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return
    
    const adminID = localStorage.getItem('adminID')
    if (!adminID) {
      alert('Admin authentication required. Please log in again.')
      window.location.hash = '#login'
      return
    }

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminID })
      })
      const body = await res.json()
      if (res.ok) {
        alert(body.message || 'User deleted successfully')
        setUsers(prev => prev.filter(u => u.userID !== id))
      } else {
        if (res.status === 403 || body.field === 'adminID') {
          alert(body.message || 'Invalid admin credentials. You will be logged out.')
          localStorage.removeItem('adminID')
          localStorage.removeItem('adminName')
          window.location.hash = '#login'
        } else {
          alert(body.message || 'Failed to delete user')
        }
      }
    } catch (e) {
      alert('Network error: ' + e.message)
    }
  }

  return (
    <div>
      <div className="homepage-header">
        <h2 style={{margin:0}}>User List</h2>
        <div className="homepage-actions">
          <button
            className="btn btn-outline"
            onClick={() => {
              try {
                localStorage.removeItem('adminID')
                localStorage.removeItem('adminName')
                localStorage.removeItem('token')
              } catch (e) {}
              window.location.hash = '#login'
            }}
          >Logout</button>
        </div>
      </div>
      {isLoading && <p>Loading users...</p>}
      {!isLoading && users.length === 0 && (
        <div className="posts-empty">
          <p>No users found.</p>
        </div>
      )}
      {users.map(u => (
        <div key={u.userID} className="card" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <div>
            <div className="card-title" style={{marginBottom:6}}>{u.userName}</div>
            <div className="card-author">{u.email}</div>
          </div>
          <div>
            <button className="btn btn-outline" onClick={() => handleDelete(u.userID)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}
