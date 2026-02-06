import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getRecipeById, getBaseUrl } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastAlert from '../components/ToastAlert';
import SecureImage from '../components/SecureImage';

const RecipeViewPage = () => {
    const { id } = useParams();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [error, setError] = useState('');
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const response = await getRecipeById(token, id);
                setRecipe(response.data.recipe);
                setUser(response.data.createdByUsername);
            } catch (err) {
                setError('Nie udało się załadować przepisu.');
                setToast({ show: true, message: 'Nie udało się załadować przepisu.', type: 'danger' });
                if (err.response?.status === 401) {
                    localStorage.removeItem('token');
                    window.location = '/login';
                }
            } finally {
                setLoading(false);
            }
        };
        fetchRecipe();
    }, [id, token]);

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

    if (error) {
        return (
            <div>
                <ToastAlert
                    show={toast.show}
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, show: false })}
                />
                <div className="container py-4">
                    <button
                        className="btn btn-outline-secondary mb-3"
                        onClick={() => window.location = '/'}
                    >
                        &larr; Wróć
                    </button>
                    <div className="alert alert-danger">{error}</div>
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
            <div className="container py-4 pb-5 fade-in">
                <div className="card shadow-sm hover-shadow fade-in mx-auto" style={{ maxWidth: 600 }}>
                    <div className="card-body">
                        <button
                            className="btn btn-outline-secondary mb-3"
                            onClick={() => window.location = '/'}
                        >
                            &larr; Wróć
                        </button>
                        <h2 className="card-title mb-4">{recipe.title}</h2>
                        <h5 className="card-subtitle mb-3">Autor: {user}</h5>
                        {recipe.imageUrl && (
                            <SecureImage src={getBaseUrl()+recipe.imageUrl} alt={recipe.title} className="img-fluid mb-3" style={{ maxHeight: 300, objectFit: 'cover' }} />
                        )}
                        <h5>Składniki:</h5>
                        <ul>
                            {recipe.ingredients && recipe.ingredients.map((ing, idx) => (
                                <li key={idx}>{ing}</li>
                            ))}
                        </ul>
                        <h5 className="mt-4">Instrukcje:</h5>
                        <p>{recipe.instructions}</p>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default RecipeViewPage;