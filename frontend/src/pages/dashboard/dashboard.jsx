import { useEffect, useState } from "react"
import { Outlet, useNavigate, useLocation } from "react-router-dom"
import Alert from "../../components/alert"
import NavbarDB from "../../components/dashboard/navbar-db"
import SidebarDB from "../../components/dashboard/sidebar-db"
import Footer from "../../components/footer"
import sidebarbg from "../../components/dashboard/sidebg.svg"

function Dashboard() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const navigate = useNavigate()

    const [alert, setAlert] = useState(null)
    const [isopen, setIsopen] = useState(false)

    const location = useLocation()
    const email = location.state?.email
    const name = location.state?.name

    useEffect(() => {
        async function fetchUser() {
            try {
                const response = await fetch("http://localhost:8080/api/auth/me", {
                    method: "GET",
                    credentials: "include"
                })

                const data = await response.json()

                if (!response.ok || !data.success) {
                    setAlert({
                        title: "Error Fetching the User",
                        message: data.message
                    })
                    return
                }

                setUser(data.user)
            } catch (error) {
                console.log("Error fetching user:", error);
                navigate("/login", { replace: true });
            } finally {
                setLoading(false);
            }
        }

        fetchUser()
    }, [navigate])

    if (loading) {
        return <h2>Loading dashboard...</h2>;
    }

    if (!user && !alert) {
        return null;
    }

    const handleToggle = () => {
        setIsopen(!isopen)
    }

    return (
        <>

            {alert && <Alert
                title={alert.title}
                message={alert.message}
                onClose={() => {
                    setAlert(null)
                }}
                confirmText="Login"
                onConfirm={() => {
                    setAlert(null)
                    navigate("/login", { replace: true })
                }} />}

            {user && <><div className="d-flex" style={{ minHeight: "100vh", position: "relative" }}>
                <img
                    src={sidebarbg}
                    alt=""
                    style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        width: "100%",
                        height: "250px",
                        objectFit: "fill",
                        zIndex: 0,
                        display: "block",
                        opacity: 0.5
                    }}
                />
                <SidebarDB isopen={isopen} />
                <div className="w-100">
                    <NavbarDB onToggle={handleToggle} opened={isopen} />
                    <div>
                        <Outlet context={{ name, email }} />
                    </div>
                </div>
            </div>
                <Footer /></>}
        </>
    )
}

export default Dashboard