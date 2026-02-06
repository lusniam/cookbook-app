import React, { useState } from 'react';
import { loginUser } from '../services/api';
import DarkModeToggle from '../components/DarkModeToggle';
import Footer from '../components/Footer';
import ToastAlert from '../components/ToastAlert';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const token = localStorage.getItem('token');
    if (token && token !== 'undefined') {
        window.location = '/';
    }

    const validate = () => {
        const errors = {};
        if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) errors.email = "Podaj poprawny adres email";
        if (!password || password.length < 6) errors.password = "Hasło musi mieć co najmniej 6 znaków";
        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const errors = validate();
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        try {
            const response = await loginUser({ email, password });
            localStorage.setItem('token', response.data.token);
            setToast({ show: true, message: 'Zalogowano pomyślnie!', type: 'success' });
            setTimeout(() => window.location = '/', 1500);
        } catch (err) {
            let errorMessages;
            if (err.response?.data?.errors) {
                errorMessages = err.response.data.errors.map(error =>
                    <div className="alert alert-danger py-1 mb-1" key={error.msg}>{error.msg}</div>
                );
            } else if (err.response?.data?.message) {
                errorMessages = <div className="alert alert-danger py-1 mb-1">{err.response.data.message}</div>;
            } else {
                errorMessages = <div className="alert alert-danger py-1 mb-1">Wystąpił nieznany błąd</div>;
            }
            setError(errorMessages);
        }
    };

    const registeredState = localStorage.getItem('registered');
    if (registeredState && registeredState !== 'undefined') {
        setToast({ show: true, message: 'Rejestracja zakończona sukcesem, teraz możesz się zalogować!', type: 'success' });
        localStorage.removeItem('registered');
    }

    return (
        <div>
            <div className="container py-5 fade-in pb-5">
                <div className="d-flex justify-content-end mb-3">
                    <DarkModeToggle />
                </div>
                <div className="row justify-content-center">
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card shadow-sm hover-shadow fade-in">
                            <div className="card-body">
                                <h2 className="card-title text-center mb-4">Logowanie</h2>
                                <form onSubmit={handleSubmit} noValidate>
                                    <div className="form-floating mb-3">
                                        <input
                                            type="email"
                                            className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
                                            id="email"
                                            value={email}
                                            placeholder="Email"
                                            onChange={e => setEmail(e.target.value)}
                                            required
                                        />
                                        <label htmlFor="email" className="form-label">Email</label>
                                        {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
                                    </div>
                                    <div className="form-floating mb-3">
                                        <input
                                            type="password"
                                            className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
                                            id="password"
                                            value={password}
                                            placeholder="Hasło"
                                            onChange={e => setPassword(e.target.value)}
                                            required
                                        />
                                        <label htmlFor="password" className="form-label">Hasło</label>
                                        {fieldErrors.password && <div className="invalid-feedback">{fieldErrors.password}</div>}
                                    </div>
                                    {error && <div>{error}</div>}
                                    <button type="submit" className="btn btn-primary w-100">Zaloguj się</button>
                                    <div className="mt-3 text-center">
                                        <p>Nie masz konta? <a href="/register">Zarejestruj się</a></p>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <ToastAlert
                show={toast.show}
                message={toast.message}
                type={toast.type}
                onClose={() => setToast({ ...toast, show: false })}
            />
            <Footer />
        </div>
    );
};

export default LoginPage;