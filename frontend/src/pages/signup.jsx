import {useState} from "react"
import "./signup.css"
import {useNavigate, Link} from "react-router-dom"
import Alert from "../components/alert"

function Signup(){
    const [email, setEmail] = useState("")
    const [alert, setAlert] = useState(null)
    const navigate = useNavigate()

    const handleSubmit = async (e) =>{
        e.preventDefault()
        
        //connecting to backend
        try{

            const response = await fetch(
                "http://localhost:8080/api/auth/check-email",
                {
                    method:"POST",
                    headers:{
                        "Content-Type": "application/json"
                    },
                    body:JSON.stringify({
                        email: email
                    })
                }
            )

            const data = await response.json()
            
            if(!response.ok || !data.success){
                setAlert({
                    message:data.message
                })
                return
            }

            navigate("/signup/verify-otp",{
                state:{
                    email: email.trim().toLowerCase()
                }
            })
        }
        catch(error){
            setAlert({
                message:"Unable to connect to server, please try again."
            })
            console.log(error)
        }
    }

    return(

        <>

        {alert && <Alert
        message={alert.message}
        onClose={()=>{
            setAlert(null)
        }}
        confirmText="Login"
        onConfirm={()=>{
            setAlert(null)
            navigate("/login", {replace:true})
        }}/>}

        <div className="container d-flex align-items-center justify-content-center min-vh-100">
            <div className="card w-auto p-5">
                <div className="card-body">
                    <div className="d-flex flex-column align-items-center mb-4">
                        <p>TABLEtalk</p>
                        <h2 className="card-title">Create your Tabletalk account</h2>
                        <p className="card-text">Enter your Email to get started</p>
                    </div>

                    <form onSubmit={handleSubmit} className="mb-3">
                        <div className="mb-3">
                            <label htmlFor="email" className="form-label">Enter your Email address</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="Email address"
                                required
                                value={email}
                                onChange = {(e)=>{
                                    setEmail(e.target.value)
                                }}
                                className="form-control"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{width:"100%"}}>Continue</button>
                    </form>

                    <p className="text-center"><b>Already have a account?</b> <Link to="/login" className="text-decoration-none"><b>Sign In</b></Link></p>
                </div>
            </div>
        </div>
        </>
    )
}

export default Signup