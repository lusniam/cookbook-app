import React, { useEffect, useState } from 'react';
import { getRecipes, deleteRecipe, getCredentials, getBaseUrl } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastAlert from '../components/ToastAlert';
import SecureImage from '../components/SecureImage';

const MainPage = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const userResponse = await getCredentials(token);
                setUser(userResponse.data.user.id);
            } catch (err) {
                setError('Nie udało się załadować danych użytkownika');
                if (err.status === 401) {
                    localStorage.removeItem('token');
                    window.location = '/login';
                }
            }
        };
        const fetchRecipes = async () => {
            try {
                const response = await getRecipes(token);
                setRecipes(response.data);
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
        fetchRecipes();
    }, [token]);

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
    
    if (error)
        return (
            <div>
                <ToastAlert
                    show={true}
                    message={error}
                    type="danger"
                    onClose={() => {}}
                />
                <div className="container py-4">
                    <div className="alert alert-danger">
                        Błąd: {error}
                    </div>
                </div>
            </div>
        );

    return (
        <div>
            <ToastAlert
                show={toast.show}
                message={toast.message}
                type={toast.type}
                onClose={() => setToast({ ...toast, show: false })}
            />
            <Navbar />
            <div className="container py-4 pb-5 fade-in">
                <h1 className="mb-4">Wszystkie przepisy</h1>
                {recipes.length === 0 && (
                    <div className="alert alert-warning">
                        Nie masz jeszcze żadnych przepisów. <a href="/add-recipe" className="alert-link">Dodaj przepis</a>.
                    </div>
                )}
                <div className="row g-4">
                    {recipes.map((recipe) => (
                        <div className="col-12 col-md-4 col-lg-3" key={recipe._id}>
                            <div className="card shadow-sm hover-shadow fade-in h-100">
                                <div className="card-body d-flex flex-column">
                                    <h5 className="card-title">{recipe.title}</h5>
                                    {recipe.imageUrl && (
                                        <SecureImage src={getBaseUrl()+recipe.imageUrl} alt={recipe.title} className="img-fluid mb-3" style={{ maxHeight: 100, objectFit: 'cover' }} />
                                    )}
                                    <div className="mt-auto d-flex">
                                        <button
                                            className="btn btn-outline-info btn-sm me-2"
                                            onClick={() => window.location = `/recipe/${recipe._id}`}
                                        >
                                            Zobacz
                                        </button>
                                        {recipe.createdBy === user && (<button
                                            className="btn btn-outline-primary btn-sm me-2"
                                            onClick={() => window.location = `/edit-recipe/${recipe._id}`}
                                        >
                                            Edytuj
                                        </button>)}
                                        {recipe.createdBy === user && (<button
                                            className="btn btn-outline-danger btn-sm me-2"
                                            onClick={() => {
                                                if (recipe.createdBy !== user) {
                                                    setToast({ show: true, message: 'Nie masz uprawnień do usunięcia tego przepisu', type: 'danger' });
                                                    return;
                                                }
                                                if (window.confirm('Czy na pewno chcesz usunąć ten przepis?')) {
                                                    deleteRecipe(token, recipe._id);
                                                    setRecipes((prevRecipes) => prevRecipes.filter((r) => r._id !== recipe._id));
                                                    setToast({ show: true, message: 'Przepis został pomyślnie usunięty!', type: 'success' });
                                                }
                                            }}
                                        >
                                            Usuń
                                        </button>)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default MainPage;