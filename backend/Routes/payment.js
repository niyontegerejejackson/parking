const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true },
    amount: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' }
});

const Payment = mongoose.model('Payment', paymentSchema);

// Get payments
router.get('/', async (req, res) => {
    try {
        const payments = await Payment.find().populate('car slot');
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create payment
router.post('/', async (req, res) => {
    const { car, slot, amount } = req.body;
    try {
        const newPayment = new Payment({ car, slot, amount });
        await newPayment.save();
        res.status(201).json(newPayment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update payment status
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const payment = await Payment.findByIdAndUpdate(id, { status }, { new: true });
        res.json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;