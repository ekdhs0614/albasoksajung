const mongoose = require('mongoose');

const jobPostingSchema = new mongoose.Schema(
  {
    // 기본 정보
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // 공고 정보
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: ['카페', '음식점', '편의점', '소매점', '배달', '기타'],
      default: '기타',
    },

    // 근무 조건
    position: {
      type: String,
      required: true,
      enum: ['홀서빙', '주방', '카운터', '배달', '기타'],
    },
    workType: {
      type: String,
      enum: ['시간제', '단기', '장기'],
      default: '시간제',
    },
    hourlyWage: {
      type: Number,
      required: true,
      min: 0,
    },
    workDays: {
      type: [String],
      enum: ['월', '화', '수', '목', '금', '토', '일'],
    },
    workHours: {
      startTime: String, // HH:MM 형식
      endTime: String,
    },

    // 위치 정보
    location: {
      address: String,
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true,
        },
      },
    },

    // 상태
    status: {
      type: String,
      enum: ['모집중', '마감', '채용완료'],
      default: '모집중',
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // 통계
    viewCount: {
      type: Number,
      default: 0,
    },
    applicantCount: {
      type: Number,
      default: 0,
    },

    // 타임스탬프
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// 지리적 인덱스 (위치 기반 검색)
jobPostingSchema.index({ 'location.coordinates': '2dsphere' });
jobPostingSchema.index({ shopId: 1 });
jobPostingSchema.index({ ownerId: 1 });
jobPostingSchema.index({ status: 1 });
jobPostingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('JobPosting', jobPostingSchema);