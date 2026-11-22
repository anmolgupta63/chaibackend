import { user } from "../models/user.models.js";
import { ApiError } from "../utils/api-error.js";
import { asynchandler } from "../utils/async-handler.js";

export const verifyJWT = asynchandler(async(req, res, next) => {
     req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","")

     if (!token) {
         throw new ApiError(401, "unauthorized request");
     }
     try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        const User = await user.findById(decodedToken?._id).select(
            "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
        );
    if (!user) {
        throw new ApiError(401, "Invalid access token");  
    }
    req.User = User
      next()
     } catch (error) {
        throw new ApiError(401, "invalid access token");
        
     }
})