import { Router } from "express";
import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import { protect } from "../middleware/auth.js";
const router = Router(); router.use(protect);
router.get("/", async (req,res) => {
  const budgets = await Budget.find({user:req.userId});
  const result = await Promise.all(budgets.map(async b => {
    const start = new Date(`${b.month}-01T00:00:00`);
    const end = new Date(start); end.setMonth(end.getMonth()+1);
    const rows = await Transaction.find({user:req.userId,type:"expense",category:b.category,date:{$gte:start,$lt:end}});
    const spent = rows.reduce((s,r)=>s+r.amount,0);
    return {...b.toObject(),spent,remaining:b.limit-spent};
  }));
  res.json(result);
});
router.post("/", async (req,res) => {
  try {
    const b = await Budget.findOneAndUpdate(
      {user:req.userId,category:req.body.category,month:req.body.month},
      {limit:req.body.limit},{new:true,upsert:true,runValidators:true}
    ); res.json(b);
  } catch(e) { res.status(400).json({message:e.message}); }
});
export default router;
