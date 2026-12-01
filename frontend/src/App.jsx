import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";
import Landing from "./pages/landing.jsx";
import Login from "./pages/login.jsx";
import Signup from "./pages/signup.jsx";
import Dashboard from "./pages/dashboard.jsx";
import VerifyOTP from "./pages/verifyotp.jsx"
import SignupForm from "./pages/signupFrom.jsx"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing/>}></Route>
        <Route path="/login" element={<Login/>}></Route>
        <Route path="/signup" element={<Signup/>}></Route>
        <Route path="/dashboard" element={<Dashboard/>}></Route>
        <Route path="/signup/verify-otp" element={<VerifyOTP/>}></Route>
        <Route path="/signup/signup-form" element={<SignupForm/>}></Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
