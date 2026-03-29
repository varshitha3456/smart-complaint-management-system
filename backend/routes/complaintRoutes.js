const express = require('express');
const router = express.Router();
const {
  submitComplaint,
  getComplaints,
  updateComplaintStatus,
  getStats,
  submitFeedback
} = require('../controllers/complaintController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.post('/', protect, submitComplaint);
router.get('/', protect, getComplaints);
router.get('/stats', protect, getStats);
router.put('/:id', protect, adminOnly, updateComplaintStatus);
router.post('/:id/feedback', protect, submitFeedback);

module.exports = router;