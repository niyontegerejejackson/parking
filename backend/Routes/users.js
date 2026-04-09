const express = require ('express');
const router = express.Router();
const bcrypt = require ('bcryptjs');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username : {type:String, required :true , unique : true},
    password: {type:String, required :true },

    role:{
        type : String,
        default :'manager'
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
});

const User = mongoose.model('User',userSchema);

router.post('/register', async (req , res) =>{
    const {username,password} = req.body ; 
    try {
        const userExist = await User.findOne ({ username});
        if (userExist){
          return res.status(400).json({message: 'User already exists'});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({username, password: hashedPassword});
        await newUser.save();
        res.status(201).json({message: 'User registered successfully'});
    } catch (error) {
        res.status(500).json({message: error.message});
    }
});

module.exports = router;