import {NavLink} from "react-router-dom"
import "./sidebar-db.css"

function SidebarDB({isopen}){
    return(
        <div className={isopen? "sidebardb open d-flex flex-column":"sidebardb close"}>
            <NavLink to="/dashboard/meetings">Meetings</NavLink>
            <NavLink to="/dashboard/recordings">Recordings</NavLink>
            <NavLink to="/dashboard/summaries">Summaries</NavLink>
            <NavLink to="/dashboard/profile">Profile</NavLink>
        </div>
    )
}

export default SidebarDB