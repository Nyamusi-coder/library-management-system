import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList()

  return (
    <main className="container">
      <h1>My Reading List</h1>

      {readingList.length === 0 ? (
        <p className="status-message">
          Your reading list is empty.{' '}
          <Link to="/" className="back-link">
            Browse the catalog
          </Link>
        </p>
      ) : (
        <>
          <ul className="reading-list">
            {readingList.map((book) => (
              <li key={book.id} className="reading-list__item">
                <Link to={`/books/${book.id}`} className="reading-list__info">
                  <span className="reading-list__title">{book.title}</span>
                  <span className="reading-list__author">{book.author}</span>
                </Link>
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  onClick={() => removeBook(book.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <button type="button" className="btn" onClick={clearList}>
            Clear list
          </button>
        </>
      )}
    </main>
  )
}