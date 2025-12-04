import React from 'react'

export default function HomepageUI(){
  const [posts, setPosts] = React.useState([])
  const [skip, setSkip] = React.useState(0)
  const [hasMore, setHasMore] = React.useState(true)
  const [isLoading, setIsLoading] = React.useState(false)

  const handleLogout = () => {
    localStorage.removeItem('token')
    window.location.hash = '#login'
  }

  const handleCreatePost = () => {
    window.location.hash = '#createpost'
  }

  const fetchPosts = async (initial=false) => {
    if (isLoading) return
    setIsLoading(true)
    try {
      const res = await fetch(`/api/posts?skip=${initial ? 0 : skip}&limit=3`)
      const data = await res.json()
      const newItems = Array.isArray(data.posts) ? data.posts : []
      const existingIds = initial ? new Set() : new Set(posts.map(p => p.postID))
      const deduped = newItems.filter(p => !existingIds.has(p.postID))
      const next = initial ? deduped : posts.concat(deduped)
      setPosts(next)
      const nextSkip = (initial ? 0 : skip) + newItems.length
      setSkip(nextSkip)
      if (data.total !== undefined) {
        setHasMore(next.length < data.total)
      } else {
        setHasMore(newItems.length === 3)
      }
    } catch (e) {
      console.error('Fetch posts error:', e)
    }
    setIsLoading(false)
  }

  React.useEffect(() => { fetchPosts(true) }, [])

  const loadMore = () => fetchPosts(false)

  return (
    <div>
      <div className="homepage-header">
        <h2 style={{margin: 0}}>Disaster Posts</h2>
        <div className="homepage-actions">
          <button className="btn btn-warning" onClick={handleCreatePost}>Create Post</button>
          <button className="btn btn-outline" onClick={() => window.location.hash = '#postlist'}>My Posts</button>
          <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
        </div>
      </div>
      
      <div className="posts-container">
        {posts.length === 0 && !isLoading && (
          <div className="posts-empty">
            <p>No disaster posts yet.</p>
            <p>Be the first to post a situation in your community.</p>
          </div>
        )}
        
        {posts.map(p => (
          <div key={p.postID} className="card">
            <div className="card-header">
              <span className="card-title">{p.disasterType || 'Disaster Post'}</span>
              <span className="card-author">by {p.createdBy || 'Unknown'}</span>
            </div>
            <div className="card-location">{p.disasterLocation}</div>
            <p className="card-note">{p.disasterNote}</p>
            {p.disasterImage && (
              <img className="card-image" src={p.disasterImage.startsWith('http') ? p.disasterImage : `/uploads/${p.disasterImage}`} alt="disaster" />
            )}
          </div>
        ))}
        
        {hasMore && posts.length > 0 && (
          <div className="load-more-container">
            <button className="btn btn-secondary" onClick={loadMore} disabled={isLoading}>
              {isLoading ? 'Loading...' : 'Load more posts'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
