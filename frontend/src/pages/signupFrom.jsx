import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function SignupForm(){

    const location = useLocation();
    const navigate = useNavigate();

    // Retrieve verified email from previous page
    const email = location.state?.email;

    // State variables
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");

    // Handle form submission
    const handleSubmit = (e) => {
        e.preventDefault();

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
                    <button type="submit">Create Account</button>
                </form>
            </div>
        </div>
    )
}

export default SignupForm