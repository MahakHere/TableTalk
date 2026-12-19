import { NavLink, useNavigate } from "react-router-dom"
import { useState } from "react"
import Alert from "../components/alert"

function Login() {

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()

    const [alert, setAlert] = useState(null)

    const handleSubmit = async (e) => {

        e.preventDefault()
        try {
            const res = await fetch("http://localhost:8080/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email,
                    password
                })
            })

            const data = await res.json()

            if (!data.success || !res.ok) {

                //display an alert
                console.log(data.message)
                setAlert({
                    message: data.message
                })
                return

            }

            //redirect to dashboard.
            navigate("/dashboard", { replace: true })
        } catch (error) {
            setAlert({
                message: error.message
            })
            return
        }
    }

    return (
        <>
            {alert && <Alert
                message={alert.message}
                onClose={() => setAlert(null)} />}

            <div className="container d-flex justify-content-center align-items-center min-vh-100">
                <div className="card p-5">
                    <div className="card-body">
                        <h1 className="m-3">Login to your TABLETalk Account!</h1>
                        <form className="m-3" onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="login-email" className="form-label">Email</label>
                                <input
                                    type="email"
                                    placeholder="Enter your Email"
                                    id="login-email"
                                    className="form-control"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required></input>
                            </div>
                            <div className="mb-3">
                                <label htmlFor="login-pwd" className="form-label">Password</label>
                                <input
                                    type="password"
                                    placeholder="Enter your Password"
                                    id="login-pwd"
                                    className="form-control"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    minLength={8}></input>
                            </div>
                            <button className="btn btn-primary w-100">Login</button>
                        </form>

                        <p className="m-3 text-center"><b>Don't Have a Account?</b> <NavLink to="/signup">Signup</NavLink></p>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Login