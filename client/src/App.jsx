import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import MainPage from './pages/MainPage';
import RecipeFormPage from './pages/RecipeFormPage';
import RecipeViewPage from './pages/RecipeViewPage';
import AccountPage from './pages/AccountPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import './css/darkmode.css';
import './css/hover.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function App() {
    const token = localStorage.getItem('token');
    return (
        <Routes>
            {token && <Route path="/" exact element={<MainPage />} />}
            {token && <Route path="/add-recipe" exact element={<RecipeFormPage />} />}
            {token && <Route path="/edit-recipe/:id" exact element={<RecipeFormPage />} />}
            {token && <Route path="/recipe/:id" exact element={<RecipeViewPage />} />}
            {token && <Route path="/account" exact element={<AccountPage />} />}
            {token && <Route path="/register" exact element={<Navigate replace to="/" />} />}
            {token && <Route path="/login" exact element={<Navigate replace to="/" />} />}
            <Route path="/registered" exact element={< LoginPage />} />
            <Route path="/register" exact element={<RegisterPage />} />
            <Route path="/login" exact element={<LoginPage />} />
            <Route path="*" element={<Navigate replace to={token ? "/" : "/login"} />} />
        </Routes>
    );
}

export default App;