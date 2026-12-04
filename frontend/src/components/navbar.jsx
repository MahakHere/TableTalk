import {useState, useEffect} from "react"
import {Link, NavLink} from "react-router-dom"
import "./navbar.css"

function Navbar(){
    const [isScrolled, setIsScrolled] = useState(false)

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
        <div className="tabletalk-navbar-container">
        <nav className={isScrolled ? "tabletalk-navbar scrolled" : "tabletalk-navbar"}>
            <Link to="/" className="tabletalk-navbar-logo">
                <span><i className="fa-solid fa-video"></i> TableTalk</span>
            </Link> 
            <div className="tabletalk-navbar-links">
                <a href="#">Feature</a>
                <a href="#">About</a>
            </div>
            <div className="tabletalk-navbar-action">
                <Link to="/login" className="tabletalk-navbar-login">Login</Link>
                <Link to="/signup" className="tabletalk-navbar-signup">Get Started</Link>
            </div>
        </nav>
        </div>
    )
}

export default Navbar