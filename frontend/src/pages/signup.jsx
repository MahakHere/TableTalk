import {useState} from "react"
import "./signup.css"
import {useNavigate} from "react-router-dom"

function Signup(){
    const [email, setEmail] = useState("")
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
                console.log(data.message)
                return
            }

            navigate("/signup/verify-otp",{
                state:{
                    email: email.trim().toLowerCase()
                }
            })
        }
        catch(error){
            console.log("error:signup.jsx")
        }
    }

    return(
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
    )
}

export default Signup