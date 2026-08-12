const TeacherPayout = require('../models/TeacherPayout');
const { createNotification } = require('../utils/createNotification');

// @desc    Get teacher's own payouts (Teacher View Only)
// @route   GET /api/payouts/my-payouts
// @access  Private/Teacher
const getMyPayouts = async (req, res) => {
  try {
    const payouts = await TeacherPayout.find({ teacher: req.user._id })
      .populate({
        path: 'batch',
        select: 'name course',
        populate: { path: 'course', select: 'title' }
      })
      .populate('course', 'title segment')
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
      .populate('teacher', 'name email phoneNumber profileImage paymentType paymentAmount')
      .populate({
        path: 'batch',
        select: 'name course',
        populate: { path: 'course', select: 'title' }
      })
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    res.json(payouts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create / Issue teacher payout (Admin only)
// @route   POST /api/payouts
// @access  Private/Admin
const createOrUpdatePayout = async (req, res) => {
  try {
    const {
      teacher,
      batch,
      course,
      payoutType,
      lectureNumber,
      lectureTopic,
      lectureDate,
      monthYear,
      amount,
      adminNotes
    } = req.body;

    if (!teacher || !amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Teacher and a valid payment amount are required.' });
    }

    const transactionId = 'PAYOUT-' + Date.now();

    const payout = await TeacherPayout.create({
      teacher,
      batch: batch || undefined,
      course: course || undefined,
      payoutType: payoutType || 'Per Class',
      lectureNumber: lectureNumber ? Number(lectureNumber) : undefined,
      lectureTopic: lectureTopic || undefined,
      lectureDate: lectureDate ? new Date(lectureDate) : undefined,
      monthYear: monthYear || undefined,
      amount: Number(amount),
      status: 'Paid',
      transactionId,
      paidAt: new Date(),
      adminNotes: adminNotes || 'Teacher payout issued by Nova Administration.'
    });

    const populated = await TeacherPayout.findById(payout._id)
      .populate('teacher', 'name email phoneNumber')
      .populate({
        path: 'batch',
        select: 'name course',
        populate: { path: 'course', select: 'title' }
      })
      .populate('course', 'title');

    // Send real-time notification to teacher account
    if (teacher) {
      const batchTitle = populated.batch ? populated.batch.name : 'General Assignment';
      const detailMsg = payoutType === 'Monthly' 
        ? `A monthly payout of ৳${amount.toLocaleString()} for ${monthYear || 'the month'} has been issued to your account.`
        : `A class payout of ৳${amount.toLocaleString()} for ${batchTitle} (${lectureTopic || `Lecture #${lectureNumber || 1}`}) has been issued to your account.`;

      await createNotification({
        recipients: teacher,
        title: 'Payment Issued 💸',
        message: detailMsg,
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
        title: 'Payment Released 💸',
        message: `Your teacher payout of ৳${payout.amount.toLocaleString()} has been marked as Paid!`,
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
