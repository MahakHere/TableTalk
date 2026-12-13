import { useEffect, useState } from "react"

function UpcomingMeets() {
    const [upcomingMeetings, setUpcomingMeetings] = useState([])

    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                const response = await fetch("http://localhost:8080/api/meetings/upcomings", {
                    method: "GET",
                    credentials: "include"
                })

                const data = await response.json()

                if (!response.ok || !data.success) {
                    console.log(data.message)
                    return
                }

                setUpcomingMeetings(data.upcomingMeetings)

            } catch (err) {
                console.log("Some Error Occured!", err)
            }
        }

        fetchMeetings();
    }, [])

    return (

        <>
            <p>Heyy there! Welcome to the page of Upcoming Meetings.</p>
            {upcomingMeetings.map((meeting) => {
                return <div>
                    <h4>{meeting.topic}</h4>
                    <p>{meeting.date}</p>
                    <p>{meeting.time}</p>
                </div>
            })}
        </>
    )
}

export default UpcomingMeets