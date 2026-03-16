import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import './Auth.css';

const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [level, setLevel] = useState('beginner');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const ratings = {
        beginner: 600,
        intermediate: 1200,
        advanced: 1800
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }

            console.log('Login success:', data);
            localStorage.setItem('user', JSON.stringify(data.user));
            sessionStorage.setItem('user', JSON.stringify(data.user));
            if (onLogin) onLogin(data.user);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleGoogleSuccess = async (response) => {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
        try {
            const res = await fetch(`${API_URL}/google-login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    credential: response.credential,
                    rating: ratings[level]
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Google Login failed');

            localStorage.setItem('user', JSON.stringify(data.user));
            sessionStorage.setItem('user', JSON.stringify(data.user));
            if (onLogin) onLogin(data.user);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleGoogleError = () => {
        setError('Google Sign-In was unsuccessful. Try again later.');
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Welcome Back</h2>
                <p>Enter your details to continue your game</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && <div className="error-message" style={{ color: '#ff4d4f', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="name@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="auth-button">Sign In</button>
                    
                    <div className="auth-divider">
                        <span>OR</span>
                    </div>

                    <div className="form-group">
                        <label>Initial Skill Level (for New Google Accounts)</label>
                        <div className="level-selection">
                            {Object.keys(ratings).map((lvl) => (
                                <label key={lvl} className={`level-option ${level === lvl ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="level"
                                        value={lvl}
                                        checked={level === lvl}
                                        onChange={(e) => setLevel(e.target.value)}
                                    />
                                    <span className="level-label">{lvl.charAt(0).toUpperCase() + lvl.slice(1)}</span>
                                    <span className="rating-preview">{ratings[lvl]} ELO</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="google-auth-wrapper">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            useOneTap
                            theme="filled_black"
                            width="100%"
                        />
                    </div>
                </form>

                <div className="auth-footer">
                    Don't have an account? <Link to="/signup">Sign up</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
