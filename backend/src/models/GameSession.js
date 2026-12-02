import mongoose from 'mongoose';
const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  game: { type: String, enum: ['304'], default: '304' },
  title: { type: String, default: '304 session' },
  state: { type: mongoose.Schema.Types.Mixed, required: true },
  notes: { type: String, maxlength: 2000, default: '' }
}, { timestamps: true });
export default mongoose.model('GameSession', sessionSchema);
