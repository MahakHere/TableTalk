import {useLocation, useNavigate} from "react-router-dom"
import {useState, useRef} from "react"
import Alert from "../components/alert"

function VerifyOTP(){
    const location = useLocation()
    const email = location.state?.email

    const [otp, setOTP] = useState(["", "", "", "", "", ""])
    const inputRefs = useRef([])

    const navigate = useNavigate()

    const [alert, setAlert] = useState(null)

    //handle typing inside the OTP boxes
    const handleChange = (value, index) => {
        const digit = value.replace(/\D/g, "")

        const newotp = [...otp]
        newotp[index] = digit

        setOTP(newotp)

        //move to the next box
        if(digit && index < 5){
            inputRefs.current[index + 1].focus()
        }
    }

    //handle pressing the backspace
    const handleKeyDown = (e, index) =>{
        if(e.key == "Backspace" && !otp[index] && index>0){
            e.preventDefault();
            inputRefs.current[index-1].focus()
        }
    }

    //handle pasting the six digits
    const handlePaste = (e) =>{
        e.preventDefault()

        const pastedotp = e.clipboardData.getData("text").replace(/\D/g, "").slice(0,6)
        if(!pastedotp){
            return;
        }

        const newotp = ["", "", "", "", "", ""]
        for(let i=0; i<pastedotp.length; i++){
            newotp[i] = pastedotp[i]
        }

        //update the react state
        setOTP(newotp)

        //move to the next appropriate box
        inputRefs.current[Math.min(pastedotp.length, 5)].focus()
    }

    //handle form submit
    const handleSubmit = async(e) =>{
        e.preventDefault()

        try{
            const enteredOTP = otp.join("")
            console.log("Entered OTP:", enteredOTP)

            const response = await fetch("http://localhost:8080/api/auth/verify-otp",
                {
                    method: "POST",
                    headers:{
                        "Content-Type": "application/json"
                    },
                    body:JSON.stringify({
                        enteredOTP:enteredOTP,
                        email:email
                    })
                })

            const data = await response.json()
            
            if(!response.ok || !data.success){
                setAlert({
                    message:data.message
                })
                return
            }

            navigate("/signup/signup-form", {
                state: {
                email: email
            }
        });

        }catch(error){
            setAlert({
                    message:"Unable to connect to serve, please try again"
                })
            console.log("Error: ", error)
        }
        
    }

    return(

        <>

        {alert && <Alert
        message={alert.message}
        onClose={()=>{
            setAlert(null)
        }}
        confirmText="Try Again"
        onConfirm={()=>{
            setAlert(null)
        }}/>}

        <div className="container d-flex min-vh-100 justify-content-center align-items-center">
        <div className="card">
            <div className="card-body">
                <div className="d-flex flex-column align-items-center mb-3">
                    <h2 className="card-title">Check Your Email</h2>
                    <p className="card-text">A six-digit verification code is sent to <i><b>{email}</b></i></p>
                </div>
                <form onSubmit={handleSubmit} className="mb-3">
                <div className="mb-3 d-flex justify-content-center">
                {otp.map((digit, index)=>{
                    return <input
                        required
                        key={index}
                        value={digit}
                        maxLength={1}
                        type="text"
                        className="form-control me-2"
                        style={{width:"50px"}}
                        inputMode="numeric"
                        ref={(element)=>{
                            inputRefs.current[index] = element
                        }}
                        onChange={(e)=>{
                            handleChange(e.target.value, index)
                        }}
                        onKeyDown={(e)=>{
                            handleKeyDown(e, index)
                        }}
                        onPaste={(e)=>{
                            handlePaste(e)
                        }}
                    />
                })
                }
                </div>

                <button type="submit" className="btn btn-primary" style={{width:"100%"}}> 
                    continue
                </button>
                </form>
                
                <p className="text-center"><b>Didn't recieve OTP?</b> Resend OTP</p>
            </div>
        </div>
        </div>
        </>
    )
}

export default VerifyOTP