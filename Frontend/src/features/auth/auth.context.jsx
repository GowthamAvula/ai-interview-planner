import { createContext , useState,useEffect } from "react";
import { getme } from "./services/auth.api";

export const AuthContext = createContext();



export const AuthProvider = ({children}) =>{

        const [user , setUser] = useState(null);

        const [loader, setLoader] = useState(true);


        useEffect(()=>{
            const getAndSetUser = async () =>{
                const data = await getme()
                setUser(data);
                setLoader(false);

            }
        getAndSetUser();
} , [])

        return (
            <AuthContext.Provider value={{user,setUser,loader,setLoader}}>
                {children}
            </AuthContext.Provider>
        )


}