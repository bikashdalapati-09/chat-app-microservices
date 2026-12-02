import { generateToken } from "../config/generateToken.js";
import { publishToQueue } from "../config/rabitmq.js";
import TryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.js";
import { User } from "../model/User.js";

export const loginUser = TryCatch(async (req, res) => {
  const { email } = req.body;

  if (
    typeof email !== "string" ||
    !email.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    res.status(400).json({
      message: "Please provide a valid email address",
    });
    return;
  }

  const rateLimitKey = `otp:ratelimit:${email}`;
  const rateLimit = await redisClient.get(rateLimitKey);

  if (rateLimit) {
    res.status(429).json({
      message: "Too many request, please wait before requesting new otp !!",
    });
    return;
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpKey = `otp:${email}`;
  await redisClient.set(otpKey, otp, {
    EX: 300,
  });
  await redisClient.set(rateLimitKey, "true", {
    EX: 60,
  });

  const message = {
    to: email,
    subject: "Your OTP code",
    body: `Your otp is ${otp}. It is valid for 5 minutes`

  }
  await publishToQueue("send-otp",message)
  return res.status(200).json({
    message: "otp sent to your mail"
  })
});


export const verifyUser = TryCatch(async(req, res) => {
  const {email, otp:enteredOtp} = req.body;

  if(!email || !enteredOtp){
    return res.status(400).json({
      message:"Email and OTP Required"
    })
  }

  const otpKey = `otp:${email}`
  const storedOtp = await redisClient.get(otpKey)

  if(!storedOtp || storedOtp !== enteredOtp){
    res.status(400).json({
      message: "Invalid or Expired otp"
    })
    return;
  }
  
  await redisClient.del(otpKey)

  let user = await User.findOne({email});

  if(!user){
    const name = email.slice(0,8);
    user = await User.create({name, email})
  }

  const token = generateToken(user)
  res.json({
    message: "User Verified",
    user,
    token
  })
})



export const myProfile = TryCatch(async(req: AuthenticatedRequest, res) => {
  const user = req.user?._id
    ? await User.findById(req.user._id)
    : req.user

  res.json(user ?? req.user)
})

export const updateName = TryCatch(async(req: AuthenticatedRequest, res) => {
  const { name, avatar } = req.body
  const user = await User.findById(req.user?._id)

  if(!user){
    return res.status(401).json({
      message: "Login first"
    })
  }

  const hasName = typeof name === "string" && name.trim().length > 0
  const hasAvatar = typeof avatar === "string"

  if (!hasName && !hasAvatar) {
    return res.status(400).json({
      message: "Provide a valid name or avatar to update"
    })
  }

  if (typeof name === "string") {
    const trimmedName = name.trim()
    if (!trimmedName) {
      return res.status(400).json({
        message: "Name cannot be empty"
      })
    }
    user.name = trimmedName
  }

  if (hasAvatar) {
    user.avatar = avatar.trim()
  }

  await user.save()
  const token = generateToken(user)

  return res.status(200).json({
    message: "profile updated successfully",
    user,
    token
  })

})

export const getAllUsers = TryCatch(async(req: AuthenticatedRequest, res)=>{
  const users = await User.find()

  res.json(users)
})

export const getAUsers = TryCatch(async(req: AuthenticatedRequest, res)=>{
  const user = await User.findById(req.params.id)

  res.json(user)
})