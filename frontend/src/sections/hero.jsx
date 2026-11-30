import {Link} from "react-router-dom"
import "./hero.css"

function Hero(){
    return(
        <div className="hero">
        <div className="herosec-img">
        </div>
        <div className="hero-section">
            <h1>focus on the conversation -let AI handle notes.</h1>
            <p>Real-time transcription, instant summaries, and automated follow-ups built right in.</p>
        </div>
        <div className="hero-btns">
            <Link to="/signup" className="hero-signup">Get Started</Link>
            <Link to="/signup" className="hero-demo"><i class="fa-regular fa-circle-play"></i>  Get Demo</Link>
        </div>
        </div>
    )
}

export default Hero