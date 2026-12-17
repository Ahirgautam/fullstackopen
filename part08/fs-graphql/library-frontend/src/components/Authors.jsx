import { gql } from "@apollo/client"
import { useQuery, useMutation } from "@apollo/client/react"
import { ALL_AUTHORS, EDIT_AUTHOR } from "../queries"
import { useState } from "react"

const Authors = ({ show, setError, isLoggedIn }) => {
  const [name, setName] = useState('')
  const [born, setBorn] = useState('')

  const [editAuthor] = useMutation(EDIT_AUTHOR, {
    refetchQueries: [{ query: ALL_AUTHORS }]
  })

  const handleDOBUpdate = async (event) => {
    event.preventDefault()
    try {
      await editAuthor({
        variables: {
          name,
          setBornTo: parseInt(born, 10)
        }
      })
      setName('')
      setBorn('')
    }
    catch (err) {
      setError(err.message)
    }
  }
  const authors = useQuery(ALL_AUTHORS)

  if (!show) {
    return null
  }

  if (authors.loading) {
    return <div>loading...</div>
  }


  return (
    <div>
      <h2>authors</h2>
      <table border="1">
        <tbody>
          <tr>
            <th>Name</th>
            <th>born</th>
            <th>Book count</th>
          </tr>
          {authors.data.allAuthors.map((a) => (
            <tr key={a.name}>
              <td>{a.name}</td>
              <td>{a.born}</td>
              <td>{a.bookCount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {isLoggedIn && (
        <>
          <h2>Set birthyear</h2>
          <div>
            <form onSubmit={handleDOBUpdate}>
              <div>
                <label>
                  name:
                  <select
                    name="name"
                    value={name}
                    required
                    onChange={({ target }) => setName(target.value)}
                  >
                    <option value="" disabled>select</option>
                    {authors.data.allAuthors.map(author => (
                      <option key={author.name} value={author.name}>{author.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div>
                <label>
                  born:
                  <input
                    type="number"
                    value={born}
                    onChange={({ target }) => setBorn(target.value)}
                    required />
                </label>
              </div>
              <button type="submit">update author</button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}

export default Authors
