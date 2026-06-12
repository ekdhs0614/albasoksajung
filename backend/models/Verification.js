import mongoose from 'mongoose';

const verificationSchema = new mongoose.Schema(
  {
    // 신청자 (알바생)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    userName: {
      type: String,
      required: true
    },
    userEmail: {
      type: String,
      required: true
    },

    // 사장님 (승인자)
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },

    // 가게 정보
    shopId: {
      type: String,
      required: true
    },
    shopName: {
      type: String,
      required: true
    },

    // 직원 정보
    employeeType: {
      type: String,
      enum: ['part-time', 'full-time', 'intern'],
      default: 'part-time'
    },
    position: String,

    // 인증 파일
    verificationFile: {
      originalName: String,
      fileName: String,
      filePath: String,
      fileSize: Number,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    },

    // 상태
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },

    // 거부 사유 (선택사항)
    rejectionReason: String,

    // 승인/거부 시간
    approvedAt: Date,
    rejectedAt: Date,

    // 비고
    notes: String,

    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// 인덱스 추가
verificationSchema.index({ userId: 1, shopName: 1 });
verificationSchema.index({ ownerId: 1, status: 1 });
verificationSchema.index({ status: 1 });
verificationSchema.index({ createdAt: -1 });

export default mongoose.model('Verification', verificationSchema);
