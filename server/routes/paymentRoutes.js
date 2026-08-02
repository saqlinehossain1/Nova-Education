const express = require('express');
const router = express.Router();
const { checkoutCourse } = require('../controllers/paymentController');

router.post('/checkout', checkoutCourse);

module.exports = router;
