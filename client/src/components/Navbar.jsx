import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export default function Navbar() {
  const { count } = useReadingList()
  const navigate = useNavigate()
  // Reading the location makes the navbar re-render after every navigation,
  // so it notices when the token appears (login) or disappears (logout).
  useLocation()

  const token = localStorage.getItem('token')
  const user = getStoredUser()

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">
        Library
      </Link>
      <div className="navbar__links">
        <Link to="/reading-list" className="navbar__item">
          Reading list ({count})
        </Link>
        <Link to="/booking" className="navbar__item">
          Book a space
        </Link>
        {token ? (
          <>
            {user?.name && <span className="navbar__item">Hi, {user.name}</span>}
            <button type="button" className="navbar__button" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="navbar__item">
              Log in
            </Link>
            <Link to="/register" className="navbar__item">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}