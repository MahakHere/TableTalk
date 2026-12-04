const jwt = require("jsonwebtoken")

function authMiddleware(req, res, next){ //this function will verify whether the token is valid or not.
    try{
        const token = req.cookies?.token

        //check whether token exists or not
        if(!token){
            return res.status(401).json({
                success:false,
                message:"Authentication required, please login."
            })
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms:["HS256"]
            }
        )

        console.log(decoded)

        req.userId = decoded.sub

        next()
    }catch(error){
        return res.status(401).json({
            success:false,
            message:"Invalid or expired response."
        })
    }    
}

module.exports =  authMiddleware