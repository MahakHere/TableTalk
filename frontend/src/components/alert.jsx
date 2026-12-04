function Alert({title, message, onClose, onConfirm, confirmText}){
    return(
        <div>
            <h1>{title}</h1>
            <p>{message}</p>

            <div>
                <button onClick={onClose}>Cancel</button>
                {onConfirm && <button onClick={onConfirm}>{confirmText || "OK"}</button>}
            </div>
        </div>
    )
}

export default Alert