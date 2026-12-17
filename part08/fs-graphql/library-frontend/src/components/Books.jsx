import { useQuery } from "@apollo/client/react"
import { useState } from "react"
import { ALL_BOOKS } from "../queries"
const Books = (props) => {
  const [selectedGenre, setSelectedGenre] = useState(null)
  const books = useQuery(ALL_BOOKS)

  if (!props.show) {
    return null
  }

  if (books.loading) {
    return <div>loading...</div>
  }
  if (books.error) {
    return <div>{books.error.message}</div>
  }

  const set = new Set()
  books.data.allBooks.forEach(book => book.genres.forEach(genre => set.add(genre)))
  const uniqueGenres = [...set]
  const filteredBooks = selectedGenre
    ? books.data.allBooks.filter(book => book.genres.includes(selectedGenre))
    : books.data.allBooks

  return (
    <div>
      <h2>books</h2>
      {selectedGenre && <p>in genre {selectedGenre}</p>}

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {filteredBooks.map((a) => (
            <tr key={a.id}>
              <td>{a.title}</td>
              <td>{a.author.name}</td>
              <td>{a.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        {uniqueGenres.map(genre => (
          <button key={genre} onClick={() => setSelectedGenre(genre)}>{genre}</button>
        ))}
        <button onClick={() => setSelectedGenre(null)}>all genres</button>
      </div>
    </div>
  )
}

export default Books
