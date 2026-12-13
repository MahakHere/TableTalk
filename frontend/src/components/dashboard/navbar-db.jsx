import { NavLink, useNavigate } from "react-router-dom"
import {FaUserCircle} from "react-icons/fa"

function NavbarDB({onToggle, opened}){

    const navigate = useNavigate()

    return(
        <div className="navbar row border-bottom" style={{backgroundColor:"#f8f8fd"}}>
            <div className={opened?"col-5":"col-6"}>
                <button onClick={onToggle} className="btn"><i className="fa-solid fa-bars"></i></button>
            </div>
            
            <div className={opened ?"col-7 d-flex align-items-center justify-content-between" :"col-6 d-flex align-items-center justify-content-between"}>
                <div>
                    <NavLink to="/dashboard/schedule" className="btn btn-outline-dark"><i className="fa-regular fa-calendar"></i> Schedule A Meet</NavLink>
                </div>
                <div>
                    <NavLink to="/join" className="btn btn-outline-dark"><i className="fa-solid fa-link"></i> Join A meet</NavLink>
                </div>
                <div>
                    <NavLink to="/host" className="btn btn-dark"><i className="fa-solid fa-puzzle-piece"></i> Host A Meet</NavLink>
                </div>
                <div>
                    <button onClick={()=>navigate("/dashboard/profile")}>
                    <FaUserCircle size={30}/>
                    </button>
                </div>  
            </div>
        </div>
       
    )
}

export default NavbarDB