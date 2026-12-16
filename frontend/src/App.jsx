import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";
import Landing from "./pages/landing.jsx";
import Login from "./pages/login.jsx";
import Signup from "./pages/signup.jsx";
import Dashboard from "./pages/dashboard/dashboard.jsx";
import VerifyOTP from "./pages/verifyotp.jsx"
import SignupForm from "./pages/signupFrom.jsx"
import DashboardContent from "./pages/dashboard/dbContent.jsx"
import Meetings from "./pages/dashboard/meetings/meetings.jsx"
import Recordings from "./pages/dashboard/recordings.jsx"
import Summaries from "./pages/dashboard/summaries.jsx"
import Profile from "./pages/dashboard/profile.jsx"
import UpcomingMeets from "./pages/dashboard/meetings/upcoming.jsx"
import PreviousMeets from "./pages/dashboard/meetings/previous.jsx"
import PersonalRoom from "./pages/dashboard/meetings/personalRoom.jsx"
import ScheduleMeet from "./pages/dashboard/scheduleMeet.jsx";
import JoinMeet from "./pages/dashboard/joinMeet.jsx";
import HostMeet from "./pages/dashboard/hostMeet.jsx";
import MeetingRoom from "./pages/meetingRoom.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing/>}></Route>
        <Route path="/login" element={<Login/>}></Route>
        <Route path="/signup" element={<Signup/>}></Route>
        <Route path="/dashboard" element={<Dashboard/>}>
          <Route index element={<DashboardContent/>}></Route>
          <Route path="meetings" element={<Meetings/>}>
            <Route index element={<UpcomingMeets/>}></Route>
            <Route path="previous" element={<PreviousMeets/>}></Route>
            <Route path="personalRoom" element={<PersonalRoom/>}></Route>
          </Route>
          <Route path="schedule" element={<ScheduleMeet/>}></Route>
          <Route path="recordings" element={<Recordings/>}></Route>
          <Route path="summaries" element={<Summaries/>}></Route>
          <Route path="profile" element={<Profile/>}></Route>
        </Route>
        <Route path="join" element={<JoinMeet/>}></Route>
        <Route path="host" element={<HostMeet/>}></Route>
        <Route path="/signup/verify-otp" element={<VerifyOTP/>}></Route>
        <Route path="/signup/signup-form" element={<SignupForm/>}></Route>
        <Route path="/test-meetingRoom" element={<MeetingRoom/>}></Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
