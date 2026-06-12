const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const productController = require('../controllers/productController');

router.get('/', auth, productController.list);
router.post('/', auth, upload.single('photo'), productController.create);
router.put('/:id', auth, upload.single('photo'), productController.update);
router.delete('/:id', auth, productController.remove);

module.exports = router;
