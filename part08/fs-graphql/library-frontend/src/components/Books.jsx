import { gql } from "@apollo/client"
import { useQuery } from "@apollo/client/react"
import { ALL_BOOKS } from "../queries"
const Books = (props) => {
  if (!props.show) {
    return null
  }



  const books = useQuery(ALL_BOOKS)

  if (books.loading) {
    return <div>loading...</div>
  }
  return (
    <div>
      <h2>books</h2>

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {books.data.allBooks.map((a) => (
            <tr key={a.id}>
              <td>{a.title}</td>
              <td>{a.author.name}</td>
              <td>{a.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Books
