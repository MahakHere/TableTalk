import { useState} from "react"

function ScheduleMeet() {
    const [topic, setTopic] = useState("")
    const [description, setDescription] = useState("")
    const [date, setDate] = useState("")
    const [time, setTime] = useState("")
    const [email, setEmail] = useState("")
    const [invitees, setInvitees] = useState([])
    const [meetingIDpref, setMeetingIDpref] = useState("automatic")
    const [showOptions, setShowOptions] = useState(false)
    const [options, setOptions] = useState({
        allowBeforeHost: false,
        muteOnEntry: false,
        microphoneAccess: false,
        cameraAccess: false,
        screenSharing: false
    })
    const [security, setSecurity] = useState({
        passcodeEnabled: false,
        passcode: "",
        waitingRoom: false
    })

    const handleClick = () => {
        setShowOptions(!showOptions);
    }

    const handleAdd = () => {
        if (email.trim() == "") {
            return
        }

        setInvitees([...invitees, email.trim()])
        setEmail("")
    }

    const handleSchedule = async () => {

        console.log("Button was clicked")
        const response = await fetch("http://localhost:8080/api/meetings/schedule", {
            method: "POST",
            credentials: "include", //as we have origins(of frontend and backend) we are telling that frontend should send jwt tokens.
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                topic,
                description,
                date,
                time,
                invitees,
                meetingIDpref,
                options,
                security,
            })
        })

        const data = await response.json()
        console.log(data.message)


    }

    return (
        <div className="mt-5">
            <form>
                {/* basic meeting details */}
                <div className="mb-3 ms-5 me-5 row">
                    <div className="col-4">
                        <label htmlFor="title" className="form-label">Topic</label>
                    </div>
                    <div className="col-8">
                        <input id="title"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Enter a Meeting Title."
                            className="form-control"
                            type="text" />
                    </div>
                </div>

                <div className="mb-3 ms-5 me-5 row">
                    <div className="col-4">
                        <label htmlFor="description" className="form-label">Description(optional)</label>
                    </div>
                    <div className="col-8">
                        <input id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add Meeting details.."
                            className="form-control"
                            type="text" />
                    </div>
                </div>

                <div className="mb-3 ms-5 me-5 row">
                    <div className="col-4">
                        <label className="form-label" htmlFor="date">When</label>
                    </div>
                    <div className="d-flex col-8">
                        <input id="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            placeholder="Select a Meeting Time."
                            className="form-control me-3"
                            type="date" />

                        <input
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            placeholder="Select a Meeting Time."
                            className="form-control"
                            type="time" />
                    </div>
                </div>

                {/* invite participants */}
                <div className="row ms-5 me-5 mb-3">
                    <div className="col-4">
                        <label htmlFor="invitees" className="form-label">Invite Participants</label>
                    </div>
                    <div className="col-8">
                        <div className="d-flex mb-2">
                            <input id="invitees"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="form-control me-2"
                                type="email" />
                            <button className="btn btn-outline-primary" onClick={handleAdd} type="button">Add</button>
                        </div>
                        <div>
                            {invitees.map((person, index) => {
                                return <span className="me-2 badge rounded-pill text-bg-light">
                                    {person}
                                    <button type="button" className="btn-close ms-1" style={{ fontSize: "8px", color: "black" }} onClick={() => {
                                        setInvitees(invitees.filter((_, i) => i != index))
                                    }}></button></span>
                            })}
                        </div>
                    </div>
                </div>

                {/* meeting id */}
                <div className="ms-5 mb-3 me-5 row">
                    <div className="col-4">Meeting ID</div>

                    <div className="form-check col-4">
                        <input id="personal"
                            checked={meetingIDpref === "personal"}
                            value="personal"
                            onChange={(e) => setMeetingIDpref(e.target.value)}
                            className="form-check-input"
                            type="radio"
                            name="meetingIdType" />
                        <label htmlFor="personal" className="form-check-label">Personal Meeting ID</label>
                    </div>

                    <div className="form-check col-4">
                        <input id="automatic"
                            checked={meetingIDpref === "automatic"}
                            value="automatic"
                            onChange={(e) => setMeetingIDpref(e.target.value)}
                            className="form-check-input"
                            type="radio"
                            name="meetingIdType" />
                        <label htmlFor="automatic" className="form-check-label">Generate Automatically</label>
                    </div>
                </div>

                {/* participant permissions */}
                <div className="row ms-5 me-5 mb-3">
                    <div className="col-4">Options</div>
                    <div className="col-8">
                        <button type="button" onClick={handleClick} className="btn btn-link">{showOptions ? "Hide" : "Show"}</button>
                        {showOptions && <>
                            <div className="form-check">
                                <input id="allowBeforeHost"
                                    checked={options.allowBeforeHost}
                                    onChange={(e) => setOptions({ ...options, allowBeforeHost: e.target.checked })}
                                    className="form-check-input"
                                    type="checkbox" />
                                <label htmlFor="allowBeforeHost" className="form-check-label">Participants can enter before host.</label>
                            </div>
                            <div className="form-check">
                                <input id="muteOnEntry"
                                    checked={options.muteOnEntry}
                                    onChange={(e) => setOptions({ ...options, muteOnEntry: e.target.checked })}
                                    className="form-check-input"
                                    type="checkbox" />
                                <label htmlFor="muteOnEntry" className="form-check-label">Mute participants on entry.</label>
                            </div>
                            <div className="form-check">
                                <input id="microphoneAccess"
                                    checked={options.microphoneAccess}
                                    onChange={(e) => setOptions({ ...options, microphoneAccess: e.target.checked })}
                                    className="form-check-input"
                                    type="checkbox" />
                                <label htmlFor="microphoneAccess" className="form-check-label">Participants has Microphone Access.</label>
                            </div>
                            <div className="form-check">
                                <input id="cameraAccess"
                                    checked={options.cameraAccess}
                                    onChange={(e) => setOptions({ ...options, cameraAccess: e.target.checked })}
                                    className="form-check-input"
                                    type="checkbox" />
                                <label htmlFor="cameraAccess" className="form-check-label">Participants has camera Access.</label>
                            </div>
                            <div className="form-check">
                                <input id="screenSharing"
                                    checked={options.screenSharing}
                                    onChange={(e) => setOptions({ ...options, screenSharing: e.target.checked })}
                                    className="form-check-input"
                                    type="checkbox" />
                                <label htmlFor="screenSharing" className="form-check-label">Participants can share their screen.</label>
                            </div>
                        </>}
                    </div>
                </div>


                {/* meeting security */}
                <div className="row ms-5 me-5 mb-3">
                    <div className="col-4">Security</div>

                    <div className="col-8">
                        <div className="form-check">
                            <input id="passcode"
                                checked={security.passcodeEnabled}
                                onChange={(e) => setSecurity({ ...security, passcodeEnabled: e.target.checked })}
                                className="form-check-input"
                                type="checkbox" />
                            <label htmlFor="passcode" className="form-check-label">Passcode</label>
                        </div>
                        <div className="form-check">
                            <input id="waitingRoom"
                                checked={security.waitingRoom}
                                onChange={(e) => setSecurity({ ...security, waitingRoom: e.target.checked })}
                                className="form-check-input"
                                type="checkbox" />
                            <label htmlFor="waitingRoom" className="form-check-label">Waiting Room</label>
                        </div>
                    </div>
                </div>

                <div className="ms-5">
                    <button className="btn btn-outline-primary me-3" style={{ width: "90px" }} type="button" onClick={handleSchedule} id="saveBtn">Save</button>
                    <button className="btn" type="button">cancel</button>
                </div>
            </form>
        </div>
    )
}

export default ScheduleMeet