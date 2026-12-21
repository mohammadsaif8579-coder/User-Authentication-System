import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    type: {
      type: String,
      enum: [
        'account_created',
        'login_success',
        'login_failed',
        'logout',
        'profile_updated',
        'password_changed',
        'user_deleted',
        'role_changed',
      ],
      required: true,
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    targetEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index({ userId: 1, createdAt: -1 });
activitySchema.index({ email: 1, type: 1, createdAt: -1 });

const Activity = mongoose.model('Activity', activitySchema);

export default Activity;
