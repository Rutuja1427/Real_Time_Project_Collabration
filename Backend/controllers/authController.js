import  jwt from "jsonwebtoken";
import User from "../models/userModel.js";


const generateTokens = (user) => {
    const accessToken = jwt.sign({id: user._id ,email:user.email, role: user.role},process.env.JWT_SECRET,{expiresIn:"1h"});
    const refershToken = jwt.sign({id:user._id},process.env.REFRESH_SECRET,{expiresIn: "15d"});
    return {accessToken,refershToken};
}

export const signup = async (req, res) => {
    try {
     const {name,email,password,role} = req.body;
     if (!email.endsWith("@gmail.com")) {
      return res.status(400).json({ message: "Only Gmail accounts are allowed to register." });
    }
     const exists = await User.findOne({email});
     if (exists) return res.status(400).json({message:"User already exists"});
     
     const user = await User.create({name,email,password,role});
     const tokens = generateTokens(user);
     res.status(201).json({user,...tokens});
    } catch (error) {
        res.status(500).json({message : error.message});
    }
};


export const login = async (req,res) => {
 try {
    const {email,password} = req.body;
    const user  = await User.findOne({email});
    if( !user || !(await user.comparePassword(password)))
        return res.status(400).json({message : "Invalid credentails"});
    const tokens = generateTokens(user);
    res.status(200).json({ user, ...tokens });

 } catch (error) {
    res.status(500).json({message:error.message});
 }
}