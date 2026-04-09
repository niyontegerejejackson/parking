const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const parkingSlotSchema = new mongoose.Schema({
    slotNumber: { type: Number, required: true, unique: true },
    isOccupied: { type: Boolean, default: false },
    car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
    occupiedAt: { type: Date },
    createdAt: { type: Date, default: Date.now }
});

const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema);

// Get all slots
router.get('/', async (req, res) => {
    try {
        const slots = await ParkingSlot.find().populate('car');
        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a slot
router.post('/', async (req, res) => {
    const { slotNumber } = req.body;
    try {
        const newSlot = new ParkingSlot({ slotNumber });
        await newSlot.save();
        res.status(201).json(newSlot);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Occupy a slot
router.put('/:id/occupy', async (req, res) => {
    const { id } = req.params;
    const { carId } = req.body;
    try {
        const slot = await ParkingSlot.findById(id);
        if (!slot) return res.status(404).json({ message: 'Slot not found' });
        if (slot.isOccupied) return res.status(400).json({ message: 'Slot already occupied' });

        slot.isOccupied = true;
        slot.car = carId;
        slot.occupiedAt = new Date();
        await slot.save();
        res.json(slot);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Free a slot
router.put('/:id/free', async (req, res) => {
    const { id } = req.params;
    try {
        const slot = await ParkingSlot.findById(id);
        if (!slot) return res.status(404).json({ message: 'Slot not found' });
        if (!slot.isOccupied) return res.status(400).json({ message: 'Slot not occupied' });

        slot.isOccupied = false;
        slot.car = null;
        slot.occupiedAt = null;
        await slot.save();
        res.json(slot);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;