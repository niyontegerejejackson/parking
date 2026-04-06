/**
 * Cars Route — Full CRUD
 */
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const carSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
  driverName:  { type: String, required: true, trim: true },
  phoneNumber: { type: String, required: true, trim: true }
}, { timestamps: true });

const Car = mongoose.model('Car', carSchema);

/**
 * @swagger
 * /api/cars:
 *   get:
 *     summary: List all registered cars
 *     tags: [Cars]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by plate number or driver name
 *         example: RAB
 *     responses:
 *       200:
 *         description: Array of cars
 *         content:
 *           application/json:
 *             example:
 *               - _id: 64a1b2c3d4e5f6789abcdef0
 *                 plateNumber: RAB 123 A
 *                 driverName: Jean Baptiste
 *                 phoneNumber: "0781234567"
 *                 createdAt: "2025-01-01T08:00:00.000Z"
 */
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const query = search ? { $or: [{ plateNumber: new RegExp(search, 'i') }, { driverName: new RegExp(search, 'i') }] } : {};
    const cars = await Car.find(query).sort({ createdAt: -1 });
    res.json(cars);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/cars/{id}:
 *   get:
 *     summary: Get a single car by ID
 *     tags: [Cars]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the car
 *     responses:
 *       200:
 *         description: Car object
 *       404:
 *         description: Car not found
 */
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json(car);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/cars:
 *   post:
 *     summary: Register a new car
 *     tags: [Cars]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CarInput'
 *     responses:
 *       201:
 *         description: Car registered successfully
 *         content:
 *           application/json:
 *             example:
 *               message: Car registered successfully
 *               car:
 *                 _id: 64a1b2c3d4e5f6789abcdef0
 *                 plateNumber: RAB 123 A
 *                 driverName: Jean Baptiste
 *                 phoneNumber: "0781234567"
 *       400:
 *         description: Validation error or duplicate plate
 */
router.post('/', async (req, res) => {
  try {
    const { plateNumber, driverName, phoneNumber } = req.body;
    if (!plateNumber || !driverName || !phoneNumber)
      return res.status(400).json({ message: 'All fields are required' });
    if (!/^\d{10}$/.test(phoneNumber))
      return res.status(400).json({ message: 'Phone number must be exactly 10 digits' });
    const exists = await Car.findOne({ plateNumber: plateNumber.toUpperCase() });
    if (exists) return res.status(400).json({ message: 'Car plate already registered' });
    const car = await Car.create({ plateNumber, driverName, phoneNumber });
    res.status(201).json({ message: 'Car registered successfully', car });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/cars/{id}:
 *   put:
 *     summary: Update car details
 *     tags: [Cars]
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
 *             $ref: '#/components/schemas/CarInput'
 *     responses:
 *       200:
 *         description: Car updated successfully
 *       404:
 *         description: Car not found
 */
router.put('/:id', async (req, res) => {
  try {
    const { plateNumber, driverName, phoneNumber } = req.body;
    if (phoneNumber && !/^\d{10}$/.test(phoneNumber))
      return res.status(400).json({ message: 'Phone number must be exactly 10 digits' });
    const car = await Car.findByIdAndUpdate(req.params.id, { plateNumber, driverName, phoneNumber }, { new: true, runValidators: true });
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json({ message: 'Car updated successfully', car });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/**
 * @swagger
 * /api/cars/{id}:
 *   delete:
 *     summary: Delete a car
 *     tags: [Cars]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Car deleted successfully
 *       404:
 *         description: Car not found
 */
router.delete('/:id', async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json({ message: 'Car deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
