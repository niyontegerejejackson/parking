const express = require ('express');
const router = express.Router();
const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
     plateNumber: {type:String, required :true , unique : true},
     driverName: {type:String, required :true },
    phoneNo: {type:Number, required :true },
    registeredDate:{ type :Date, default: Date.now},

    createdAt:{
        type:Date,
        default:Date.now
    }
});

const Car = mongoose.model('Car', carSchema);

router.post('/', async (req , res) =>{
    const {plateNumber,driverName,phoneNo,registeredDate} = req.body ;

    try {
        const carExist = await Car.findOne ({ plateNumber});
        if (carExist){
          return res.status(400).json({message: 'Car already exists'});

        }
        const newCar = new Car({        
            plateNumber,
            driverName,
            phoneNo,
            registeredDate
        });
        await newCar.save();
        res.status(201).json({message: 'Car added successfully'});
    } catch (error) {
        res.status(500).json({message: error.message});
    }
});

module.exports = router;