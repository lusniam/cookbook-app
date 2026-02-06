const Recipe = require('../models/Recipe');
const mongoose = require('mongoose');
const User = require('../models/User');
const fs = require('fs');

async function cleanUpImages (tempImage = null) {
    
    const imagesInUse = await Recipe.find({ imageUrl: { $exists: true, $ne: null } }).distinct('imageUrl');
    if (tempImage) {
        imagesInUse.push(tempImage);
    }
    const imageList = fs.readdirSync('./uploads');
    imageList.forEach(image => {
        const dirImageUrl = `/uploads/${image}`;
        if (!imagesInUse.includes(dirImageUrl)) {
            fs.unlink(`.${dirImageUrl}`,()=>{});
        }
    });
}

async function createRecipe (req, res) {
    try {
        const { title, ingredients, instructions, createdBy, imageUrl } = req.body;
        const createdAt = new Date();
        const recipe = new Recipe({ title, ingredients, instructions, createdBy, createdAt, imageUrl });
        await recipe.save();
        res.status(201).json(recipe);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

async function getAllRecipes (req, res) {
    try {
        const recipes = await Recipe.find();
        res.status(200).json(recipes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

async function getRecipeById (req, res) {
    try {
        await cleanUpImages();
        var recipeId;
        try {
            recipeId = new mongoose.Types.ObjectId(req.params.id);
        }
        catch (error) {
            return res.status(400).json({ message: 'Nieprawidłowe ID przepisu' });
        }
        const recipe = await Recipe.findById(recipeId);
        if (!recipe) {
            return res.status(404).json({ message: 'Przepis nie został znaleziony' });
        }
        const username = await User.findById(recipe.createdBy).select('username');
        if (!username) 
            res.status(200).json({ recipe });
        else
            res.status(200).json({ recipe, createdByUsername: username.username });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

async function updateRecipe (req, res) {
    try {
        var recipeId;
        try {
            recipeId = new mongoose.Types.ObjectId(req.params.id);
        }
        catch (error) {
            return res.status(400).json({ message: 'Nieprawidłowe ID przepisu' });
        }
        const recipe = await Recipe.findByIdAndUpdate(recipeId, req.body, { new: true });
        if (!recipe) {
            return res.status(404).json({ message: 'Przepis nie został znaleziony' });
        }
        res.status(200).json(recipe);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

async function deleteRecipe (req, res) {
    try {
        var recipeId;
        try {
            recipeId = new mongoose.Types.ObjectId(req.params.id);
        }
        catch (error) {
            return res.status(400).json({ message: 'Nieprawidłowe ID przepisu' });
        }
        const recipe = await Recipe.findByIdAndDelete(recipeId);
        if (!recipe) {
            return res.status(404).json({ message: 'Przepis nie został znaleziony' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

async function uploadImage (req, res) {
    if (!req.file) {
        return res.status(400).json({ message: 'Nie przesłano pliku' });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    await cleanUpImages(imageUrl);
    res.status(200).json({ imageUrl });
}

module.exports = {
    createRecipe,
    getAllRecipes,
    getRecipeById,
    updateRecipe,
    deleteRecipe,
    uploadImage
};