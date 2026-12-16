import { useRef, useState, useEffect } from "react"
import { socket } from "../services/signalingServer"

function MeetingRoom() {

    const videoRef = useRef(null)
    const remoteVideoRef = useRef(null)
    const [streams, setStreams] = useState(null);
    const [cameraOn, setCameraOn] = useState(true)
    const [micOn, setMicOn] = useState(true)

    const peerConnectionRef = useRef(null)
    const remoteSocketIDRef = useRef(null)
    const pendingICEcandidatesRef = useRef([])

    useEffect(() => {

        //creating a RTCPeerConnection.
        const peerConnection = new RTCPeerConnection({
            iceServers: [
                {
                    urls: "stun:stun.l.google.com:19302"
                }
            ]
        });

        console.log(
            "NEW PEER CONNECTION CREATED:",
            peerConnection
        )

        peerConnectionRef.current = peerConnection;

        //detect the connectionstatechange.
        peerConnection.onconnectionstatechange = () => {
            console.log(
                "WEBRTC Connection State:", peerConnection.connectionState
            )

            console.log(
                "ICE State:",
                peerConnection.iceConnectionState
            )

            console.log(
                "Signaling State:",
                peerConnection.signalingState
            )
        }

        //detect the iceconnectionstatechange
        peerConnection.oniceconnectionstatechange = () => {

            console.log(
                "ICE changed:",
                peerConnection.iceConnectionState
            )

        }

        //detect the signalingconnectionstatechange
        peerConnection.onsignalingstatechange = () => {

            console.log(
                "Signaling changed:",
                peerConnection.signalingState
            )

        }

        //recieve the other participants video.
        peerConnection.ontrack = (event) => {

            console.log("ONTRACK EVENT FIRED!")

            console.log("Remote track received:", event.track)

            remoteVideoRef.current.srcObject = event.streams[0]

        }

        //detect ICE candidates.
        peerConnection.onicecandidate = (event) => {

            if (event.candidate) {
                const newCandidate = event.candidate

                console.log("A new ICE candidate: ", newCandidate)

                socket.emit("send-ice-candidate", {
                    candidate: event.candidate,
                    to: remoteSocketIDRef.current
                })
            }
        }

        //event handlers

        //handle Connect
        const handleConnect = () => {
            console.log("Connected to Server:", socket.id)

            socket.emit("join-meeting", "TT123")
        }

        //handle user-joined
        const handleUserJoined = async(newUserSocketID) => {
            console.log("A new User Joined:", newUserSocketID)

            remoteSocketIDRef.current = newUserSocketID

            const peerConnection = peerConnectionRef.current

            console.log("Local senders:", peerConnection.getSenders().map(sender => sender.track?.kind))

            //create a offer
            const offer = await peerConnection.createOffer()

            //store offer in local description
            await peerConnection.setLocalDescription(offer)

            socket.emit("sdp-offer", {
                offer: offer,
                meetingID: "TT123"
            })
        }

        //handle recieve-offer
        const handleRecieveOffer = async ({ offer, from }) => {
            console.log("Offer recieved from:", from)

            remoteSocketIDRef.current = from

            //store BrowerAs offer
            await peerConnection.setRemoteDescription(offer)

            console.log(
                "Remote transceivers:",
                peerConnection.getTransceivers().map(t => ({
                    kind: t.receiver.track.kind,
                    direction: t.direction,
                    currentDirection: t.currentDirection
                }))
            )

            for (const candidate of pendingICEcandidatesRef.current) {
                await peerConnection.addIceCandidate(
                    new RTCIceCandidate(candidate)
                )
            }

            console.log("Stored candidates added successfully")

            pendingICEcandidatesRef.current = []

            //create a answer
            const answer = await peerConnection.createAnswer()

            //store answer in local description
            await peerConnection.setLocalDescription(answer)

            //send answer to backend
            socket.emit("sdp-answer", {
                answer: peerConnection.localDescription,
                to: from
            })

            console.log("Message Sent")
        }

        //handle recieve-ice-candidate
        const handleRecieveIceCandidate = async (candidate) => {
            console.log("ICE candidate recieved:", candidate)

            if (!peerConnection.remoteDescription) {
                pendingICEcandidatesRef.current.push(candidate)

                console.log("Candidate stored for later.")
                return
            }

            //Add the candidate to this browsers WEBRTC connection.
            await peerConnection.addIceCandidate(
                new RTCIceCandidate(candidate)
            )

            console.log("ICE candidate added successfully!")
        }

        const handleRecieveAnswer = async (answer) => {
            const peerConnection = peerConnectionRef.current;

            await peerConnection.setRemoteDescription(answer);

            console.log("Answer received and set!");
        }

        //detect connection of a new user and send meetingID to join that particular room in signaling server.
        socket.on("connect", handleConnect)

        //recieve notification when a new user joins and them the offer.
        socket.on("user-joined", handleUserJoined)

        //recieve offer when sent to you.
        socket.on("recieve-offer", handleRecieveOffer)

        //handle recieve ans sent to you.
        socket.on("recieve-answer", handleRecieveAnswer)

        //detect recieved candidates from other browser.
        socket.on("recieve-ice-candidate", handleRecieveIceCandidate)

        //cleanup function
        return () =>{
            console.log("Cleaning up MeetingRoom<3")

            socket.off("connect", handleConnect)
            socket.off("user-joined", handleUserJoined)
            socket.off("recieve-offer", handleRecieveOffer)
            socket.off("recieve-answer", handleRecieveAnswer)
            socket.off("recieve-ice-candidate", handleRecieveIceCandidate)

            peerConnection.close()

            peerConnectionRef.current = null
        }

    }, [])

    const startCamera = async () => {
        try {
            const mediastream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });

            videoRef.current.srcObject = mediastream
            setStreams(mediastream)

            console.log(mediastream.getTracks());
            console.log(mediastream.getVideoTracks());
            console.log(mediastream.getAudioTracks());

            const peerConnection = peerConnectionRef.current;

            mediastream.getTracks().forEach((track) => {
                peerConnection.addTrack(track, mediastream);
            });

            socket.connect() //initiate the connection

        } catch (err) {
            console.log(err)
        }
    }

    const stopCamera = () => {
        if (streams) {
            streams.getTracks().forEach((track) => {
                track.stop()
            })


            videoRef.current.srcObject = null
            setStreams(null)
        }
    }

    const toggleCamera = () => {
        if (!streams) return;

        const videoTrack = streams.getVideoTracks()[0]
        console.log(videoTrack)
        videoTrack.enabled = !videoTrack.enabled
        setCameraOn(videoTrack.enabled)
    }

    const toggleMic = () => {
        if (!streams) return;

        const audioTrack = streams.getAudioTracks()[0]
        console.log(audioTrack)
        audioTrack.enabled = !audioTrack.enabled
        setMicOn(audioTrack.enabled)
    }

    return (
        <div>
            <h2>My Meeting Room</h2>

            <video
                ref={videoRef}
                autoPlay
                width="500px" />


            <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
            />

            <br />

            <button onClick={startCamera}>Start Camera and Microphone</button>
            <button onClick={stopCamera}>Stop Camera and Microphone</button>
            <button onClick={toggleCamera}>{cameraOn ? "Turn off Camera" : "Turn on Camera"}</button>
            <button onClick={toggleMic}>{micOn ? "Mute" : "UnMute"}</button>
        </div>
    )
}

export default MeetingRoom