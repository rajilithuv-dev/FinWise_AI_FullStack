import { Router } from "express";
import Trade from "../models/Trade.js";
import { protect } from "../middleware/auth.js";
const router = Router(); router.use(protect);
router.get("/", async (req,res) => {
  const rows = await Trade.find({user:req.userId}).sort({tradeDate:-1});
  res.json(rows.map(t => ({...t.toObject(), pnl: t.side==="sell" ? ((t.exitPrice-t.entryPrice)*t.quantity)-t.charges : 0})));
});
router.post("/", async (req,res) => {
  try { const row = await Trade.create({...req.body,user:req.userId}); res.status(201).json(row); }
  catch(e) { res.status(400).json({message:e.message}); }
});
router.delete("/:id", async (req,res) => {
  const row = await Trade.findOneAndDelete({_id:req.params.id,user:req.userId});
  if(!row) return res.status(404).json({message:"Trade not found"});
  res.json({message:"Deleted"});
});
export default router;
