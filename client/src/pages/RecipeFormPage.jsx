import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getRecipeById, updateRecipe, createRecipe, uploadImage, getCredentials, getBaseUrl } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastAlert from '../components/ToastAlert';
import SecureImage from '../components/SecureImage';

const RecipeFormPage = () => {
    const { id } = useParams();
    const [title, setTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [ingredients, setIngredients] = useState(['']);
    const [instructions, setInstructions] = useState('');
    const [createdBy, setCreatedBy] = useState('');
    const [createdByUsername, setCreatedByUsername] = useState('');
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [currentUser, setCurrentUser] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [imageUrl, setImageUrl] = useState('');
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const userResponse = await getCredentials(token);
                setCurrentUser(userResponse.data.user.id);
            } catch (err) {
                setError('Nie udało się załadować danych użytkownika');
                if (err.status === 401) {
                    localStorage.removeItem('token');
                    window.location = '/login';
                }
            } finally {
                if (!id) {
                    setLoading(false);
                }
            }
        };
        fetchUser();
        if (id) {
            const fetchRecipe = async () => {
                try {
                    const response = await getRecipeById(token, id);
                    const { title, ingredients, instructions, createdBy, imageUrl } = response.data.recipe;
                    const createdByUsername = response.data.createdByUsername;
                    setTitle(title);
                    setIngredients(Array.isArray(ingredients) ? ingredients : (ingredients ? [ingredients] : ['']));
                    setInstructions(instructions);
                    setCreatedBy(createdBy);
                    setCreatedByUsername(createdByUsername);
                    setImageUrl(imageUrl);
                    try {
                        const userResponse = await getCredentials(token);
                        if (createdBy !== userResponse.data.user.id) {
                            setError('Nie masz uprawnień do edycji tego przepisu');
                        }
                    } catch (err) {
                        setError('Nie udało się załadować danych użytkownika');
                        if (err.status === 401) {
                            localStorage.removeItem('token');
                            window.location = '/login';
                        }
                    }
                } catch (err) {
                    setToast({ show: true, message: 'Nie udało się załadować przepisu', type: 'danger' });
                    setError(err.response?.data?.message || 'Wystąpił błąd podczas ładowania przepisu');
                } finally {
                    setLoading(false);
                }
            };
            fetchRecipe();
        }
    }, [id, token, currentUser, createdBy]);

    const validate = () => {
        const errors = {};
        if (!title || title.length < 3) errors.title = "Tytuł musi mieć co najmniej 3 znaki";
        if (!ingredients || ingredients.filter(i => i.trim()).length < 1) errors.ingredients = "Podaj przynajmniej jeden składnik";
        if (!instructions || instructions.length < 10) errors.instructions = "Instrukcje muszą mieć co najmniej 10 znaków";
        return errors;
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setToast({ show: true, message: 'Proszę wybrać plik graficzny', type: 'danger' });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setToast({ show: true, message: 'Plik jest za duży. Maksymalny rozmiar to 5MB', type: 'danger' });
            return;
        }
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            setToast({ show: true, message: 'Dozwolone formaty to JPEG, PNG i GIF', type: 'danger' });
            return;
        }

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await uploadImage(token, formData);
            setImageUrl(response.data.imageUrl);
            setToast({ show: true, message: 'Zdjęcie przesłane!', type: 'success' });
        } catch {
            setToast({ show: true, message: 'Błąd podczas przesyłania zdjęcia', type: 'danger' });
        }
    };

    const handleIngredientChange = (idx, value) => {
        const newIngredients = [...ingredients];
        newIngredients[idx] = value;
        setIngredients(newIngredients);
    };

    const handleAddIngredient = () => {
        setIngredients([...ingredients, '']);
    };

    const handleRemoveIngredient = (idx) => {
        if (ingredients.length === 1) return;
        setIngredients(ingredients.filter((_, i) => i !== idx));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const errors = validate();
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        const recipeData = {
            title,
            ingredients: ingredients.filter(i => i.trim()),
            instructions,
            createdBy: createdBy || currentUser,
            imageUrl: imageUrl,
        };

        try {
            if (id) {
                if (createdBy !== currentUser) {
                    setError('Nie masz uprawnień do edycji tego przepisu');
                    setToast({ show: true, message: 'Brak uprawnień do edycji!', type: 'danger' });
                    return;
                }
                await updateRecipe(token, id, recipeData);
                setToast({ show: true, message: 'Przepis zaktualizowany!', type: 'success' });
            } else {
                await createRecipe(token, recipeData);
                setToast({ show: true, message: 'Przepis dodany!', type: 'success' });
            }
            setTimeout(() => window.location = '/', 1500);
        } catch (err) {
            let errorMessages;
            if (err.response?.data?.errors) {
                errorMessages = err.response.data.errors.map(error =>
                    <div className="alert alert-danger py-1 mb-1" key={error.msg}>{error.msg}</div>
                );
            } else if (err.response?.data?.message) {
                errorMessages = <div className="alert alert-danger py-1 mb-1">{err.response.data.message}</div>;
            }else {
                errorMessages = <div className="alert alert-danger py-1 mb-1">Wystąpił błąd</div>;
            }
            setError(errorMessages);
            setToast({ show: true, message: 'Błąd podczas zapisu!', type: 'danger' });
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
            <div className="container py-5 fade-in pb-5">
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
                                <h1 className="text-center mb-4">{id ? 'Edytuj przepis' : 'Dodaj przepis'}</h1>
                                {error && <div className="alert alert-danger">{error}</div>}
                                {id && <p>Utworzony przez: {createdByUsername}</p>}
                                <form
                                    className="card p-4 shadow-sm mx-auto"
                                    style={{ maxWidth: 500 }}
                                    onSubmit={handleSubmit}
                                >
                                    <div className="mb-3 form-floating">
                                        <input
                                            type="text"
                                            className={`form-control${fieldErrors.title ? ' is-invalid' : ''}`}
                                            id="title"
                                            placeholder="Tytuł przepisu"
                                            value={title}
                                            onChange={e => {
                                                if (!id || (id && createdBy === currentUser)) {
                                                    setTitle(e.target.value)
                                                }
                                            }}
                                            required
                                        />
                                        <label htmlFor="title" className="form-label">Tytuł</label>
                                        {fieldErrors.title && <div className="invalid-feedback">{fieldErrors.title}</div>}
                                    </div>
                                    <div className="mb-3">
                                        {ingredients.map((ingredient, idx) => (
                                            <div className="input-group mb-2" key={idx}>
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        id={`ingredient-${idx}`}
                                                        className={`form-control${fieldErrors.ingredients && !ingredient.trim() ? ' is-invalid' : ''}`}
                                                        placeholder={`Składnik ${idx + 1}`}
                                                        value={ingredient}
                                                        onChange={e => (!id || (id && createdBy === currentUser)) && handleIngredientChange(idx, e.target.value)}
                                                        required
                                                    />
                                                <label className="form-label" htmlFor={`ingredient-${idx}`}>Składnik {idx + 1} </label>
                                                </div>
                                                {idx === ingredients.length - 1 && (!id || (id && createdBy === currentUser)) && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-success"
                                                        onClick={handleAddIngredient}
                                                        tabIndex={-1}
                                                    >
                                                        <span aria-hidden="true">+</span>
                                                    </button>
                                                )}
                                                {(!id || (id && createdBy === currentUser)) && (
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger"
                                                    onClick={() => handleRemoveIngredient(idx)}
                                                    disabled={ingredients.length === 1}
                                                    tabIndex={-1}
                                                >
                                                    <span aria-hidden="true">&times;</span>
                                                </button>
                                                )}
                                            </div>
                                        ))}
                                        {fieldErrors.ingredients && <div className="invalid-feedback d-block">{fieldErrors.ingredients}</div>}
                                    </div>
                                    <div className="mb-3 form-floating">
                                        <textarea
                                            className={`form-control${fieldErrors.instructions ? ' is-invalid' : ''}`}
                                            id="instructions"
                                            placeholder="Opisz instrukcje przygotowania"
                                            value={instructions}
                                            onChange={e => {
                                                if (!id || (id && createdBy === currentUser)) {
                                                    setInstructions(e.target.value)
                                                }
                                            }}
                                            required
                                            rows={8}
                                            style={{ resize: 'none', minHeight: '200px' }}
                                        />
                                        <label htmlFor="instructions" className="form-label">Instrukcje</label>
                                        {fieldErrors.instructions && <div className="invalid-feedback">{fieldErrors.instructions}</div>}
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Zdjęcie przepisu</label>
                                        {(!id || createdBy === currentUser) && (
                                            <input
                                                type="file"
                                                className="form-control"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                        />)}
                                        {imageUrl && (
                                            <SecureImage src={getBaseUrl()+imageUrl} alt="Podgląd" className="img-fluid mt-2" style={{ maxHeight: 150 }} />
                                        )}
                                        {imageUrl && (!id || (id && createdBy === currentUser)) && (
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger mt-2"
                                            onClick={() => setImageUrl('')}
                                        >
                                            Usuń zdjęcie
                                        </button>
                                        )}
                                    </div>
                                    {(!id || createdBy === currentUser) && (
                                        <button
                                            type="submit"
                                            className="btn btn-primary w-100"
                                        >
                                            {id ? 'Zaktualizuj przepis' : 'Dodaj przepis'}
                                        </button>
                                    )}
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

export default RecipeFormPage;