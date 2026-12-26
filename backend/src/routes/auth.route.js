import {Router} from "express"
import { getMeController, loginController, logoutController, refreshTokenController, registerController, resendController, verifyEmailController , googleLoginController } from "../controllers/auth.controller.js"
import {registerValidator , loginValidator , verifyEmailValidator , resendOTPValidator , validateRequest} from "../validators/auth.validator.js"
import { authMiddleware } from "../middleware/auth.middleware.js"
const Authroute = Router()

 Authroute.post("/register", registerValidator ,validateRequest ,registerController)
 Authroute.post("/login", loginValidator,validateRequest ,loginController)
 Authroute.post("/verify-email", verifyEmailValidator,validateRequest ,verifyEmailController)
 Authroute.post("/resend-otp", resendOTPValidator ,validateRequest , resendController)
 Authroute.post("/refresh", refreshTokenController)
 Authroute.post("/logout", authMiddleware ,logoutController)
 Authroute.get("/me",authMiddleware, getMeController)
 Authroute.post("/google", googleLoginController);

export default Authroute