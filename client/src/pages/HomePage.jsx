import { useEffect, useState } from 'react'
import BookGrid from '../components/BookGrid'
import SearchBar from '../components/SearchBar'

const API_URL = import.meta.env.VITE_API_URL

export default function HomePage() {
  const [genreId, setGenreId] = useState('')
  const [search, setSearch] = useState('')
  const [genres, setGenres] = useState([])

  useEffect(() => {
    async function loadGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`)
        if (!res.ok) throw new Error('Failed to load genres')
        setGenres(await res.json())
      } catch {
        setGenres([])
      }
    }
    loadGenres()
  }, [])

  return (
    <main className="container">
      <h1>Library Catalog</h1>

      <div className="filters">
        <SearchBar onSearch={setSearch} />
        <select
          className="genre-filter"
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <BookGrid genreId={genreId} search={search} />
    </main>
  )
}