import { useEffect, useMemo, useState } from 'react'
import AudioPlayer from './components/AudioPlayer.jsx'
import { fetchSongs, fetchSongsByGenre, searchSongs } from './services/songs.js'
import './App.css'

const pages = [
  { id: 'home', label: 'Home', icon: 'home', group: 'Discover' },
  { id: 'explore', label: 'Explore', icon: 'explore', group: 'Discover' },
  { id: 'tamil', label: 'Tamil Music', icon: 'music', group: 'Your sounds' },
  { id: 'telugu', label: 'Telugu Music', icon: 'music', group: 'Your sounds' },
  { id: 'happy', label: 'Happy', icon: 'sparkle', group: 'Moods' },
  { id: 'sad', label: 'Sad', icon: 'music', group: 'Moods' },
  { id: 'travel', label: 'Travel', icon: 'explore', group: 'Moods' },
  { id: 'vibe', label: 'Vibe', icon: 'trend', group: 'Moods' },
  { id: 'melody', label: 'Melody', icon: 'music', group: 'Moods' },
  { id: 'library', label: 'My Library', icon: 'library', group: 'Your collection' },
  { id: 'uploads', label: 'My Uploads', icon: 'upload', group: 'Your collection' },
  { id: 'downloads', label: 'Downloads', icon: 'download', group: 'Your collection' },
  { id: 'favorites', label: 'Favorites', icon: 'heart', group: 'Your collection' },
  { id: 'playlists', label: 'Playlists', icon: 'playlist', group: 'Your collection' },
  { id: 'recent', label: 'Recently Played', icon: 'clock', group: 'Your collection' },
  { id: 'settings', label: 'Settings', icon: 'settings', group: 'Preferences' },
]

const iconPaths = {
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  explore: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3.8 5.2-2.2 5.3-5.3 2.2 2.2-5.3z',
  trend: 'M3 17 9 11l4 4 8-9M15 6h6v6',
  music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3c1.7 0 3 1.3 3 3Zm12-2a3 3 0 1 1-3-3c1.7 0 3 1.3 3 3Z',
  library: 'M4 5h16M4 10h16M4 15h11M4 20h11',
  upload: 'M12 16V4m0 0L7 9m5-5 5 5M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4',
  download: 'M12 4v12m0 0 5-5m-5 5-5-5M5 17v3h14v-3',
  heart: 'M20.8 8.8c0 5.4-8.8 10.2-8.8 10.2S3.2 14.2 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z',
  playlist: 'M4 6h12M4 11h12M4 16h8m7-2v7l5-3.5z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-16v6l4 2',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2m9-9h-2M5 12H3m15.4-6.4L17 7m-10 10-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6',
  search: 'm20 20-4.5-4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  bell: 'M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4',
  user: 'M20 21a8 8 0 0 0-16 0m8-10a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z',
  back: 'm15 18-6-6 6-6',
  forward: 'm9 18 6-6-6-6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm18 6-12 12M6 6l12 12',
  play: 'm8 5 12 7-12 7z',
  pause: 'M8 5h3v14H8zm6 0h3v14h-3z',
  chevron: 'm9 18 6-6-6-6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  sparkle: 'm12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Zm7 12 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z',
  volume: 'M11 5 6 9H3v6h3l5 4zm4 4a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12',
}

const artworkUrl = (image, width = 560) =>
  `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=85`

