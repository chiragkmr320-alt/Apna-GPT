import { useAuth } from '../context/AuthContext'
import { Navigate , Outlet } from 'react-router-dom'
const PublicRoute = () => {
  const { isAuthenticated , loading} = useAuth()
  if(loading){
    return <div>Loading...</div>
  }
  if( isAuthenticated){
    return <Navigate to={"/main"} replace/>
  }
  return <Outlet />
}

export default PublicRoute
