import { useEffect, useMemo, useRef, useState } from 'react'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remainder}`
}

export default function AudioPlayer({ queue, song, onSongChange, Icon }) {
  const audioRef = useRef(null)
  const resumePlaybackRef = useRef(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [playbackError, setPlaybackError] = useState('')

  const songIndex = useMemo(
    () => queue.findIndex((item) => item.id === song?.id),
    [queue, song?.id],
  )

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined

    audio.pause()
    if (song?.audio_url) audio.src = song.audio_url
    else audio.removeAttribute('src')
    audio.load()
    setCurrentTime(0)
    setDuration(0)
    setIsPlaying(false)
    setPlaybackError('')

    const shouldResumePlayback = resumePlaybackRef.current
    resumePlaybackRef.current = false
    if (shouldResumePlayback && song?.audio_url) {
      audio.play().catch((error) => {
        setPlaybackError(`Could not play this audio: ${error.message}`)
      })
    }

    return () => audio.pause()
  }, [song?.id, song?.audio_url])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  const selectRelativeSong = (offset, resumePlayback = !audioRef.current?.paused) => {
    if (!queue.length || songIndex < 0) return
    const nextIndex = (songIndex + offset + queue.length) % queue.length
    resumePlaybackRef.current = resumePlayback
    onSongChange(queue[nextIndex])
  }

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio || !song?.audio_url) return

    setPlaybackError('')
    if (audio.paused) {
      try {
        await audio.play()
      } catch (error) {
        setPlaybackError(`Could not play this audio: ${error.message}`)
      }
    } else {
      audio.pause()
    }
  }

  const handleEnded = () => {
    if (queue.length > 1) selectRelativeSong(1, true)
    else setIsPlaying(false)
  }

  return (
    <div className="player-bar" role="region" aria-label="Music player">
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
        onError={() => {
          if (song?.audio_url) setPlaybackError('This audio URL could not be loaded. Check the file URL and access permissions.')
        }}
      />
      <div className="player-track">
        <div className="player-art">
          {song?.cover_url ? (
            <img src={song.cover_url} alt="" />
          ) : (
            <span className="player-art-mark"><i /><i /><i /><i /></span>
          )}
        </div>
        <div className="player-copy">
          <strong>{song?.title || 'Choose a song to play'}</strong>
          <span>{song?.artist || 'AUVYRA · Your personal music space'}</span>
        </div>
      </div>
      <div className="player-center">
        <div className="player-controls">
          <button
            className="player-control"
            type="button"
            onClick={() => selectRelativeSong(-1)}
            disabled={!song || queue.length < 2}
            aria-label="Previous track"
          >
            <Icon name="back" size={20} />
          </button>
          <button
            className="player-main-control"
            type="button"
            onClick={togglePlayback}
            disabled={!song?.audio_url}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            title={!song ? 'Select a song first' : !song.audio_url ? 'This song has no audio URL' : undefined}
          >
            <Icon name={isPlaying ? 'pause' : 'play'} size={20} />
          </button>
          <button
            className="player-control"
            type="button"
            onClick={() => selectRelativeSong(1)}
            disabled={!song || queue.length < 2}
            aria-label="Next track"
          >
            <Icon name="forward" size={20} />
          </button>
        </div>
        <div className="player-progress">
          <span>{formatTime(currentTime)}</span>
          <input
            className="seek-slider"
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={(event) => {
              const nextTime = Number(event.target.value)
              if (audioRef.current) audioRef.current.currentTime = nextTime
              setCurrentTime(nextTime)
            }}
            disabled={!song || !duration}
            aria-label="Seek through track"
          />
          <span>{formatTime(duration)}</span>
        </div>
        {playbackError && <p className="player-error" role="alert">{playbackError}</p>}
      </div>
      <label className="player-volume">
        <Icon name="volume" size={17} />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          aria-label="Volume"
        />
      </label>
    </div>
  )
}
