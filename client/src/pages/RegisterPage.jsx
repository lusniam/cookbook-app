import React, { useState } from 'react';
import { registerUser } from '../services/api';
import DarkModeToggle from '../components/DarkModeToggle';
import Footer from '../components/Footer';
import ToastAlert from '../components/ToastAlert';

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const validate = () => {
        const errors = {};
        if (!username || username.length < 3) errors.username = "Nazwa użytkownika musi mieć co najmniej 3 znaki";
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
            await registerUser({ username, email, password });
            localStorage.setItem('registered', 'true');
            setToast({ show: true, message: 'Rejestracja zakończona sukcesem!', type: 'success' });
            setTimeout(() => window.location = '/login', 1500);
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
            setToast({ show: true, message: 'Błąd rejestracji!', type: 'danger' });
        }
    };

    return (
        <div>
            <div className="container py-5 fade-in pb-5">
                <div className="d-flex justify-content-end mb-3">
                    <DarkModeToggle />
                </div>
                <div className="row justify-content-center">
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <h2 className="card-title text-center mb-4">Rejestracja</h2>
                                <form onSubmit={handleSubmit} noValidate>
                                    <div className="mb-3 form-floating">
                                        <input
                                            type="text"
                                            className={`form-control${fieldErrors.username ? ' is-invalid' : ''}`}
                                            id="username"
                                            placeholder="Nazwa użytkownika"
                                            value={username}
                                            onChange={e => setUsername(e.target.value)}
                                            required
                                        />
                                        <label htmlFor="username" className="form-label">Nazwa użytkownika</label>
                                        {fieldErrors.username && <div className="invalid-feedback">{fieldErrors.username}</div>}
                                    </div>
                                    <div className="mb-3 form-floating">
                                        <input
                                            type="email"
                                            className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
                                            id="email"
                                            placeholder="Email"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            required
                                        />
                                        <label htmlFor="email" className="form-label">Email</label>
                                        {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
                                    </div>
                                    <div className="mb-3 form-floating">
                                        <input
                                            type="password"
                                            className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
                                            id="password"
                                            placeholder="Hasło"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            required
                                        />
                                        <label htmlFor="password" className="form-label">Hasło</label>
                                        {fieldErrors.password && <div className="invalid-feedback">{fieldErrors.password}</div>}
                                    </div>
                                    <button type="submit" className="btn btn-primary w-100 mb-2">Zarejestruj się</button>
                                    {error && <div>{error}</div>}
                                    <div className="mt-3 text-center">
                                        <p>Masz już konto? <a href="/login">Zaloguj się</a></p>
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

export default RegisterPage;