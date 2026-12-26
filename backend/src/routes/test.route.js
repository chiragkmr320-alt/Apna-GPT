import {Router} from "express"
import AppError from "../utils/AppError.js";
const router = Router()

router.get("/error", (req, res, next) => {
    throw new AppError("This is a test error", 400);
});

export default router