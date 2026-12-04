import crypto from "node:crypto";
import { generateToken } from "../config/generateToken.js";
import { publishToQueue } from "../config/rabitmq.js";
import TryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.js";
import { User } from "../model/User.js";

const OTP_TTL_SECONDS = 300;
const OTP_RATE_LIMIT_SECONDS = 60;
const OTP_QUEUE_NAME = "send-otp";

function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!localPart || !domain) return "***";
  const prefix = localPart.slice(0, 2);
  return `${prefix}***@${domain}`;
}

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

  const normalizedEmail = email.trim().toLowerCase();
  const maskedEmail = maskEmail(normalizedEmail);
  console.log(`[OTP] Request received for ${maskedEmail}`);

  const rateLimitKey = `otp:ratelimit:${normalizedEmail}`;
  const rateLimit = await redisClient.get(rateLimitKey);

  if (rateLimit) {
    console.warn(`[OTP] Rate limit active for ${maskedEmail}`);
    res.status(429).json({
      message: "Too many request, please wait before requesting new otp !!",
    });
    return;
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const jobId = crypto.randomUUID();
  const createdAt = Date.now();
  const expiresAt = createdAt + OTP_TTL_SECONDS * 1000;
  console.log(`[OTP] Generated OTP jobId=${jobId} for ${maskedEmail}`);

  const otpKey = `otp:${normalizedEmail}`;
  await redisClient.set(otpKey, otp, {
    EX: OTP_TTL_SECONDS,
  });
  await redisClient.set(rateLimitKey, "true", {
    EX: OTP_RATE_LIMIT_SECONDS,
  });
  console.log(
    `[OTP] Stored OTP in Redis (jobId=${jobId}, ttl=${OTP_TTL_SECONDS}s, target=${maskedEmail})`,
  );

  const message = {
    jobId,
    to: normalizedEmail,
    subject: "Your OTP code",
    body: `Your otp is ${otp}. It is valid for 5 minutes`,
    createdAt,
    expiresAt,
  };

  try {
    await publishToQueue(OTP_QUEUE_NAME, message);
    console.log(
      `[OTP] Email job published and confirmed (queue=${OTP_QUEUE_NAME}, jobId=${jobId}, target=${maskedEmail})`,
    );
  } catch (error) {
    await redisClient.del([otpKey, rateLimitKey]).catch((redisErr) => {
      console.error(`[OTP] Failed to roll back Redis keys for jobId=${jobId}:`, redisErr);
    });
    console.error(
      `[OTP] Failed to publish email job to RabbitMQ (queue=${OTP_QUEUE_NAME}, jobId=${jobId}, target=${maskedEmail}):`,
      error,
    );
    res.status(503).json({
      message: "Unable to send OTP right now. Please try again shortly.",
    });
    return;
  }

  return res.status(200).json({
    message: "otp sent to your mail"
  })
});


export const verifyUser = TryCatch(async(req, res) => {
  const {email, otp:enteredOtp} = req.body;

  if(typeof email !== "string" || !email.trim() || !enteredOtp){
    return res.status(400).json({
      message:"Email and OTP Required"
    })
  }

  const normalizedEmail = email.trim().toLowerCase();
  const otpKey = `otp:${normalizedEmail}`
  const storedOtp = await redisClient.get(otpKey)

  if(!storedOtp || storedOtp !== String(enteredOtp).trim()){
    res.status(400).json({
      message: "Invalid or Expired otp"
    })
    return;
  }
  
  await redisClient.del(otpKey)

  let user = await User.findOne({email: normalizedEmail});

  if(!user){
    const name = normalizedEmail.slice(0,8);
    user = await User.create({name, email: normalizedEmail})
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