const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validate } = require('../middleware/validate');
const { authRegisterSchema, authLoginSchema } = require('../validation/schemas');

router.post('/register', validate(authRegisterSchema), authController.register);
router.post('/login', validate(authLoginSchema), authController.login);

module.exports = router;
