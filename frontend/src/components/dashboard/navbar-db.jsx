function NavbarDB({onToggle}){
    return(
        <div className="d-flex">
            <button onClick={onToggle}><i class="fa-solid fa-bars"></i></button>
            <p>Navbar</p>
        </div>
       
    )
}

export default NavbarDB