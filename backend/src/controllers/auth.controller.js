import {registerUser, verifyEmailOTP , loginUser, resendOTP , refreshAccessToken, logoutUser, getMe ,googleLogin} from "../services/auth.service.js"

export async function registerController(req, res, next){
    try {
        const result = await registerUser(req.body);
        res.status(201).json({
            success:true,
            messaage:"registration sussessfully .please verify your email.",
            data:result
        })
    } catch (error) {
        next(error)        
    }
}

export async function verifyEmailController(req,res,next){
    try {
        const result = await verifyEmailOTP(req.body);
        res.cookie("refreshToken", result.refreshToken,{
             httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        res.status(200).json({
            success:true,
            message:"email is successfully verifed.",
            data:{
                user:result.user,
                accessToken:result.accessToken
            }
        })
    } catch (error) {
        next(error)
    }
}

export async function loginController(req,res,next){
    try {
        const result = await loginUser(req.body);
        res.cookie("refreshToken", result.refreshToken,{
             httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        res.status(200).json({
            success:true,
            message:"login successfully .",
            data:{
                user:result.user,
                accessToken:result.accessToken
            }
        })
    } catch (error) {
        next(error)
    }
}

export async function resendController(req, res, next){
    try {
        const result = await resendOTP(req.body);
        res.status(200).json({
            success:true,
            messaage:result.message,
            data:{
                data:result.otp
            }
        })
    } catch (error) {
        next(error)        
    }
}

export async function refreshTokenController(req,res,next){
    try {
        const refreshToken = req.cookies.refreshToken
        const result = await refreshAccessToken(refreshToken);
        res.cookie("refreshToken", result.refreshToken,{
             httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        res.status(200).json({
            success:true,
            message:"access Token refreshed sussesfully.",
            data:{
                accessToken:result.accessToken
            }
        })
    } catch (error) {
        next(error)
    }
}

export async function getMeController(req,res,next){
    try {
        const user = await getMe(req.user.userId)
        return res.status(200).json({
            success:true,
            messaage:"User details fetched successfully",
            data:{
                user
            }
        })
    } catch (error) {
        next(error)
    }
}

export async function logoutController(req,res,next){
    try{
        await logoutUser(req.user.userId);
        res.clearCookie("refreshToken",{
             httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        });
        res.status(200).json({
            success:true,
            message:"logout successfull"
        })
    }catch(error){
        next(error)
    }
}

export async function googleLoginController(req, res, next) {
    try {
        const result = await googleLogin(req.body.credential);

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            success: true,
            message: "Google login successful",
            data: {
                user: result.user,
                accessToken: result.accessToken
            }
        });
    } catch (error) {
        next(error);
    }
}