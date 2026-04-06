/**
 * Payments Route — Payment processing & daily report
 */
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const paymentSchema = new mongoose.Schema({
  recordId:    { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingRecord', required: true },
  amountPaid:  { type: Number, required: true, min: 0 },
  paymentDate: { type: Date,   default: Date.now },
  ratePerHour: { type: Number, default: 500 }
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);

/**
 * @swagger
 * /api/payments/report/daily:
 *   get:
 *     summary: Get daily revenue report for a specific date
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Date in YYYY-MM-DD format (defaults to today)
 *         example: "2025-01-15"
 *     responses:
 *       200:
 *         description: Daily report with totals
 *         content:
 *           application/json:
 *             example:
 *               totalRevenue: 4500
 *               totalCars: 3
 *               avgFee: 1500
 *               payments:
 *                 - amountPaid: 1500
 *                   paymentDate: "2025-01-15T10:30:00.000Z"
 */
router.get('/report/daily', async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const start = new Date(targetDate.setHours(0, 0, 0, 0));
    const end   = new Date(targetDate.setHours(23, 59, 59, 999));
    const payments = await Payment.find({ paymentDate: { $gte: start, $lte: end } })
      .populate({ path: 'recordId', populate: [{ path: 'carId' }, { path: 'slotId' }] })
      .sort({ paymentDate: -1 });
    const totalRevenue = payments.reduce((sum, p) => sum + p.amountPaid, 0);
    const totalCars    = payments.length;
    const avgFee       = totalCars > 0 ? Math.round(totalRevenue / totalCars) : 0;
    res.json({ payments, totalRevenue, totalCars, avgFee });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/payments:
 *   get:
 *     summary: List all payments
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: Array of all payments with nested record, car, and slot data
 *         content:
 *           application/json:
 *             example:
 *               - _id: 64a1b2c3d4e5f6789abcdef4
 *                 amountPaid: 1500
 *                 paymentDate: "2025-01-15T10:30:00.000Z"
 *                 ratePerHour: 500
 */
router.get('/', async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({ path: 'recordId', populate: [{ path: 'carId' }, { path: 'slotId' }] })
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/payments:
 *   post:
 *     summary: Record a payment for a completed parking session
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentInput'
 *           example:
 *             recordId: 64a1b2c3d4e5f6789abcdef3
 *             amountPaid: 1500
 *     responses:
 *       201:
 *         description: Payment recorded successfully
 *         content:
 *           application/json:
 *             example:
 *               message: Payment recorded successfully
 *               payment:
 *                 _id: 64a1b2c3d4e5f6789abcdef4
 *                 amountPaid: 1500
 *                 ratePerHour: 500
 *       400:
 *         description: Missing fields
 *       404:
 *         description: Parking record not found
 */
router.post('/', async (req, res) => {
  try {
    const { recordId, amountPaid, ratePerHour } = req.body;
    if (!recordId || amountPaid === undefined)
      return res.status(400).json({ message: 'Record ID and amount are required' });
    const ParkingRecord = mongoose.model('ParkingRecord');
    const record = await ParkingRecord.findById(recordId);
    if (!record) return res.status(404).json({ message: 'Parking record not found' });
    const payment = await Payment.create({ recordId, amountPaid, ratePerHour: ratePerHour || 500 });
    const populated = await payment.populate({ path: 'recordId', populate: [{ path: 'carId' }, { path: 'slotId' }] });
    res.status(201).json({ message: 'Payment recorded successfully', payment: populated });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
