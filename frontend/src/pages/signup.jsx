import {useState} from "react"
import "./signup.css"
import {useNavigate} from "react-router-dom"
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
                    title:"Account already exists.",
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
                title:"Something Went wrong!",
                message:"Unable to connect to server, please try again."
            })
            console.log(error)
        }
    }

    return(

        <>

        {alert && <Alert
        title={alert.title}
        message={alert.message}
        onClose={()=>{
            setAlert(null)
        }}
        confirmText="Login"
        onConfirm={()=>{
            setAlert(null)
            navigate("/login", {replace:true})
        }}/>}

        <div className="signup-page">
            <div className="signup-card">
                <h1>create your Tabletalk account</h1>
                <p>Endless talks for free</p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="email">Enter your Email address</label>
                    <input
                        type="email"
                        id="email"
                        placeholder="Email address"
                        required
                        value={email}
                        onChange = {(e)=>{
                            setEmail(e.target.value)
                        }}
                    />
                    <button type="submit">Continue</button>
                </form>
            </div>
        </div>

        </>
    )
}

export default Signup