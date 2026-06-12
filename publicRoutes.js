const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

router.get('/store/:slug', publicController.getStoreBySlug);

module.exports = router;
