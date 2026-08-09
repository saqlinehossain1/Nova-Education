const TeacherPayout = require('../models/TeacherPayout');
const { createNotification } = require('../utils/createNotification');

// @desc    Get teacher's own payouts (Teacher View Only)
// @route   GET /api/payouts/my-payouts
// @access  Private/Teacher
const getMyPayouts = async (req, res) => {
  try {
    const payouts = await TeacherPayout.find({ teacher: req.user._id })
      .populate('batch', 'name schedule')
      .sort({ createdAt: -1 });

    res.json(payouts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all payouts (Admin only)
// @route   GET /api/payouts/admin
// @access  Private/Admin
const getAllPayouts = async (req, res) => {
  try {
    const payouts = await TeacherPayout.find({})
      .populate('teacher', 'name email phoneNumber')
      .populate('batch', 'name')
      .sort({ createdAt: -1 });

    res.json(payouts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create / Update payout status (Admin only)
// @route   POST /api/payouts
// @access  Private/Admin
const createOrUpdatePayout = async (req, res) => {
  try {
    const { teacher, batch, totalClasses, amount, status, adminNotes } = req.body;

    const payout = await TeacherPayout.create({
      teacher,
      batch,
      totalClasses: totalClasses || 12,
      amount,
      status: status || 'Pending Verification',
      adminNotes,
      paidAt: status === 'Paid' ? new Date() : undefined
    });

    const populated = await TeacherPayout.findById(payout._id)
      .populate('teacher', 'name email')
      .populate('batch', 'name');

    if (teacher) {
      await createNotification({
        recipients: teacher,
        title: 'Payout Update 💸',
        message: `Payout record of ৳${amount} for ${populated.batch ? populated.batch.name : 'Batch'} is currently: ${status}.`,
        type: 'general',
        linkTab: 'payments',
        relatedId: payout._id
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark payout as Paid (Admin only)
// @route   PUT /api/payouts/:id/pay
// @access  Private/Admin
const markPayoutPaid = async (req, res) => {
  try {
    const payout = await TeacherPayout.findById(req.params.id);
    if (!payout) {
      return res.status(404).json({ message: 'Payout record not found' });
    }

    payout.status = 'Paid';
    payout.paidAt = new Date();
    await payout.save();

    if (payout.teacher) {
      await createNotification({
        recipients: payout.teacher,
        title: 'Class Payout Released 💸',
        message: `Your class payout of ৳${payout.amount} has been marked as Paid!`,
        type: 'general',
        linkTab: 'payments',
        relatedId: payout._id
      });
    }

    res.json(payout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMyPayouts,
  getAllPayouts,
  createOrUpdatePayout,
  markPayoutPaid
};
