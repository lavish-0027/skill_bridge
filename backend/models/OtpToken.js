import mongoose from 'mongoose';

const otpTokenSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  otp: {
    type: String,
    required: true,
  },
  purpose: {
    type: String,
    enum: ['login', 'reset_password'],
    default: 'login',
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 600, // Document expires and automatically deletes after 10 minutes
  },
});

const OtpToken = mongoose.model('OtpToken', otpTokenSchema);
export default OtpToken;
