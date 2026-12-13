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
                    message:data.message
                })
                return;
            }

            navigate("/dashboard", {replace:true, state:{
                name,
                email
            }})
                       
        }catch(error){
            setAlert({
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
            <div>
                <div>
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
        message={alert.message}
        onClose={()=>{
            setAlert(null)
        }}
        />}

        <div className="container d-flex justify-content-center align-items-center min-vh-100">
            <div className="card">
                <div className="card-body">
                    <div className="d-flex flex-column align-items-center mb-3">
                        <h2 className="card-title">Complete your profile</h2>
                        <p className="card-text">Just a few more details to get started with TableTalk</p>
                    </div>
                    <form onSubmit={handleSubmit}>
                        {/* full name */}
                        <div className="mb-3">
                            <label htmlFor="name" className="form-label">Full Name</label>
                            <input
                            className="form-control"
                            type="text"
                            id="name"
                            placeholder="Enter your Full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            />
                        </div>

                        {/* password */}
                        <div className="mb-3">
                            <label htmlFor="password" className="form-label">Password</label>
                            <input
                            className="form-control"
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
                        <div className="mb-3">
                            <label htmlFor="dob" className="form-label">Date of Birth</label>
                            <input
                            className="form-control"
                            type="date"
                            id="dob"
                            value={dateOfBirth}
                            onChange={(e) => setDateOfBirth(e.target.value)}
                            required
                            />
                        </div>

                        {/* submit button */}
                        <button type="submit"
                        className="btn btn-primary"
                        style={{width:"100%"}}
                        disabled={isSubmitting}>
                            {isSubmitting? "Creating Account.." : "Create Account"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
        </>
    )
}

export default SignupForm