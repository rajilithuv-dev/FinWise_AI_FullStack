import { Router } from "express";
import Transaction from "../models/Transaction.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.use(protect);
router.get("/", async (req,res) => {
  const rows = await Transaction.find({ user:req.userId }).sort({ date:-1 });
  res.json(rows);
});
router.post("/", async (req,res) => {
  try {
    const row = await Transaction.create({ ...req.body, user:req.userId });
    res.status(201).json(row);
  } catch(e) { res.status(400).json({message:e.message}); }
});
router.put("/:id", async (req,res) => {
  const row = await Transaction.findOneAndUpdate({ _id:req.params.id, user:req.userId }, req.body, {new:true,runValidators:true});
  if (!row) return res.status(404).json({message:"Transaction not found"});
  res.json(row);
});
router.delete("/:id", async (req,res) => {
  const row = await Transaction.findOneAndDelete({ _id:req.params.id, user:req.userId });
  if (!row) return res.status(404).json({message:"Transaction not found"});
  res.json({message:"Deleted"});
});
export default router;
