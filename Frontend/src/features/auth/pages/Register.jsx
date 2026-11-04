import React, { useState } from 'react';
import './aut.form.scss';
import './styles/button.scss';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/use.Auth';

const Register = () => {
    const navigate = useNavigate();
    const { loader, handleregister } = useAuth();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handlesubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !email.trim() || !password) {
            setError('Please fill in all fields.');
            return;
        }

        setSubmitting(true);
        try {
            await handleregister({ username, email, password });
            navigate('/');
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loader && !submitting) {
        return (
            <main>
                <h1>Loading...</h1>
            </main>
        );
    }

    return (
        <main>
            <div className="form-container">
                <h1>Register</h1>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handlesubmit}>
                    <div className="input-container">
                        <label htmlFor="username">Username</label>
                        <input 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            type="text"
                            id="username"
                            name="username"
                            placeholder="Enter your Name"
                            required
                        />
                    </div>

                    <div className="input-container">
                        <label htmlFor="email">Email</label>
                        <input 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter your Email"
                            required
                        />
                    </div>

                    <div className="input-container">
                        <label htmlFor="password">Password</label>
                        <input 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter your Password"
                            required
                        />   
                    </div>

                    <button 
                        type="submit" 
                        className="button primary-button"
                        disabled={submitting}
                    >
                        {submitting ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <p>Already have an account? <Link to="/login">Login</Link></p>
            </div>
        </main>
    );
};

export default Register;
