import React, { useEffect } from 'react';
import { useAuth } from '../hooks/use.Auth';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
    const { handlelogout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        handlelogout().finally(() => {
            navigate('/login');
        });
    }, []);

    return (
        <main>
            <h1>Logging out...</h1>
        </main>
    );
};

export default Logout;
