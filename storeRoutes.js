const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const storeController = require('../controllers/storeController');

router.get('/', auth, storeController.getMyStore);
router.post(
  '/',
  auth,
  upload.single('logo'),
  (req, res, next) => {
    if (req.file) req.body.logo_url = `/uploads/${req.file.filename}`;
    next();
  },
  storeController.createOrUpdateStore
);

module.exports = router;
