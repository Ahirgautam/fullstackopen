import { useState } from "react"
import { useMutation } from "@apollo/client/react";
import { LOGIN } from "../queries";

const LoginFrom = ({ show, setError, setToken, setPage }) => {
    const [username, setUsername] = useState('');
    const [password, setpassword] = useState('');
    const [login] = useMutation(LOGIN)

    const submit = async (event) => {
        event.preventDefault()
        try {
            const result = await login({ variables: { username, password } })
            const token = result.data.login.value
            localStorage.setItem('library-user-token', token)
            setToken(token)
            setPage('authors')
            setUsername('')
            setpassword('')
        } catch (error) {
            setError(`Login failed: ${error.message}`)
        }
    }
    if (!show) {
        return null
    }
    return (
        <>
            <form onSubmit={submit}>
                <div>
                    <label >
                        username:
                        <input
                            type="text"
                            value={username}
                            onChange={({ target }) => setUsername(target.value)} />
                    </label>
                </div>
                <div>
                    <label>
                        password:
                        <input
                            type="password"
                            value={password}
                            onChange={({ target }) => setpassword(target.value)}
                            required />
                    </label>
                </div>
                <button type="submit">login</button>
            </form>
        </>
    )
}

export default LoginFrom