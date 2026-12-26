import { verifyAccessToken } from "../utils/token.js";
import AppError from "../utils/AppError.js";

export function authMiddleware(req, res, next){
    try {
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            throw new AppError("access token is required" , 401)
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            throw new AppError("Access token is required", 401);
        }

        const decoded = verifyAccessToken(token)

        req.user = {
            userId:decoded.userId || decoded.id || decoded._id,
        }
        next()
    } catch (error) {
        next(error)
    }
}