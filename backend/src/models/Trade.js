import mongoose from "mongoose";
const tradeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  symbol: { type: String, required: true, uppercase: true, trim: true },
  side: { type: String, enum: ["buy", "sell"], required: true },
  quantity: { type: Number, required: true, min: 0.0001 },
  entryPrice: { type: Number, required: true, min: 0 },
  exitPrice: { type: Number, default: 0, min: 0 },
  charges: { type: Number, default: 0, min: 0 },
  tradeDate: { type: Date, default: Date.now },
  notes: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("Trade", tradeSchema);
