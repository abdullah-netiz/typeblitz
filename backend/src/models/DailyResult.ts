import mongoose, { Document, Schema } from 'mongoose';

/** Best result per user per UTC day for the Daily Challenge. */
export interface IDailyResult extends Document {
  userId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD (UTC)
  wpm: number;
  accuracy: number;
  attempts: number;
  updatedAt: Date;
}

const DailyResultSchema: Schema = new Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  wpm: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  attempts: { type: Number, default: 1 },
  updatedAt: { type: Date, default: Date.now },
});

DailyResultSchema.index({ userId: 1, date: 1 }, { unique: true });
DailyResultSchema.index({ date: 1, wpm: -1 });

export const DailyResult = mongoose.model<IDailyResult>('DailyResult', DailyResultSchema);
