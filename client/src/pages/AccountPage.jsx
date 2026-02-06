import React, { useEffect, useState } from 'react';
import { updateUserDetails, getCredentials } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastAlert from '../components/ToastAlert';

const AccountPage = () => {
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [password, setPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await getCredentials(token);
                setUsername(response.data.user.username);
                setEmail(response.data.user.email);
            } catch (err) {
                setError(err.message);
                if (err.status === 401) {
                    localStorage.removeItem('token');
                    window.location = '/login';
                }
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [token]);

    const validate = () => {
        const errors = {};
        if (!username || username.length < 3) errors.username = "Nazwa użytkownika musi mieć co najmniej 3 znaki";
        if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) errors.email = "Podaj poprawny adres email";
        if (password && password.length < 6) errors.password = "Hasło musi mieć co najmniej 6 znaków";
        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const errors = validate();
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        try {
            if (password) {
                await updateUserDetails(token, { username, email, password });
            } else {
                await updateUserDetails(token, { username, email });
            }
            setToast({ show: true, message: 'Dane zaktualizowane!', type: 'success' });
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
            setToast({ show: true, message: 'Błąd podczas aktualizacji!', type: 'danger' });
        }
    };

    if (loading) {
        return (
            <div className="container py-4 d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <div className="text-center">
                    <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
                        <span className="visually-hidden">Ładowanie...</span>
                    </div>
                    {localStorage.getItem('darkMode') === 'true' ? (
                        <div className="text-white">Ładowanie...</div>
                    ) : (
                        <div className="text-muted">Ładowanie...</div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div>
            <ToastAlert
                show={toast.show}
                message={toast.message}
                type={toast.type}
                onClose={() => setToast({ ...toast, show: false })}
            />
            <Navbar />
            <div className="container py-5 pb-5 fade-in">
                <div className="row justify-content-center">
                    <div className="col-12 col-md-8 col-lg-6">
                        <div className="card shadow-sm hover-shadow fade-in">
                            <div className="card-body">
                                <button
                                    className="btn btn-outline-secondary mb-3"
                                    onClick={() => window.location = '/'}
                                >
                                    &larr; Wróć
                                </button>
                                <h1 className="text-center mb-4">Aktualizuj konto</h1>
                                <form
                                    className="p-4"
                                    onSubmit={handleSubmit}
                                >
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
                                            placeholder="Pozostaw puste, aby zachować obecne hasło"
                                            onChange={e => setPassword(e.target.value)}
                                        />
                                        <label htmlFor="password" className="form-label">Hasło (Aby zachować hasło - zostaw puste)</label>
                                        {fieldErrors.password && <div className="invalid-feedback">{fieldErrors.password}</div>}
                                    </div>
                                    <button type="submit" className="btn btn-primary w-100">Aktualizuj</button>
                                    {error && <div>{error}</div>}
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AccountPage;