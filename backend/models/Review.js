import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    shopName: {
      type: String,
      required: true
    },
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop'
    },
    rating: {
      type: Number,
      required: true,
      min: 0.5,
      max: 5
    },
    content: {
      type: String,
      required: true,
      minlength: 10
    },
    keywords: [String],
    images: [String],
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);