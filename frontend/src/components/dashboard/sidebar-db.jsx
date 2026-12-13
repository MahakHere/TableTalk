import { NavLink } from "react-router-dom"
import "./sidebar-db.css"
import sidebarbg from "./sidebg.svg"

function SidebarDB({ isopen }) {
    return (
        <div className={isopen ? "sidebardb open d-flex flex-column border-end" : "sidebardb close"} style={{
            position: "relative",
            backgroundColor: "#f8f8fd",
        }}>

            <img
                src={sidebarbg}
                alt=""
                style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    width: "100%",
                    height: "250px",
                    objectFit: "fill",
                    zIndex: 0,
                    display: "block",
                    opacity:0.5
                }}
            />

            <NavLink to="/dashboard" className="btn">Home</NavLink>
            <NavLink to="/dashboard/meetings" className="btn"><i class="fa-regular fa-calendar-plus"></i> Meetings</NavLink>
            <NavLink to="/dashboard/recordings" className="btn"><i class="fa-regular fa-circle-play"></i> Recordings</NavLink>
            <NavLink to="/dashboard/summaries" className="btn"><i class="fa-regular fa-rectangle-list"></i> Summaries</NavLink>
            <NavLink to="/dashboard/profile" className="btn"><i class="fa-regular fa-user"></i> Profile</NavLink>
        </div>
    )
}

export default SidebarDB