function Icon({ name, size = 20, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}

function readFavorites() {
  try {
    const saved = window.localStorage.getItem('auvyra-favorites')
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.warn('Could not read AUVYRA favorites from local storage.', error)
    return []
  }
}

function TrackCard({ track, favorite, onFavorite, onOpen }) {
  return (
    <article className="track-card">
      <button
        className={`track-art art-${track.color}`}
        type="button"
        onClick={() => onOpen(track)}
        aria-label={`Select ${track.title} for playback`}
        title="Select for player"
      >
        {track.cover_url ? (
          <img src={track.cover_url} alt="" loading="lazy" />
        ) : (
          <span className="track-art-placeholder" aria-hidden="true"><Icon name="music" size={30} /></span>
        )}
        <span className="art-shade" />
        <span className="track-play" aria-hidden="true">
          <Icon name="play" size={19} />
        </span>
      </button>
      <div className="track-meta">
        <div className="track-copy">
          <h3>{track.title}</h3>
          <p>{track.artist}</p>
        </div>
        <button
          type="button"
          className={`icon-button favorite-button ${favorite ? 'is-favorite' : ''}`}
          onClick={() => onFavorite(track.id)}
          aria-label={favorite ? `Remove ${track.title} from favorites` : `Add ${track.title} to favorites`}
          title={favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Icon name="heart" size={18} />
        </button>
      </div>
      <p className="track-subtitle">
        {track.album || track.genre || 'AUVYRA'}
        {track.duration != null && <> <span>·</span> {formatDuration(track.duration)}</>}
      </p>
    </article>
  )
}

function formatDuration(value) {
  const seconds = Number(value)
  if (!Number.isFinite(seconds) || seconds < 0) return ''
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`
}

function DataMessage({ loading, error, empty, onRetry, onExplore, emptyTitle, emptyDescription }) {
  if (loading) {
    return <div className="data-message" role="status">Loading songs from your library…</div>
  }
  if (error) {
    return (
      <div className="data-message data-error" role="alert">
        <strong>Could not load your songs</strong>
        <p>{error}</p>
        <button type="button" className="outline-button" onClick={onRetry}>Try again</button>
      </div>
    )
  }
  if (empty) {
    return (
      <div className="data-message data-empty">
        <strong>{emptyTitle || 'No songs to show yet'}</strong>
        <p>{emptyDescription || 'Check that the songs table has records, the read-access policy permits this request, and the selected genre matches a stored value.'}</p>
        {onExplore && <button type="button" className="outline-button" onClick={onExplore}>Explore music</button>}
      </div>
    )
  }
  return null
}

function Sidebar({ activePage, onNavigate, mobileOpen, onClose }) {
  const groups = [...new Set(pages.map((page) => page.group))]

  return (
    <>
      {mobileOpen && <button className="drawer-scrim" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <button className="brand-lockup" type="button" onClick={() => onNavigate('home')} aria-label="AUVYRA home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="brand-name">AUVYRA<span>.</span></span>
        </button>
        <div className="sidebar-scroll">
          {groups.map((group) => (
            <section className="nav-group" key={group}>
              <p className="nav-heading">{group}</p>
              {pages.filter((page) => page.group === group).map((page) => (
                <button
                  type="button"
                  className={`nav-link ${activePage === page.id ? 'nav-active' : ''}`}
                  key={page.id}
                  onClick={() => {
                    onNavigate(page.id)
                    onClose()
                  }}
                  aria-current={activePage === page.id ? 'page' : undefined}
                >
                  <Icon name={page.icon} size={19} />
                  <span>{page.label}</span>
                  {page.id === 'favorites' && <span className="nav-count">♡</span>}
                </button>
              ))}
            </section>
          ))}
          <div className="sidebar-note">
            <span className="note-icon"><Icon name="sparkle" size={17} /></span>
            <p>Your sound, your space.</p>
            <span>Made for the moments in between.</span>
          </div>
        </div>
        <div className="sidebar-footer">
          <div className="avatar avatar-small">SK</div>
          <div><strong>SK</strong><span>Personal space</span></div>
          <Icon name="chevron" size={16} />
        </div>
      </aside>
    </>
  )
}

function App() {
  const initialRoute = window.history.state?.auvPath || window.location.pathname.slice(1) || 'home'
  const [activePage, setActivePage] = useState(
    pages.some((page) => page.id === initialRoute) || initialRoute === 'search' ? initialRoute : 'home',
  )
  const [historyPosition, setHistoryPosition] = useState(window.history.state?.auvIndex || 0)
  const [furthestPosition, setFurthestPosition] = useState(window.history.state?.auvIndex || 0)
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState(readFavorites)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [selectedTrack, setSelectedTrack] = useState(null)
  const [songQueue, setSongQueue] = useState([])
  const [songs, setSongs] = useState([])
  const [songsLoading, setSongsLoading] = useState(true)
  const [songsError, setSongsError] = useState('')
  const [reloadSongs, setReloadSongs] = useState(0)

  useEffect(() => {
    const currentState = window.history.state
    if (!currentState?.auvPath) {
      window.history.replaceState(
        { auvPath: activePage, auvIndex: 0 },
        '',
        activePage === 'home' ? '/' : `/${activePage}`,
      )
    }

    const handlePopState = (event) => {
      const path = event.state?.auvPath || window.location.pathname.slice(1) || 'home'
      const nextPage = pages.some((page) => page.id === path) || path === 'search' ? path : 'home'
      const nextPosition = event.state?.auvIndex ?? 0
      setActivePage(nextPage)
      setHistoryPosition(nextPosition)
      setFurthestPosition((furthest) => Math.max(furthest, nextPosition))
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [activePage])

  useEffect(() => {
    window.localStorage.setItem('auvyra-favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    let isCurrentRequest = true
    let timeoutId
    const searchTerm = query.trim()

    const loadSongs = async () => {
      setSongsLoading(true)
      setSongsError('')
      try {
        if (activePage === 'search' && !searchTerm) {
          setSongs([])
          return
        }

        let results
        if (activePage === 'search') {
          results = await searchSongs(searchTerm)
        } else if (activePage === 'tamil' || activePage === 'telugu') {
          const genre = activePage === 'tamil' ? 'Tamil' : 'Telugu'
          results = await fetchSongsByGenre(genre)
        } else if (['happy', 'sad', 'travel', 'vibe', 'melody'].includes(activePage)) {
          const genre = activePage.charAt(0).toUpperCase() + activePage.slice(1)
          results = await fetchSongsByGenre(genre)
        } else if (['uploads', 'downloads', 'playlists', 'recent'].includes(activePage)) {
          results = []
        } else {
          results = await fetchSongs()
        }

        if (isCurrentRequest) setSongs(results)
      } catch (error) {
        if (isCurrentRequest) {
          setSongs([])
          setSongsError(error instanceof Error ? error.message : 'An unexpected error occurred while loading songs.')
        }
      } finally {
        if (isCurrentRequest) setSongsLoading(false)
      }
    }

    timeoutId = window.setTimeout(loadSongs, activePage === 'search' ? 250 : 0)
    return () => {
      isCurrentRequest = false
      window.clearTimeout(timeoutId)
    }
  }, [activePage, query, reloadSongs])

  const navigate = (pageId) => {
    if (pageId === activePage) return
    const nextPosition = historyPosition + 1
    const path = pageId === 'home' ? '/' : `/${pageId}`
    window.history.pushState({ auvPath: pageId, auvIndex: nextPosition }, '', path)
    setActivePage(pageId)
    setHistoryPosition(nextPosition)
    setFurthestPosition(nextPosition)
    setNoticeOpen(false)
    setProfileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const visibleSongs = useMemo(() => {
    if (activePage === 'favorites' || activePage === 'library') {
      return songs.filter((song) => favorites.includes(song.id))
    }
    return songs
  }, [activePage, favorites, songs])

  const tamilSongs = useMemo(
    () => songs.filter((song) => song.genre?.toLowerCase() === 'tamil'),
    [songs],
  )
  const teluguSongs = useMemo(
    () => songs.filter((song) => song.genre?.toLowerCase() === 'telugu'),
    [songs],
  )

  const handleFavorite = (trackId) => {
    const isFavorite = favorites.includes(trackId)
    setFavorites((current) => (
      isFavorite ? current.filter((id) => id !== trackId) : [...current, trackId]
    ))
    const track = songs.find((item) => item.id === trackId)
    if (track) {
      setToast(isFavorite ? `Removed ${track.title} from Favorites` : `Added ${track.title} to Favorites`)
    }
  }

  const handleTrackOpen = (track, queue) => {
    setSongQueue(queue)
    setSelectedTrack(track)
    setToast(`Selected ${track.title}`)
  }

  const currentPage = pages.find((page) => page.id === activePage)
  const pageTitle = activePage === 'search' ? 'Search results' : currentPage?.label || 'Explore'
  const pageDescription = {
    explore: 'Tamil and Telugu music, picked for your mood.',
    tamil: 'Tamil songs, sorted into the moods you love.',
    telugu: 'Telugu songs, sorted into the moods you love.',
    happy: 'Bright songs for a lighter kind of day.',
    sad: 'Gentle songs for the quieter moments.',
    travel: 'Songs to take along wherever you go.',
    vibe: 'Easy-going sounds to set your own pace.',
    melody: 'Melodies to slow down and stay with.',
    library: 'Everything you choose to keep, together.',
    uploads: 'Your personal collection, ready when you are.',
    downloads: 'Your saved listening, all in one place.',
    favorites: 'The tracks that stay with you.',
    playlists: 'Thoughtful collections for every kind of day.',
    recent: 'Pick up right where the music left you.',
    settings: 'Make your listening space feel like yours.',
    search: 'Results from your AUVYRA music library.',
  }[activePage] || 'A little more of what you love.'

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-leading">
            <button className="icon-button mobile-menu-button" type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Icon name="menu" />
            </button>
            <div className="history-controls">
              <button
                className="icon-button history-button"
                type="button"
                onClick={() => window.history.back()}
                disabled={historyPosition === 0}
                aria-label="Go to previous page"
                title="Previous page"
              >
                <Icon name="back" size={19} />
              </button>
              <button
                className="icon-button history-button"
                type="button"
                onClick={() => window.history.forward()}
                disabled={historyPosition >= furthestPosition}
                aria-label="Go to next page"
                title="Next page"
              >
                <Icon name="forward" size={19} />
              </button>
            </div>
            <label className="search-field">
              <Icon name="search" size={19} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && query.trim()) navigate('search')
                }}
                placeholder="Search songs, artists, albums..."
                aria-label="Search music"
              />
              <kbd>↵</kbd>
            </label>
          </div>
          <div className="topbar-actions">
            <button
              className={`icon-button notification-button ${noticeOpen ? 'button-selected' : ''}`}
              type="button"
              onClick={() => {
                setNoticeOpen((open) => !open)
                setProfileOpen(false)
              }}
              aria-label="Notifications"
              aria-expanded={noticeOpen}
            >
              <Icon name="bell" size={19} />
              <span className="notification-dot" />
            </button>
            <button className="profile-button" type="button" onClick={() => {
              setProfileOpen((open) => !open)
              setNoticeOpen(false)
            }} aria-expanded={profileOpen}>
              <span className="avatar">SK</span>
              <span className="profile-copy"><strong>SK</strong><small>Personal account</small></span>
              <Icon name="chevron" size={15} />
            </button>
          </div>
          {noticeOpen && (
            <div className="topbar-popover notification-popover">
              <span className="popover-kicker">ALL CAUGHT UP</span>
              <strong>Nothing new just yet</strong>
              <p>Your latest music updates will find you here.</p>
            </div>
          )}
          {profileOpen && (
            <div className="topbar-popover profile-popover">
              <strong>Your listening space</strong>
              <button type="button" onClick={() => navigate('library')}>Open my library <Icon name="arrow" size={15} /></button>
              <button type="button" onClick={() => navigate('settings')}>Account settings <Icon name="settings" size={15} /></button>
            </div>
          )}
        </header>

        <div className="page-content">
          {activePage === 'home' ? (
            <>
              <section className="welcome-row">
                <div>
                  <span className="eyebrow"><span className="eyebrow-line" /> YOUR SOUND, YOUR SPACE</span>
                  <h1>Hi, Sasikumar<span className="greeting-dot">.</span></h1>
                  <p className="welcome-copy">Welcome to your AUVYRA listening space.</p>
                </div>
                <div className="date-chip"><span className="live-dot" /> CURATED FOR YOU</div>
              </section>

              <section className="feature-banner">
                <img src={artworkUrl('photo-1516280440614-37939bbacd81', 1400)} alt="" />
                <div className="feature-vignette" />
                <div className="feature-content">
                  <span className="feature-label"><Icon name="sparkle" size={14} /> AUVYRA SELECTS <span>·</span> THIS WEEK</span>
                  <h2>Somewhere<br />between <em>then</em><br />and now.</h2>
                  <p>New sounds for the in-between moments.</p>
                  <button type="button" className="primary-button" onClick={() => navigate('explore')}>
                    Explore the collection <Icon name="arrow" size={17} />
                  </button>
                </div>
                <div className="feature-index"><span>01</span> / 04</div>
                <div className="feature-orbit" aria-hidden="true"><span /><span /><span /></div>
              </section>

              <section className="quick-mix" aria-label="Choose a mood">
                {[
                  { title: 'Happy', subtitle: 'A brighter kind of day', image: 'photo-1492684223066-81342ee5ff30', color: 'amber', page: 'happy' },
                  { title: 'Sad', subtitle: 'For the softer moments', image: 'photo-1519682337058-a94d519337bc', color: 'blue', page: 'sad' },
                  { title: 'Travel', subtitle: 'Take the music with you', image: 'photo-1506157786151-b8491531f063', color: 'rose', page: 'travel' },
                  { title: 'Vibe', subtitle: 'Find your own rhythm', image: 'photo-1470225620780-dba8ba36b745', color: 'violet', page: 'vibe' },
                  { title: 'Melody', subtitle: 'Stay with the feeling', image: 'photo-1516280440614-37939bbacd81', color: 'blue', page: 'melody' },
                ].map((item) => (
                  <button className={`mix-tile mix-${item.color}`} key={item.title} type="button" onClick={() => navigate(item.page)}>
                    <img src={artworkUrl(item.image, 340)} alt="" loading="lazy" />
                    <span className="mix-overlay" />
                    <span className="mix-copy"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
                    <span className="mix-arrow"><Icon name="arrow" size={16} /></span>
                  </button>
                ))}
              </section>

              <DataMessage
                loading={songsLoading}
                error={songsError}
                empty={!songs.length && !songsLoading && !songsError}
                emptyTitle="Your Supabase library is empty"
                emptyDescription="Add songs to the songs table, or check its read-access policy."
                onRetry={() => setReloadSongs((count) => count + 1)}
              />
              {!songsLoading && !songsError && songs.length > 0 && (
                <>
                  {tamilSongs.length > 0 && (
                    <section className="music-section">
                      <div className="section-heading">
                        <div><span className="section-kicker">TAMIL PICKS</span><h2>Tamil songs</h2></div>
                        <button type="button" className="text-link" onClick={() => navigate('tamil')}>See all <Icon name="arrow" size={16} /></button>
                      </div>
                      <div className="track-grid">
                        {tamilSongs.map((song) => (
                          <TrackCard key={song.id} track={song} favorite={favorites.includes(song.id)} onFavorite={handleFavorite} onOpen={(selected) => handleTrackOpen(selected, tamilSongs)} />
                        ))}
                      </div>
                    </section>
                  )}
                  {teluguSongs.length > 0 && (
                    <section className="music-section second-section">
                      <div className="section-heading">
                        <div><span className="section-kicker">TELUGU PICKS</span><h2>Telugu songs</h2></div>
                        <button type="button" className="text-link" onClick={() => navigate('telugu')}>See all <Icon name="arrow" size={16} /></button>
                      </div>
                      <div className="track-grid">
                        {teluguSongs.map((song) => (
                          <TrackCard key={song.id} track={song} favorite={favorites.includes(song.id)} onFavorite={handleFavorite} onOpen={(selected) => handleTrackOpen(selected, teluguSongs)} />
                        ))}
                      </div>
                    </section>
                  )}
                  {!tamilSongs.length && !teluguSongs.length && (
                    <section className="music-section">
                      <div className="section-heading">
                        <div><span className="section-kicker">FROM YOUR SUPABASE LIBRARY</span><h2>All songs</h2></div>
                        <button type="button" className="text-link" onClick={() => navigate('explore')}>Explore <Icon name="arrow" size={16} /></button>
                      </div>
                      <div className="track-grid">
                        {songs.map((song) => (
                          <TrackCard key={song.id} track={song} favorite={favorites.includes(song.id)} onFavorite={handleFavorite} onOpen={(selected) => handleTrackOpen(selected, songs)} />
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
              <footer className="page-footer"><span>AUVYRA<span className="footer-dot">.</span></span><p>A little more meaning in every listen.</p></footer>
            </>
          ) : activePage === 'settings' ? (
            <section className="collection-view">
              <div className="collection-heading">
                <span className="eyebrow"><span className="eyebrow-line" /> AUVYRA PREFERENCES</span>
                <h1>{pageTitle}<span className="greeting-dot">.</span></h1>
                <p>{pageDescription}</p>
              </div>
              <div className="settings-card">
                <div className="settings-icon"><Icon name="sparkle" size={20} /></div>
                <div className="settings-copy"><strong>Appearance</strong><p>Set the tone for your listening space.</p></div>
                <span className="theme-chip"><span /> Saffron night</span>
              </div>
              <div className="settings-card">
                <div className="settings-icon"><Icon name="library" size={20} /></div>
                <div className="settings-copy"><strong>Your preferences</strong><p>Your choices are saved on this device.</p></div>
                <span className="saved-badge">ON THIS DEVICE</span>
              </div>
            </section>
          ) : (
            <section className="collection-view">
              <div className="collection-heading">
                <span className="eyebrow"><span className="eyebrow-line" /> YOUR AUVYRA COLLECTION</span>
                <h1>{pageTitle}<span className="greeting-dot">.</span></h1>
                <p>{pageDescription}</p>
              </div>
              {songsLoading || songsError || visibleSongs.length === 0 ? (
                <DataMessage
                  loading={songsLoading}
                  error={songsError}
                  empty={!songsLoading && !songsError && visibleSongs.length === 0}
                  emptyTitle={activePage === 'search' && !query.trim() ? 'Search your music library' : activePage === 'search' ? 'No matching songs' : activePage === 'favorites' ? 'No favorite songs yet' : undefined}
                  emptyDescription={activePage === 'search' && !query.trim() ? 'Enter a song title or artist name in the search bar.' : undefined}
                  onRetry={() => setReloadSongs((count) => count + 1)}
                  onExplore={() => navigate('explore')}
                />
              ) : (
                <div className="track-grid collection-grid">
                  {visibleSongs.map((song) => (
                    <TrackCard key={song.id} track={song} favorite={favorites.includes(song.id)} onFavorite={handleFavorite} onOpen={(selected) => handleTrackOpen(selected, visibleSongs)} />
                  ))}
                </div>
              )}
              {visibleSongs.length > 0 && <footer className="page-footer"><span>AUVYRA<span className="footer-dot">.</span></span><p>A little more meaning in every listen.</p></footer>}
            </section>
          )}
        </div>
      </main>

      <AudioPlayer queue={songQueue} song={selectedTrack} onSongChange={setSelectedTrack} Icon={Icon} />

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {['home', 'explore', 'search', 'library', 'favorites'].map((id) => {
          const item = pages.find((page) => page.id === id)
          return (
            <button key={id} type="button" className={activePage === id ? 'mobile-nav-active' : ''} onClick={() => navigate(id === 'search' ? 'search' : id)} aria-label={id === 'search' ? 'Search music' : item.label}>
              <Icon name={id === 'search' ? 'search' : item.icon} size={19} />
              <span>{id === 'search' ? 'Search' : item.label.replace('My ', '')}</span>
            </button>
          )
        })}
      </nav>
      <div className="toast-message" role="status" aria-live="polite">{toast}</div>
    </div>
  )
}

export default App
