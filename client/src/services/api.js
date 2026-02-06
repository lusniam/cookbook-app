import axios from 'axios';

const BASE_URL = 'http://localhost:5000';
const API_URL = `${BASE_URL}/api`;

// User authentication
async function registerUser (userData) {
    const params = {
        email: userData.email,
        password: userData.password,
        username: userData.username
    }
    const response = await axios.post(`${API_URL}/auth/register`, params);
    return response;
};

async function loginUser (credentials) {
    const params = {
        email: credentials.email,
        password: credentials.password
    }
    const response = await axios.post(`${API_URL}/auth/login`, params);
    return response;
};

async function getCredentials (token) {
    const response = await axios.get(`${API_URL}/auth/me`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
}

async function updateUserDetails(token, userData) {
    const response = await axios.put(`${API_URL}/auth/me`, userData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

async function logoutUser (token) {
    const response = await axios.delete(`${API_URL}/auth/logout`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

// Recipe operations
async function getRecipes (token) {
    const response = await axios.get(`${API_URL}/recipes`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

async function getRecipeById (token, id) {
    const response = await axios.get(`${API_URL}/recipes/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

async function createRecipe (token, recipeData) {
    const response = await axios.post(`${API_URL}/recipes`, recipeData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

async function updateRecipe (token, id, recipeData) {
    const response = await axios.put(`${API_URL}/recipes/${id}`, recipeData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

async function  deleteRecipe (token, id) {
    const response = await axios.delete(`${API_URL}/recipes/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

async function uploadImage (token, imageData) {
    const response = await axios.post(`${API_URL}/recipes/upload`, imageData, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
        }
    });
    return response;
}

function getBaseUrl() {
    return BASE_URL;
}


export {
    registerUser,
    loginUser,
    getCredentials,
    updateUserDetails,
    logoutUser,
    getRecipes,
    getRecipeById,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    uploadImage,
    getBaseUrl
}