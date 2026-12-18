import { useRef, useState, useEffect } from "react"
import { socket } from "../services/signalingServer"
import RemoteVideo from "../components/remoteVideo"

//icons
import { FaVideo, FaVideoSlash, FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { MdCallEnd } from "react-icons/md";
import { LuAudioLines } from "react-icons/lu";
import { IoChatbubbleSharp } from "react-icons/io5";

function MeetingRoom() {

    const videoRef = useRef(null)

    const [streams, setStreams] = useState(null);
    const [cameraOn, setCameraOn] = useState(true)
    const [micOn, setMicOn] = useState(true)

    const peerConnectionsRef = useRef(new Map())
    const pendingICEcandidatesRef = useRef(new Map())

    const [remoteStreams, setRemoteStreams] = useState({})
    const localStreamRef = useRef(null)

    const [remoteMicStatus, setRemoteMicStatus] = useState({})

    //chat useStates
    const [showChat, setShowChat] = useState(false)
    const [message, setMessage] = useState("")
    const [messages, setMessages] = useState([])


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

            // Send current microphone status to the new participant
            socket.emit("send-updated-mic-status", {
                micOn,
                to: newUserSocketID
            });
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

        const handleMyOwnDisconnect = () => {
            //clear remote streams
            setRemoteStreams({})

            //clear pending ice candidates
            pendingICEcandidatesRef.current.clear()

            //clear all the peerConnections
            peerConnectionsRef.current.forEach(peerConnection => {
                peerConnection.close()
            })

            peerConnectionsRef.current.clear()
        }

        //handle remote mic status
        const handleRemoteMicStatus = ({ micOn, from }) => {

            console.log("YO mic status recieved by frontend.")

            setRemoteMicStatus(previousStatus => ({
                ...previousStatus,
                [from]: micOn
            }));
        }

        const handle = (existingUsers) => {
                existingUsers.forEach(userID => {
                    socket.emit("send-updated-mic-status", {
                        micOn,
                        to: userID
                    });
                });
            }

        const handleRecieveMessage = (data) =>{

            console.log("Message Recieved: ",data.message)

            setMessages((prevMessages)=>[
                ...prevMessages,
                data
            ])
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

        //handle disconnect
        socket.on("disconnect", handleMyOwnDisconnect)

        //handle remote mic status change
        console.log("Registering mic listener");
        socket.on("recieve-mic-status", handleRemoteMicStatus)

        socket.on("existing-users", handle);

        //chat
        socket.on("recieve-message", handleRecieveMessage)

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

            //chat 
            socket.off("recieve-message", handleRecieveMessage)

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
        socket.emit("mic-status-changed", audioTrack.enabled)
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

    //chat control handlers
    const handleChat = () =>{
        setShowChat(!showChat)
    }

    const handleMessage = (e)=>{
        e.preventDefault()

        if (message.trim() === "") return

        socket.emit("send-message", message)

        console.log("Message: ", message)
        setMessage("")
    }

    const participantCount = Object.keys(remoteStreams).length + 1;

    const columns = Math.ceil(Math.sqrt(participantCount));

    const rows = Math.ceil(participantCount / columns);

    return (
        <div className="d-flex flex-row bg-dark">
            <div className="d-flex flex-column vh-100 bg-dark text-white flex-grow-1">

                {/* header */}
                <div className="text-center p-3 border-bottom" style={{ height: "8%" }}>
                    <p>Meeting Details</p>
                </div>

                {/* Main video Area */}

                <div style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                    gap: "12px",
                    height: "79%"
                }} className="m-2">

                    <div className="position-relative rounded-3 overflow-hidden">
                        <video
                            ref={videoRef}
                            autoPlay
                            style={{ objectFit: "cover" }}
                            className="w-100 h-100" />

                        {videoRef.current && <span className="position-absolute bottom-0 start-0 m-2" style={{ fontSize: "20px", color: "white" }}>You</span>}
                        {videoRef.current && <span className="position-absolute top-0 end-0 m-2" style={{ fontSize: "20px", color: "black" }}>{micOn ? <LuAudioLines /> : <FaMicrophoneSlash />}</span>}
                    </div>

                    {Object.entries(remoteStreams).map(([socketID, stream]) => {
                        return <RemoteVideo stream={stream}
                            micOn={remoteMicStatus[socketID]} key={socketID} />
                    })}
                </div>

                {/* bottom */}
                <div className="p-3 border-top d-flex justify-content-center align-items-center">

                    <button onClick={startCamera} className="btn btn-light ms-3 me-3">Start Camera and Microphone</button>
                    <button onClick={stopCamera} className="btn btn-light ms-3 me-3">Stop Camera and Microphone</button>
                    <button onClick={toggleCamera} className="rounded-circle d-flex align-items-center justify-content-center border-0 ms-3 me-3" style={{ height: "40px", width: "40px", fontSize: "23px" }}>{cameraOn ? <FaVideo /> : <FaVideoSlash />}</button>
                    <button onClick={toggleMic} className="rounded-circle d-flex align-items-center justify-content-center border-0 ms-3 me-3" style={{ height: "40px", width: "40px", fontSize: "23px" }}>{micOn ? <FaMicrophone /> : <FaMicrophoneSlash />}</button>
                    <button type="button" onClick={handleLeaveMeeting} className="rounded-circle d-flex align-items-center justify-content-center border-0 ms-3 me-3" style={{ height: "40px", width: "40px", fontSize: "23px" }}><MdCallEnd /></button>
                    <button type="button" onClick={handleChat} className="rounded-circle d-flex align-items-center justify-content-center border-0 ms-3 me-3" style={{ height: "40px", width: "40px", fontSize: "23px" }}><IoChatbubbleSharp /></button>
                </div>
            </div>

             {showChat && <div className="d-flex flex-column rounded-start-4 bg-light position-relative" style={{width:"300px", height:"100vh"}}>
                    <h3 className="m-3 border-bottom text-secondary flex-shrink-0">Chats</h3>
                    <div className="p-3 flex-grow-1 overflow-auto ">
                        {messages.map((data, index)=>{
                            return <p key={index}>{data.from == socket.id ? "You": "Participant"}: {data.message}</p>
                        })}
                    </div>
                    <form className=" w-100 p-3 flex-shrink-0" onSubmit={handleMessage}>
                        <input 
                        type="text" 
                        placeholder="Type Something..." 
                        className="form-control"
                        value={message}
                        onChange={(e)=>setMessage(e.target.value)}></input>
                    </form>
             </div>}    
        </div>
    )
}

export default MeetingRoom