import api from "../../../services/api";

export async function registerUser(userData) {
    const response = await api.post("/auth/register",userData);
    return response.data;
}

export async function verifyEmail(email, otp){
    const response = await api.post("/auth/verify-email", {email , otp});
    return response.data.data;
}

export async function loginUser(userData){
    const response = await api.post("/auth/login", userData);
    return response.data;
}

export async function resendOTP(email){
    const response = await api.post("/auth/resend-otp", {email});
    return response.data;
}

export async function logoutUser(){
    const response = await api.post("/auth/logout");
    return response.data;
}

export async function refreshToken(){
    const response = await api.post("/auth/refresh");
    return response.data;
}

export async function getMe(){
    const response = await api.get("/auth/me");
    return response.data;
}

export async function googleLoginUser(credential) {
    const response = await api.post("/auth/google", { credential });
    return response.data;
}