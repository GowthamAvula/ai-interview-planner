import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { register,login,logout,getme } from "../services/auth.api";


export const useAuth =  () => {
    const context = useContext(AuthContext)
    const {user, setUser, loader, setLoader} = context;

        const handlelogin = async ({email,password}) =>{

            setLoader(true);
            try{
            const data = await login({email,password})
           setUser(data.user);
            }
            catch(err){}
            finally{
           setLoader(false);
            } 
        }

        const handleregister = async ({username,email,password}) =>{
            setLoader(true);
            try{
            const data = await register({username,email,password});
            setUser(data.user)
            }
            catch(err){}
            finally{
            setLoader(false);
            }
        }
        const handlelogout = async()=>{
            setLoader(true);
            try{
            const data = await logout();
            setUser(null);
            }
            catch(err){}
            finally{
            setLoader(false);
            }
        }

        return ({
            user,loader,handlelogin,handlelogout,handleregister}
        )
}