import {useRef, useEffect} from "react"

function RemoteVideo({stream}){

    const videoRef = useRef(null)

    useEffect(()=>{
        videoRef.current.srcObject = stream
    }, [stream])

    return(
        <video
        ref={videoRef}
        autoPlay/>
    )
}

export default RemoteVideo