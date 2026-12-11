import { getSupabaseClient } from '../lib/supabaseClient'

/**
 * @typedef {object} Song
 * @property {string|number} id
 * @property {string} title
 * @property {string} artist
 * @property {string|null} album
 * @property {string} audio_url
 * @property {string|null} cover_url
 * @property {number|null} duration
 * @property {string|null} genre
 */

export const SONG_COLUMNS = 'id,title,artist,album,audio_url,cover_url,duration,genre'

export class SongServiceError extends Error {
  constructor(message, options = {}) {
    super(message)
    this.name = 'SongServiceError'
    this.cause = options.cause
  }
}

function toSongServiceError(error) {
  if (error instanceof Error && error.message.startsWith('Supabase is not configured.')) {
    return new SongServiceError(error.message, { cause: error })
  }

  const code = error?.code
  const detail = error?.message || 'Unknown Supabase error.'

  if (code === '42P01' || code === 'PGRST205') {
    return new SongServiceError(
      'The Supabase "songs" table was not found. Create the table manually with id, title, artist, album, audio_url, cover_url, duration, and genre columns.',
      { cause: error },
    )
  }

  if (code === '42501' || code === 'PGRST301') {
    return new SongServiceError(
      'Supabase denied access to the "songs" table. Check the table permissions and read-access RLS policy in Supabase.',
      { cause: error },
    )
  }

  if (code === '42703' || code === 'PGRST204') {
    return new SongServiceError(
      `The "songs" table is missing a required column. Expected: ${SONG_COLUMNS}.`,
      { cause: error },
    )
  }

  return new SongServiceError(`Could not load songs from Supabase: ${detail}`, { cause: error })
}

async function runSongQuery(buildQuery) {
  try {
    const client = getSupabaseClient()
    const { data, error } = await buildQuery(client)
    if (error) throw error
    if (!Array.isArray(data)) {
      throw new Error('Supabase returned an invalid songs response; expected a row array.')
    }
    return data.map((song) => normalizeSong(song))
  } catch (error) {
    throw toSongServiceError(error)
  }
}

/** @param {Song} song */
function normalizeSong(song) {
  return {
    id: song.id,
    title: song.title,
    artist: song.artist,
    album: song.album,
    audio_url: song.audio_url,
    cover_url: song.cover_url,
    duration: song.duration,
    genre: song.genre,
  }
}

/** @returns {Promise<Song[]>} */
export function fetchSongs() {
  return runSongQuery(
    (client) => client
      .from('songs')
      .select(SONG_COLUMNS)
      .order('title', { ascending: true }),
  )
}

/** @param {string} genre @returns {Promise<Song[]>} */
export function fetchSongsByGenre(genre) {
  if (typeof genre !== 'string' || !genre.trim()) {
    return Promise.reject(new SongServiceError('A genre is required to filter songs.'))
  }

  return runSongQuery(
    (client) => client
      .from('songs')
      .select(SONG_COLUMNS)
      .eq('genre', genre.trim())
      .order('title', { ascending: true }),
  )
}

/** @param {string} query @returns {Promise<Song[]>} */
export function searchSongs(query) {
  const term = typeof query === 'string' ? query.trim() : ''
  if (!term) return Promise.resolve([])

  const escapedTerm = term.replace(/[\\%_"]/g, '\\$&')
  const pattern = `"%${escapedTerm}%"`

  return runSongQuery(
    (client) => client
      .from('songs')
      .select(SONG_COLUMNS)
      .or(`title.ilike.${pattern},artist.ilike.${pattern}`)
      .order('title', { ascending: true }),
  )
}
