import React from 'react'
import { useAuth } from '../hooks/use.Auth'
import { Navigate } from 'react-router'


const Proctected = ({children}) => {
 
 const {loader,user} = useAuth();
 
 if(loader){
    return (
        <main><h1>Loading...</h1></main>
    )
 }

 if(!user){
    return <Navigate to={'/login'} />
 }  
 
 
    return children;
}

export default Proctected
