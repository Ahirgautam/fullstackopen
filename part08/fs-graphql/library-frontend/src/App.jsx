import { useState } from 'react'
import Authors from './components/Authors'
import Books from './components/Books'
import NewBook from './components/NewBook'
import LoginFrom from './components/LoginFrom'
import RecommendedBooks from './components/RecommendedBooks'
import Notify from './components/Notify'
const App = () => {
  const [page, setPage] = useState('authors')
  const [token, setToken] = useState(() => localStorage.getItem('library-user-token') || '')
  const [errorMessage, setErrorMessage] = useState(null)

  const notify = (message) => {
    setErrorMessage(message)
    setTimeout(() => setErrorMessage(null), 3000)
  }

  const logout = () => {
    localStorage.removeItem('library-user-token')
    setToken('')
    setPage('authors')
  }

  return (
    <div>
      <Notify errorMessage={errorMessage} />
      <div>
        <button onClick={() => setPage('authors')}>authors</button>
        <button onClick={() => setPage('books')}>books</button>
        {token &&
          <button onClick={() => setPage('add')} setError={notify}>add book</button>
        }
        {token && <button onClick={() => setPage('recommended')} setError={notify}>recommended</button>}
        {token
          ? <button onClick={logout}>logout</button>
          : <button onClick={() => setPage('login')}>login</button>}
      </div>

      <Authors show={page === 'authors'} setError={notify} isLoggedIn={Boolean(token)} />
      <Books show={page === 'books'} />
      <NewBook show={page === 'add'} setError={notify} />
      <LoginFrom show={page === 'login'} setError={notify} setToken={setToken} setPage={setPage} />
      <RecommendedBooks show={page === 'recommended'} setError={notify} setPage={setPage} />
    </div>
  )
}

export default App
