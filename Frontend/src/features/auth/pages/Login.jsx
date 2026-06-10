import React,{useState} from 'react'
import './aut.form.scss'
import './styles/button.scss'
import { useAuth } from '../hooks/use.Auth'
import { Link,useNavigate } from 'react-router-dom'


const Login = () => {
        const navigate = useNavigate();
        const {loader, handlelogin} = useAuth();
        const [email, setEmail] = useState('');
        const [password, setPassword] = useState('');

        const handlesubmit = async(e) =>{
            e.preventDefault();
             try {
        await handlelogin({ email, password });
        console.log("Login success");
        navigate('/');
    } catch (err) {
        console.log("Login error:", err);
    }
        }
        if(loader){
            return (<main>
                Loading........
            </main>)
        }

  return (
    <main>
        <div className="form-container">
            <h1>Login</h1>
        <form onSubmit={handlesubmit}>
            <div className="input-container">
                <label htmlFor="email">Email</label>
                <input 
                onChange={(e)=>{setEmail(e.target.value)}}
                type='email' id='email' name='email' placeholder='Enter your Email' />

            </div>
            <div className="input-container">
                <label htmlFor="password">Password</label>
                <input 
                onChange={(e)=>{setPassword(e.target.value)}}
                type='password' id='password' name='password' placeholder='Enter your Password' />   
            </div>

            <button className='button primary-button'>Login</button>
        </form>
        <p>Don't have an account ? <Link to={'/register'}>Register</Link></p>
        </div>
    </main>
  )
}

export default Login
