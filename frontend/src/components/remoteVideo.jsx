import { useRef, useEffect } from "react"
import {FaMicrophoneSlash } from "react-icons/fa";
import { LuAudioLines } from "react-icons/lu";

function RemoteVideo({ stream, micOn }) {

    const videoRef = useRef(null)

    useEffect(() => {
        videoRef.current.srcObject = stream
    }, [stream])

    return (
        <div className="position-relative overflow-hidden rounded-3">
            <video
                ref={videoRef}
                autoPlay
                style={{ objectFit: "cover" }}
                className="w-100 h-100" />

            <span className="position-absolute bottom-0 start-0 m-2">Participant</span>
            <span className="position-absolute top-0 end-0 m-2" style={{color:"black"}}>{micOn ? <LuAudioLines /> : <FaMicrophoneSlash />}</span>
        </div>
    )
}

export default RemoteVideo