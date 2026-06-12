import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: false
    },
    gender: {
      type: String,
      enum: ['M', 'F'],
      required: false
    },
    role: {
      type: String,
      enum: ['worker', 'owner'],
      default: 'worker'
    },
    businessNumber: String,
    businessAddress: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export default User;