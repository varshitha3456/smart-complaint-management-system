const Complaint = require('../models/Complaint');
const { sendCompletionEmail } = require('../utils/sendEmail');
const axios = require('axios');

const detectPriority = (text) => {
  const lower = text.toLowerCase();
  const highKeywords = ['urgent', 'emergency', 'immediately', 'critical', 'not working since days', 'very serious', 'asap', 'danger', 'broken since', 'weeks'];
  const lowKeywords = ['minor', 'small', 'whenever possible', 'not urgent', 'suggestion', 'feedback'];
  if (highKeywords.some(k => lower.includes(k))) return 'high';
  if (lowKeywords.some(k => lower.includes(k))) return 'low';
  return 'medium';
};

const submitComplaint = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Complaint text is required' });

    let department = 'Administration';
    try {
      const mlResponse = await axios.post('http://localhost:8000/predict', { text });
      department = mlResponse.data.department;
    } catch (mlErr) {
      console.error('ML model error:', mlErr.message);
    }

    const priority = detectPriority(text);

    const complaint = await Complaint.create({
      user: req.user._id,
      text,
      department,
      priority,
      status: 'pending',
      statusHistory: [{ status: 'pending', remark: 'Complaint submitted', changedAt: new Date() }]
    });

    res.status(201).json(complaint);
  } catch (err) {
    console.error('Submit complaint error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

const getComplaints = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'admin' && req.user.department) {
      filter.department = req.user.department;
    }

    if (req.user.role === 'user') {
      filter.user = req.user._id;
    }

    const complaints = await Complaint.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    console.error('Get complaints error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

const updateComplaintStatus = async (req, res) => {
  try {
    const { status, adminRemark } = req.body;

    const complaint = await Complaint.findById(req.params.id).populate('user', 'name email');
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (req.user.role === 'admin' && req.user.department && complaint.department !== req.user.department) {
      return res.status(403).json({ message: 'Access denied: Not your department' });
    }

    const previousStatus = complaint.status;
    complaint.status = status || complaint.status;
    complaint.adminRemark = adminRemark || complaint.adminRemark;

    complaint.statusHistory.push({
      status: complaint.status,
      remark: adminRemark || '',
      changedAt: new Date()
    });

    await complaint.save();

    if (status === 'completed' && previousStatus !== 'completed') {
      try {
        await sendCompletionEmail({
          toEmail: complaint.user.email,
          toName: complaint.user.name,
          complaintText: complaint.text,
          department: complaint.department,
          adminRemark: complaint.adminRemark
        });
        console.log(`Email sent to ${complaint.user.email}`);
      } catch (emailErr) {
        console.error('Email send error:', emailErr.message);
      }
    }

    res.json(complaint);
  } catch (err) {
    console.error('Update complaint error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

const getStats = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'admin' && req.user.department) {
      filter.department = req.user.department;
    }

    const total = await Complaint.countDocuments(filter);
    const pending = await Complaint.countDocuments({ ...filter, status: 'pending' });
    const working = await Complaint.countDocuments({ ...filter, status: 'working' });
    const completed = await Complaint.countDocuments({ ...filter, status: 'completed' });

    const byDepartment = await Complaint.aggregate([
      { $match: filter },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const byPriority = await Complaint.aggregate([
      { $match: filter },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const avgRating = await Complaint.aggregate([
      { $match: { ...filter, 'feedback.rating': { $exists: true } } },
      { $group: { _id: null, avg: { $avg: '$feedback.rating' } } }
    ]);

    res.json({
      total,
      pending,
      working,
      completed,
      byDepartment,
      byPriority,
      avgRating: avgRating[0]?.avg?.toFixed(1) || null
    });
  } catch (err) {
    console.error('Get stats error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

const submitFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only rate your own complaints' });
    }

    if (complaint.status !== 'completed') {
      return res.status(400).json({ message: 'You can only rate completed complaints' });
    }

    if (complaint.feedback && complaint.feedback.rating) {
      return res.status(400).json({ message: 'You have already submitted feedback' });
    }

    complaint.feedback = { rating, comment, submittedAt: new Date() };
    await complaint.save();

    res.json({ message: 'Feedback submitted successfully', complaint });
  } catch (err) {
    console.error('Submit feedback error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  submitComplaint,
  getComplaints,
  updateComplaintStatus,
  getStats,
  submitFeedback
};