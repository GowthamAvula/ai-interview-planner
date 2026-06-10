import React,{useState} from 'react'
 import { useNavigate,Link } from 'react-router-dom';
 import { useAuth } from '../hooks/use.Auth';
const Register = () => {
  const navigate = useNavigate();

const [username, setUsername] = useState('');
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');

const {loader, handleregister} = useAuth();

  const handlesubmit = async(e) =>{
    e.preventDefault();
      try{
        await handleregister({username,email,password});
        console.log("Register success");
        navigate('/');
      }catch(err){
        console.log("Register error:",err);
      }
      if(loader){
        return (<main>
            Loading........
        </main>)
    }
  
  }
  return (
    <main>
        <div className="form-container">
            <h1>Register</h1>
        <form onSubmit={handlesubmit}>
            <div className="input-container">
                <label htmlFor="username">Username</label>
                <input 
                onChange={(e)=>{setUsername(e.target.value)}}
                type='text' id='username' name='username' placeholder='Enter your Name' />
            </div>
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
          <p>Already have an account ? <Link to={'/login'}>Login</Link></p>
        </div>
    </main>
  )
}

export default Register
