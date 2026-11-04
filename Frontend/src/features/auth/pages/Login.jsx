import React, { useState } from 'react';
import './aut.form.scss';
import './styles/button.scss';
import { useAuth } from '../hooks/use.Auth';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
    const navigate = useNavigate();
    const { loader, handlelogin } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handlesubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password) {
            setError('Please enter both email and password.');
            return;
        }

        setSubmitting(true);
        try {
            await handlelogin({ email, password });
            navigate('/');
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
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
                <h1>Login</h1>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handlesubmit}>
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
                        {submitting ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p>Don't have an account? <Link to="/register">Register</Link></p>
            </div>
        </main>
    );
};

export default Login;
