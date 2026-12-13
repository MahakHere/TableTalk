import { useOutletContext } from "react-router-dom"

function DashboardContent() {
    const { name, email } = useOutletContext()

    //greet command
    let greet
    const currentHour = new Date().getHours()

    if (currentHour < 12) {
        greet = "Good Morning"
    } else if (currentHour < 17) {
        greet = "Good Afternoon"
    } else {
        greet = "Good Evening"
    }

    return (
        <>
            <div className=" ms-5 me-5 mt-4 card">
                <div className="card-body">
                    <h2 className="card-title">{greet} {name}!</h2>
                    <p className="card-text">See what's happening with you meetings.</p>
                </div>
            </div>

            <div className=" ms-5 me-5 mt-4 d-flex justify-content-between">
                <div className="card">
                    <div class="card-header">
                        <i className="fa-regular fa-calendar"></i> Scheule
                    </div>
                    <div className="card-body">
                        <h2 className="card-title">{greet} {name}!</h2>
                        <p className="card-text">See what's happening with you meetings.</p>
                    </div>
                </div>

                <div className="card">
                    <div class="card-header">
                        Join
                    </div>
                    <div className="card-body">
                        <h2 className="card-title">{greet} {name}!</h2>
                        <p className="card-text">See what's happening with you meetings.</p>
                    </div>
                </div>

                <div className="card">
                    <div class="card-header">
                        Host
                    </div>
                    <div className="card-body">
                        <h2 className="card-title">{greet} {name}!</h2>
                        <p className="card-text">See what's happening with you meetings.</p>
                    </div>
                </div>
            </div>
        </>
    )
}

export default DashboardContent