import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import './Auth.css';

const Signup = ({ onSignup }) => {
    const [username, setUsername] = useState('');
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
            const response = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    rating: ratings[level]
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Signup failed');
            }

            console.log('Signup success:', data);
            localStorage.setItem('user', JSON.stringify(data.user));
            sessionStorage.setItem('user', JSON.stringify(data.user));
            if (onSignup) onSignup(data.user);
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
            if (!res.ok) throw new Error(data.error || 'Google Signup failed');

            localStorage.setItem('user', JSON.stringify(data.user));
            sessionStorage.setItem('user', JSON.stringify(data.user));
            if (onSignup) onSignup(data.user);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleGoogleError = () => {
        setError('Google Sign-Up was unsuccessful. Try again later.');
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Create Account</h2>
                <p>Join the chess community today</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && <div className="error-message" style={{ color: '#ff4d4f', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            placeholder="johndoe"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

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

                    <div className="form-group">
                        <label>Skill Level</label>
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

                    <button type="submit" className="auth-button">Sign Up</button>

                    <div className="auth-divider">
                        <span>OR</span>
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
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
};

export default Signup;
