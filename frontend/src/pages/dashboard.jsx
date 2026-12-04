import { useEffect, useState } from "react"
import {useNavigate} from "react-router-dom"
import Alert from "../components/alert"

function Dashboard(){
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const navigate = useNavigate()

    const [alert, setAlert] = useState(null)

    useEffect(()=>{
        async function fetchUser(){
        try{
            const response = await fetch("http://localhost:8080/api/auth/me",{
                method:"GET",
                credentials:"include"
            })

            const data = await response.json()

            if(!response.ok || !data.success){
                setAlert({
                    title:"Error Fetching the User",
                    message:data.message
                })
                return
            }

            setUser(data.user)
        }catch(error){
            console.log("Error fetching user:", error);
            navigate("/login", { replace: true });
        }finally{
            setLoading(false);
        }}

        fetchUser()
    }, [navigate])

    if (loading) {
        return <h2>Loading dashboard...</h2>;
    }

    if (!user && !alert) {
        return null;
    }

    return(
        <>

        {alert && <Alert
        title={alert.title}
        message={alert.message}
        onClose={()=>{
            setAlert(null)
        }}
        confirmText="Login"
        onConfirm={()=>{
            setAlert(null)
            navigate("/login", {replace:true})
        }}/>}

        {user && <div>
        <h1>welcome, {user.name}</h1>
        <p>Email: {user.email}</p>
        </div>}
        </>
    )
}

export default Dashboard