/**
 * ParkingSlots Route — Full CRUD
 */
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const parkingSlotSchema = new mongoose.Schema({
  slotNumber: { type: Number, required: true, unique: true },
  slotStatus: { type: String, enum: ['Available', 'Occupied'], default: 'Available' }
}, { timestamps: true });

const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema);

/**
 * @swagger
 * /api/slots:
 *   get:
 *     summary: List all parking slots
 *     tags: [Slots]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Available, Occupied]
 *         description: Filter by slot status
 *     responses:
 *       200:
 *         description: Array of parking slots
 *         content:
 *           application/json:
 *             example:
 *               - _id: 64a1b2c3d4e5f6789abcdef1
 *                 slotNumber: 1
 *                 slotStatus: Available
 *               - _id: 64a1b2c3d4e5f6789abcdef2
 *                 slotNumber: 2
 *                 slotStatus: Occupied
 */
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { slotStatus: status } : {};
    const slots = await ParkingSlot.find(query).sort({ slotNumber: 1 });
    res.json(slots);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/slots:
 *   post:
 *     summary: Add a new parking slot
 *     tags: [Slots]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SlotInput'
 *     responses:
 *       201:
 *         description: Slot created
 *         content:
 *           application/json:
 *             example:
 *               message: Parking slot created successfully
 *               slot:
 *                 _id: 64a1b2c3d4e5f6789abcdef1
 *                 slotNumber: 1
 *                 slotStatus: Available
 *       400:
 *         description: Slot number already exists
 */
router.post('/', async (req, res) => {
  try {
    const { slotNumber, slotStatus } = req.body;
    if (!slotNumber) return res.status(400).json({ message: 'Slot number is required' });
    const exists = await ParkingSlot.findOne({ slotNumber });
    if (exists) return res.status(400).json({ message: 'Slot number already exists' });
    const slot = await ParkingSlot.create({ slotNumber, slotStatus });
    res.status(201).json({ message: 'Parking slot created successfully', slot });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/slots/{id}:
 *   put:
 *     summary: Update slot status or number
 *     tags: [Slots]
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
 *             $ref: '#/components/schemas/SlotInput'
 *     responses:
 *       200:
 *         description: Slot updated
 *       404:
 *         description: Slot not found
 */
router.put('/:id', async (req, res) => {
  try {
    const { slotStatus, slotNumber } = req.body;
    const slot = await ParkingSlot.findByIdAndUpdate(
      req.params.id,
      { ...(slotStatus && { slotStatus }), ...(slotNumber && { slotNumber }) },
      { new: true }
    );
    if (!slot) return res.status(404).json({ message: 'Slot not found' });
    res.json({ message: 'Slot updated successfully', slot });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/slots/{id}:
 *   delete:
 *     summary: Delete a parking slot
 *     tags: [Slots]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Slot deleted
 *       404:
 *         description: Slot not found
 */
router.delete('/:id', async (req, res) => {
  try {
    const slot = await ParkingSlot.findByIdAndDelete(req.params.id);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });
    res.json({ message: 'Slot deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
