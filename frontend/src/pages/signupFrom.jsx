import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Alert from "../components/alert"

function SignupForm(){

    const location = useLocation();
    const navigate = useNavigate();

    // Retrieve verified email from previous page
    const email = location.state?.email;

    // State variables
    const [name, setName] = useState("")
    const [password, setPassword] = useState("")
    const [dateOfBirth, setDateOfBirth] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [alert, setAlert] = useState(null)

    // Handle form submission
    const handleSubmit = async(e) => {
        e.preventDefault();

        setIsSubmitting(true)
        const signupDetails = {
            email: email,
            name: name.trim(),
            password: password,
            dateOfBirth: dateOfBirth
        };

        // Temporary: test the form data
        console.log("Signup details:", {
            email: signupDetails.email,
            name: signupDetails.name,
            dateOfBirth: signupDetails.dateOfBirth
        });

        // We will connect this to our backend next
        try{
            const response = await fetch("http://localhost:8080/api/auth/complete-signup",{
                method:"POST",
                headers:{
                    "Content-Type":"application/json"
                },
                credentials:"include",
                body:JSON.stringify({
                    email:email.trim().toLowerCase(),
                    name:name.trim(),
                    dateOfBirth:dateOfBirth,
                    password:password
                })
            })

            const data = await response.json()

            if(!response.ok || !data.success){
                setAlert({
                    title:"Accout creation Failed.",
                    message:data.message
                })
                return;
            }

            navigate("/dashboard", {replace:true})
                       
        }catch(error){
            setAlert({
                title:"Something went wrong!",
                message:"Unable to connect to server, please try again."
            })
            console.log("Error: ", error)
        }finally{
            setIsSubmitting(false);
        }

    };

    // If email is not available
    if (!email) {
        return (
            <div className="signup-form-page">
                <div className="signup-form-card">
                    <h2>Signup session not found</h2>
                    <p>Please verify your email first.</p>

                    <button onClick={() => navigate("/signup")}>
                        Go to Signup
                    </button>
                </div>
            </div>
        );
    }


    return(

        <>

        {alert && <Alert
        title={alert.title}
        message={alert.message}
        onClose={()=>{
            setAlert(null)
        }}
        />}

        <div className="signup-form">
            <div className="signup-form-card">
                <h1>Complete your profile</h1>
                <p>Just a few more details to get started with TableTalk</p>
                <form onSubmit={handleSubmit}>
                    {/* full name */}
                    <div>
                        <label htmlFor="name">Full Name</label>
                        <input
                        type="text"
                        id="name"
                        placeholder="Enter your Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        />
                    </div>

                    {/* password */}
                    <div>
                        <label htmlFor="password">Password</label>
                        <input
                        type="password"
                        id="password"
                        placeholder="Set your password"
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        />
                        <small>Password must contain atleast 8 digits</small>
                    </div>

                    {/* date of birth */}
                    <div>
                        <label htmlFor="dob">Date of Birth</label>
                        <input
                        type="date"
                        id="dob"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        required
                        />
                    </div>

                    {/* submit button */}
                    <button type="submit"
                    disabled={isSubmitting}>
                        {isSubmitting? "Creating Account.." : "Create Account"}
                    </button>
                </form>
            </div>
        </div>
        </>
    )
}

export default SignupForm