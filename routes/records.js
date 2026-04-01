const express = require('express');
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
  getStats
} = require('../controllers/recordController');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(protect);

// Validation rules
const createRecordValidation = [
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense'),
  body('category')
    .isIn([
      'Salary', 'Freelance', 'Investment', 'Business', 'Other Income',
      'Food', 'Transport', 'Housing', 'Utilities', 'Healthcare',
      'Entertainment', 'Shopping', 'Education', 'Other Expense'
    ])
    .withMessage('Invalid category'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Date must be a valid date'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description cannot exceed 200 characters')
];

const updateRecordValidation = [
  body('amount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('type')
    .optional()
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense'),
  body('category')
    .optional()
    .isIn([
      'Salary', 'Freelance', 'Investment', 'Business', 'Other Income',
      'Food', 'Transport', 'Housing', 'Utilities', 'Healthcare',
      'Entertainment', 'Shopping', 'Education', 'Other Expense'
    ])
    .withMessage('Invalid category'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Date must be a valid date'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description cannot exceed 200 characters')
];

// Routes
router.get('/stats', getStats);
router.get('/', getRecords);
router.post('/', createRecordValidation, createRecord);
router.get('/:id', getRecordById);
router.put('/:id', updateRecordValidation, updateRecord);
router.delete('/:id', deleteRecord);

module.exports = router;
