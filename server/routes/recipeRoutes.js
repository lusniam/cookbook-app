const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const authMiddleware = require('../middleware/authMiddleware');
const validationMiddleware = require('../middleware/validationMiddleware');
const upload = require('../middleware/upload');

router.get('/', authMiddleware, recipeController.getAllRecipes);
router.get('/:id', authMiddleware, recipeController.getRecipeById);
router.post('/', authMiddleware, validationMiddleware.validateRecipe, recipeController.createRecipe);
router.put('/:id', authMiddleware, validationMiddleware.validateRecipe, recipeController.updateRecipe);
router.delete('/:id', authMiddleware, recipeController.deleteRecipe);

router.post('/upload', authMiddleware, upload.single('image'), recipeController.uploadImage);

module.exports = router;