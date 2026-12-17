import { useRef, useState, useEffect } from "react"
import { socket } from "../services/signalingServer"
import RemoteVideo from "../components/remoteVideo"

function MeetingRoom() {

    const videoRef = useRef(null)

    const [streams, setStreams] = useState(null);
    const [cameraOn, setCameraOn] = useState(true)
    const [micOn, setMicOn] = useState(true)

    const peerConnectionsRef = useRef(new Map())
    const pendingICEcandidatesRef = useRef(new Map())

    const [remoteStreams, setRemoteStreams] = useState({})
    const localStreamRef = useRef(null)

    useEffect(() => {

        //function to create the connection between the browsers.
        const createPeerConnection = (remoteSocketID) => {

            if (peerConnectionsRef.current.has(remoteSocketID)) {
                return peerConnectionsRef.current.get(remoteSocketID);
            }

            //creating a RTCPeerConnection.
            const peerConnection = new RTCPeerConnection({
                iceServers: [
                    {
                        urls: "stun:stun.l.google.com:19302"
                    }
                ]
            });

            peerConnectionsRef.current.set(
                remoteSocketID,
                peerConnection
            )

            //detect the ice candidate
            peerConnection.onicecandidate = (event) => {

                if (event.candidate) {
                    const newCandidate = event.candidate

                    console.log("A new ICE candidate: ", newCandidate)

                    socket.emit("send-ice-candidate", {
                        candidate: event.candidate,
                        to: remoteSocketID
                    })
                }
            }

            //recieve the remote video streams using onTrack.
            peerConnection.ontrack = (event) => {

                console.log("ONTRACK EVENT FIRED!")

                console.log("Remote track received:", event.track)

                setRemoteStreams((previousStreams) => ({
                    ...previousStreams,
                    [remoteSocketID]: event.streams[0]
                }))

            }

            //send the localstreams to the connected browser.
            if (localStreamRef.current) {

                localStreamRef.current.getTracks().forEach((track) => {
                    peerConnection.addTrack(track, localStreamRef.current);
                });

            }

            return peerConnection

        }

        //event handlers

        //handle Connect
        const handleConnect = () => {
            console.log("Connected to Server:", socket.id)

            socket.emit("join-meeting", "TT123")
        }

        //handle user-joined
        const handleUserJoined = async (newUserSocketID) => {
            console.log("A new User Joined:", newUserSocketID)

            if (peerConnectionsRef.current.has(newUserSocketID)) {
                return;
            }

            const peerConnection = createPeerConnection(newUserSocketID)

            //create a offer
            const offer = await peerConnection.createOffer()

            //store offer in local description
            await peerConnection.setLocalDescription(offer)

            console.log("Sending offer to:", newUserSocketID)

            socket.emit("sdp-offer", {
                offer: offer,
                to: newUserSocketID
            })
        }

        //handle recieve-offer
        const handleRecieveOffer = async ({ offer, from }) => {
            console.log("Offer recieved from:", from)

            let peerConnection = peerConnectionsRef.current.get(from);

            if (!peerConnection) {
                console.log("Creating peer connection for", from)
                peerConnection = createPeerConnection(from);
            }

            console.log("Peer connection created", peerConnection)

            //store BrowerAs offer
            await peerConnection.setRemoteDescription(offer)

            const pendingCandidates = pendingICEcandidatesRef.current.get(from) || []

            for (const candidate of pendingCandidates) {
                await peerConnection.addIceCandidate(
                    new RTCIceCandidate(candidate)
                )
            }

            console.log("Stored candidates added successfully")

            pendingICEcandidatesRef.current.delete(from)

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
        const handleRecieveIceCandidate = async ({ candidate, from }) => {
            console.log("ICE candidate recieved from:", from)

            const peerConnection = peerConnectionsRef.current.get(from)

            if (!peerConnection) {
                if (!pendingICEcandidatesRef.current.has(from)) {
                    pendingICEcandidatesRef.current.set(from, []);
                }

                pendingICEcandidatesRef.current.get(from).push(candidate);

                console.log("Candidate stored until peer connection is created.");

                return;
            }


            if (!peerConnection.remoteDescription) {
                if (!pendingICEcandidatesRef.current.has(from)) {
                    pendingICEcandidatesRef.current.set(from, []);
                }

                pendingICEcandidatesRef.current.get(from).push(candidate)

                console.log("Candidate stored for later.")
                return
            }

            //Add the candidate to this browsers WEBRTC connection.
            await peerConnection.addIceCandidate(
                new RTCIceCandidate(candidate)
            )

            console.log("ICE candidate added successfully!")
        }

        const handleRecieveAnswer = async ({ answer, from }) => {
            const peerConnection = peerConnectionsRef.current.get(from);

            if (!peerConnection) {
                console.log("Peer connection not found:", from);
                return;
            }

            if (peerConnection.signalingState !== "have-local-offer") {
                console.log("Unexpected signaling state:", peerConnection.signalingState);
                return;
            }

            await peerConnection.setRemoteDescription(answer);

            console.log("Answer received and set!");
        };

        const handleOtherUserDisconnect = (disconnectedSocketID) => {
            console.log("User disconnected: ", disconnectedSocketID)

            const peerConnection = peerConnectionsRef.current.get(disconnectedSocketID)

            if (peerConnection) {
                //this closes the connection
                peerConnection.close()

                //now removing the socket id from peerConnectionsRef list
                peerConnectionsRef.current.delete(disconnectedSocketID)
            }

            //removing from the stream list.
            setRemoteStreams((previousStreams) => {
                const previousStreamsArray = Object.entries(previousStreams)

                const remaining = previousStreamsArray.filter(([socketID, stream]) => socketID != disconnectedSocketID)

                return Object.fromEntries(remaining)
            })

            //remove from the ice candidate list.
            pendingICEcandidatesRef.current.delete(disconnectedSocketID)
        }

        const handleMyOwnDisconnect = () =>{
            //clear remote streams
            setRemoteStreams({})

            //clear pending ice candidates
            pendingICEcandidatesRef.current.clear()

            //clear all the peerConnections
            peerConnectionsRef.current.forEach(peerConnection=>{
                peerConnection.close()
            })

            peerConnectionsRef.current.clear()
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

        //recieve notification when a user disconnects
        socket.on("user-disconnected", handleOtherUserDisconnect)

        socket.on("disconnect", handleMyOwnDisconnect)

        //cleanup function
        return () => {
            console.log("Cleaning up MeetingRoom<3")

            socket.off("connect", handleConnect)
            socket.off("user-joined", handleUserJoined)
            socket.off("recieve-offer", handleRecieveOffer)
            socket.off("recieve-answer", handleRecieveAnswer)
            socket.off("recieve-ice-candidate", handleRecieveIceCandidate)
            socket.off("user-disconnected", handleOtherUserDisconnect)
            socket.off("disconnect", handleMyOwnDisconnect)

            peerConnectionsRef.current.forEach((peerConnection) => {
                peerConnection.close()
            })


            peerConnectionsRef.current.clear()

            pendingICEcandidatesRef.current.clear();
        }

    }, [])

    const startCamera = async () => {
        try {
            const mediastream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });

            localStreamRef.current = mediastream

            //adding streams if they were not added initially
            peerConnectionsRef.current.forEach((peerConnection) => {

                mediastream.getTracks().forEach((track) => {
                    peerConnection.addTrack(track, mediastream);
                });

            });

            setStreams(mediastream);
            videoRef.current.srcObject = mediastream;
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

    const handleLeaveMeeting = () => {

        //remove the peerConnection
        peerConnectionsRef.current.forEach(peerConnection => {
            peerConnection.close()
        })

        peerConnectionsRef.current.clear()

        //clear the pending ICE candidates
        pendingICEcandidatesRef.current.clear

        //set remote streams empty
        setRemoteStreams({})

        stopCamera() //stops the camera and microphone
        socket.disconnect() //frontend disconnects from signaling server.
    }

    return (
        <div className="row flex-shrink-0 h-100">

            {/* header */}
            <div className="row h-10">
                <h2 className="col-12">Meeting Details</h2>
            </div>

            {/* Main video Area */}
            <div className="row container-fuild h-80">
                <div className="col-6 h-50">
                    <video
                        ref={videoRef}
                        autoPlay />
                </div>
                {Object.entries(remoteStreams).map(([socketID, stream]) => {
                    return <div className="col-6 h-50"><RemoteVideo stream={stream} key={socketID} /></div>
                })}
            </div>

            {/* bottom */}
            <div className="row h-10">
                <h2 className="col-12">Meeting Features</h2>

                <button onClick={startCamera} className="col-3">Start Camera and Microphone</button>
                <button onClick={stopCamera} className="col-3">Stop Camera and Microphone</button>
                <button onClick={toggleCamera} className="col-3">{cameraOn ? "Turn off Camera" : "Turn on Camera"}</button>
                <button onClick={toggleMic} className="col-3">{micOn ? "Mute" : "UnMute"}</button>
            </div>

            <button type="button" onClick={handleLeaveMeeting}>Leave Meeting</button>
        </div>
    )
}

export default MeetingRoom