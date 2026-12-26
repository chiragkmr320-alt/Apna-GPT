import { createContext, useContext , useState , useEffect} from "react";
import { loginUser , logoutUser , refreshToken , getMe, verifyEmail , googleLoginUser } from "../features/auth/services/auth.service.js";

export const authstore = createContext();

export const AuthProvider = ({children})=>{

    const [user, setUser] = useState(null)
    const [accessToken, setAccessToken] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [loading, setLoading] = useState(true);

     const saveAuth = (response) => {
        const { user, accessToken } = response.data;

        setUser(user);
        setAccessToken(accessToken);
        setIsAuthenticated(true);

        localStorage.setItem("accessToken", accessToken);
    };

    const loginWithGoogle = async (credential) => {
        const response = await googleLoginUser(credential);
        saveAuth(response);
        return response;
    };

    const login = async(userData) =>{
        try {
            const response = await loginUser(userData);
            const {user , accessToken} = response.data;
            setUser(user);
            setAccessToken(accessToken);
            setIsAuthenticated(true);
            localStorage.setItem("accessToken",accessToken)
            return response; 
        } catch (error) {
            throw error;
        }
    }

    const completeVerification = async(email,otp)=>{
        try {
            const response = await verifyEmail(email ,otp);
            const {user , accessToken} = response;
            setUser(user);
            setAccessToken(accessToken);
            setIsAuthenticated(true);
            localStorage.setItem("accessToken",accessToken)
            return response; 
        } catch (error) {
            throw error;
        }
    }

    const logout = async()=>{
        try {
             await logoutUser()
        setUser(null);
        setAccessToken(null);
        setIsAuthenticated(false)
        localStorage.removeItem("accessToken")
        } catch (error) {
            throw error;
        }
    }

    useEffect(()=>{
        const checkAuth = async()=>{
            try {
                const refreshResponse = await refreshToken()
                const newAccessToken = refreshResponse.data.accessToken;
                localStorage.setItem("accessToken", newAccessToken);
                setAccessToken(newAccessToken);
                const userResponse = await getMe()
                setUser(userResponse.data.user)
                setIsAuthenticated(true)
            } catch (error) {
                setUser(null)
                setAccessToken(null)
                setIsAuthenticated(false)
                localStorage.removeItem("accessToken")
            }finally{
                setLoading(false)
            }
        }
        checkAuth();
    },[])

    return (<authstore.Provider value={{user,
         loading ,
         login , 
         logout ,
         loginWithGoogle,
         accessToken,
         completeVerification,
         isAuthenticated
        }}>{children}</authstore.Provider>)
}

export const useAuth = () => useContext(authstore)