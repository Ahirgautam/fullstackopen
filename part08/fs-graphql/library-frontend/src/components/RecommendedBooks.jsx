
import { useQuery } from "@apollo/client/react"
import { ALL_BOOKS_BY_GENRE, ME } from "../queries"

const RecommendedBooks = ({ show }) => {
  const me = useQuery(ME, { skip: !show })
  const favoriteGenre = me.data?.me?.favoriteGenre
  const books = useQuery(ALL_BOOKS_BY_GENRE, {
    variables: { genre: favoriteGenre },
    skip: !show || !favoriteGenre,
  })

  if (!show) {
    return null
  }
  if (me.loading) {
    return <div>loading...</div>
  }
  if (me.error) {
    return <div>{me.error.message}</div>
  }
  if (!favoriteGenre) {
    return <div>No favorite genre found.</div>
  }
  if (books.loading) {
    return <div>loading...</div>
  }
  if (books.error) {
    return <div>{books.error.message}</div>
  }

  return (
    <div>
      <h2>recommendations</h2>
      <p>books in your favorite genre</p>
      <p>{favoriteGenre}</p>
      <table>
        <tbody>
          <tr>
            <th>title</th>
            <th>author</th>
            <th>published</th>
          </tr>
          {books.data.allBooks.map(book => (
            <tr key={book.id}>
              <td>{book.title}</td>
              <td>{book.author.name}</td>
              <td>{book.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default RecommendedBooks;