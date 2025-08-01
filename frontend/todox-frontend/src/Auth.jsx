import { useState } from 'react';
import './Auth.css';

const AUTH_API_URL = import.meta.env.VITE_AUTH_API_URL;

function Auth({login}) {
    const authStateEnum = Object.freeze({ LOGIN: 0, SIGNUP: 1, SIGNUP_SUCCESS: 2 });
    const [authState, setAuthState] = useState(authStateEnum.LOGIN);
    const signUpFlow = () => setAuthState(authStateEnum.SIGNUP);
    const logInFlow = () => setAuthState(authStateEnum.LOGIN);
    const authSuccessFlow = () => setAuthState(authStateEnum.SIGNUP_SUCCESS);
    
    switch(authState) {
        case authStateEnum.LOGIN:
            return <LogIn login={login} signUpFlow={signUpFlow} />;
        case authStateEnum.SIGNUP:
            return <SignUp authSuccessFlow={authSuccessFlow} />;
        case authStateEnum.SIGNUP_SUCCESS:
            return <SignUpSuccessful logInFlow={logInFlow} />;
    }
}

function SignUpSuccessful({logInFlow}) {
    return (
        <>
            <h3>sign up successful :)</h3>
            <button className="light-button" onClick={logInFlow}>go to login</button>
        </>
    );
}

function LogIn({login, signUpFlow}) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginMessage, setLoginMessage] = useState('');

    const handleLogin = () => {
        fetch(`${AUTH_API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password,
            }),
        })
        .then(response => {
            if(!response.ok) {
                response.json().then(json => {
                    setLoginMessage(json.message);
                    setUsername('');
                    setPassword('');
                });
            } else {
                response.json().then(json => login(json.access_token));
            }
        });
    }

    return (
        <div className="auth-container">
            <h1 id="todox-heading">todox login</h1>
            <hr align="left" width="30%" color="lightgray" />
            <p className="auth-hint">{loginMessage}</p>
            <input placeholder="username" value={username} onChange={e => setUsername(e.target.value)} />
            <input type="password" placeholder="password" value={password} onChange={e => setPassword(e.target.value)} />
            <button className="solid-button" onClick={handleLogin} >login</button>
            <button className="light-button" onClick={signUpFlow}>signup</button>
        </div>
    );
}

function SignUp({authSuccessFlow}) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [signupMessage, setSignupMessage] = useState('');

    const clearPasswordFields = () => {
        setPassword('');
        setConfirmPassword('');
    }

    const signUpHandler = () => {
        const [isValid, validationMessage] = validatePassword(password, confirmPassword);
        if(!isValid) {
            setSignupMessage(validationMessage);
            clearPasswordFields();
            return;
        }
        fetch(`${AUTH_API_URL}/signup`, {
            method: 'POST',
            headers: {
                'Content-type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password,
            }),
        })
        .then(response => {
            if(!response.ok) {
                response.json().then(json => {
                    setSignupMessage(json.message);
                    setUsername('');
                });
            } else {
                authSuccessFlow();
            }
        });
    }

    return (
        <div className="auth-container">
            <h1 id="todox-heading">todox signup</h1>
            <hr align="left" width="30%" color="lightgray" />
            <p className="auth-hint">{signupMessage}</p>
            <input placeholder="username" value={username} onChange={e => setUsername(e.target.value)} />
            <input type="password" placeholder="password" value={password} onChange={e => setPassword(e.target.value)} />
            <input type="password" placeholder="confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
            <button className="solid-button" onClick={signUpHandler}>signup</button>
        </div>
    )
    
}

function validatePassword(password, confirmPassword) {
    if(password != confirmPassword) {
        return [false, 'Passwords do not match.'];
    }
    if(password.length < 8) {
        return [false, 'Password must be 8 characters long.'];
    }
    return [true, ''];
}

export default Auth;
