import { TextField, Button } from '@mui/material'

const LoginForm = ({ handleLogin }) => {
    return (
        <div>
            <h2>Login</h2>
            <form action={handleLogin}>
                <div>

                    <TextField type="text" name="username" placeholder="Username" />

                </div>
                <div>

                    <TextField type="password" name="password" placeholder="Password" />

                </div>
                <Button type="submit" variant="contained" color="primary">
                    login
                </Button>
            </form>
        </div>
    )
}

export default LoginForm