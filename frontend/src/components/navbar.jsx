import {useState, useEffect} from "react"
import {Link, NavLink} from "react-router-dom"
import "./navbar.css"

function Navbar(){
    const [isScrolled, setIsScrolled] = useState("false")

    useEffect(()=>{
        const handlescroll = () =>{
            setIsScrolled(window.scrollY > 50);
        }

        window.addEventListener("scroll", handlescroll)

        return ()=>{
            window.removeEventListener("scroll", handlescroll)
        }
    }, [])

    return(
        <div className="navbar-container">
        <nav className={isScrolled ? "navbar scrolled" : "navbar"}>
            <Link to="/" className="navbar-logo">
                <span><i class="fa-solid fa-video"></i> TableTalk</span>
            </Link> 
            <div className="navbar-links">
                <a href="#">Feature</a>
                <a href="#">About</a>
            </div>
            <div className="navbar-action">
                <Link to="/login" className="navbar-login">Login</Link>
                <Link to="/signup" className="navbar-signup">Get Started</Link>
            </div>
        </nav>
        </div>
    )
}

export default Navbar