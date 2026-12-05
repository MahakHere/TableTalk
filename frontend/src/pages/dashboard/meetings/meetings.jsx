import { Outlet, NavLink } from "react-router-dom"

function Meetings(){
    return(
        <>
            <div>
                <NavLink to="/dashboard/meetings">Upcoming</NavLink>
                <NavLink to="/dashboard/meetings/previous">Previous</NavLink>
                <NavLink to="/dashboard/meetings/personalRoom">PersonalRoom</NavLink>
            </div>
            <Outlet/>
        </>
        
    )
}

export default Meetings