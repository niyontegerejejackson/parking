/**
 * ParkingRecords Route — Entry / Exit
 */
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const parkingRecordSchema = new mongoose.Schema({
  carId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Car',         required: true },
  slotId:    { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true },
  entryTime: { type: Date,   default: Date.now },
  exitTime:  { type: Date,   default: null },
  duration:  { type: Number, default: 0 },
  status:    { type: String, enum: ['Active', 'Completed'], default: 'Active' }
}, { timestamps: true });

const ParkingRecord = mongoose.model('ParkingRecord', parkingRecordSchema);

/**
 * @swagger
 * /api/records:
 *   get:
 *     summary: List all parking records
 *     tags: [Records]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Active, Completed]
 *         description: Filter by record status
 *     responses:
 *       200:
 *         description: Array of records (car and slot details populated)
 *         content:
 *           application/json:
 *             example:
 *               - _id: 64a1b2c3d4e5f6789abcdef3
 *                 carId:
 *                   plateNumber: RAB 123 A
 *                   driverName: Jean Baptiste
 *                 slotId:
 *                   slotNumber: 1
 *                 entryTime: "2025-01-01T08:00:00.000Z"
 *                 exitTime: null
 *                 duration: 0
 *                 status: Active
 */
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const records = await ParkingRecord.find(query).populate('carId').populate('slotId').sort({ createdAt: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/records:
 *   post:
 *     summary: Record a car entry (start parking session)
 *     tags: [Records]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RecordInput'
 *     responses:
 *       201:
 *         description: Car entry recorded — slot is now marked Occupied
 *         content:
 *           application/json:
 *             example:
 *               message: Car entry recorded successfully
 *               record:
 *                 _id: 64a1b2c3d4e5f6789abcdef3
 *                 status: Active
 *       400:
 *         description: Slot already occupied or car already has active session
 *       404:
 *         description: Slot not found
 */
router.post('/', async (req, res) => {
  try {
    const { carId, slotId } = req.body;
    if (!carId || !slotId) return res.status(400).json({ message: 'Car and slot are required' });
    const ParkingSlot = mongoose.model('ParkingSlot');
    const slot = await ParkingSlot.findById(slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });
    if (slot.slotStatus === 'Occupied') return res.status(400).json({ message: 'Slot is already occupied' });
    const activeRecord = await ParkingRecord.findOne({ carId, status: 'Active' });
    if (activeRecord) return res.status(400).json({ message: 'Car already has an active parking session' });
    const record = await ParkingRecord.create({ carId, slotId, entryTime: new Date() });
    await ParkingSlot.findByIdAndUpdate(slotId, { slotStatus: 'Occupied' });
    const populated = await record.populate(['carId', 'slotId']);
    res.status(201).json({ message: 'Car entry recorded successfully', record: populated });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/records/{id}:
 *   put:
 *     summary: Record car exit — calculates duration automatically and frees the slot
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The parking record _id
 *     responses:
 *       200:
 *         description: Exit recorded — duration calculated, slot freed
 *         content:
 *           application/json:
 *             example:
 *               message: Car exit recorded successfully
 *               record:
 *                 duration: 90
 *                 status: Completed
 *       400:
 *         description: Session already completed
 *       404:
 *         description: Record not found
 */
router.put('/:id', async (req, res) => {
  try {
    const record = await ParkingRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    if (record.status === 'Completed') return res.status(400).json({ message: 'This session is already completed' });
    
    const exitTime = new Date();
    const durationMinutes = Math.ceil((exitTime - record.entryTime) / 60000);
    
    // Calculate payment amount (500 per hour, minimum 1 hour)
    const ratePerHour = 500;
    const hoursParked = Math.max(1, Math.ceil(durationMinutes / 60));
    const amountToPay = hoursParked * ratePerHour;
    
    record.exitTime = exitTime;
    record.duration = durationMinutes;
    record.status = 'Completed';
    await record.save();
    
    // Free the parking slot
    const ParkingSlot = mongoose.model('ParkingSlot');
    await ParkingSlot.findByIdAndUpdate(record.slotId, { slotStatus: 'Available' });
    
    // Auto-create payment record
    const Payment = mongoose.model('Payment');
    const payment = await Payment.create({
      recordId: record._id,
      amountPaid: amountToPay,
      ratePerHour: ratePerHour
    });
    
    const populated = await record.populate(['carId', 'slotId']);
    res.json({ 
      message: 'Car exit recorded successfully', 
      record: populated,
      payment: { amountToPay, hoursParked, ratePerHour }
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/records/{id}/edit:
 *   put:
 *     summary: Edit parking record details (entry time, exit time, etc.)
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               entryTime:
 *                 type: string
 *                 format: date-time
 *               exitTime:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Record updated successfully
 *       404:
 *         description: Record not found
 */
router.put('/:id/edit', async (req, res) => {
  try {
    const { entryTime, exitTime } = req.body;
    const record = await ParkingRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    
    if (entryTime) record.entryTime = new Date(entryTime);
    if (exitTime) {
      record.exitTime = new Date(exitTime);
      // Recalculate duration if both times are set
      if (record.entryTime && record.exitTime) {
        const durationMinutes = Math.ceil((record.exitTime - record.entryTime) / 60000);
        record.duration = Math.max(0, durationMinutes);
        record.status = 'Completed';
        
        // Update payment if exists
        const Payment = mongoose.model('Payment');
        const payment = await Payment.findOne({ recordId: record._id });
        if (payment) {
          const ratePerHour = payment.ratePerHour || 500;
          const hoursParked = Math.max(1, Math.ceil(record.duration / 60));
          payment.amountPaid = hoursParked * ratePerHour;
          await payment.save();
        }
      }
    }
    
    await record.save();
    const populated = await record.populate(['carId', 'slotId']);
    res.json({ message: 'Record updated successfully', record: populated });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/records/{id}:
 *   delete:
 *     summary: Delete a parking record
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Record deleted
 *       404:
 *         description: Record not found
 */
router.delete('/:id', async (req, res) => {
  try {
    const record = await ParkingRecord.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
