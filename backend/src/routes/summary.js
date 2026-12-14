import { Router } from "express";
import Transaction from "../models/Transaction.js";
import Trade from "../models/Trade.js";
import { protect } from "../middleware/auth.js";
const router = Router(); router.use(protect);
router.get("/", async (req,res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(),now.getMonth(),1);
  const end = new Date(now.getFullYear(),now.getMonth()+1,1);
  const rows = await Transaction.find({user:req.userId,date:{$gte:start,$lt:end}});
  const income = rows.filter(x=>x.type==="income").reduce((s,x)=>s+x.amount,0);
  const expenses = rows.filter(x=>x.type==="expense").reduce((s,x)=>s+x.amount,0);
  const trades = await Trade.find({user:req.userId});
  const invested = trades.filter(x=>x.side==="buy").reduce((s,x)=>s+x.quantity*x.entryPrice+x.charges,0);
  const realized = trades.filter(x=>x.side==="sell").reduce((s,x)=>s+(x.exitPrice-x.entryPrice)*x.quantity-x.charges,0);
  res.json({income,expenses,savings:income-expenses,invested,realizedPnl:realized,transactions:rows.length});
});
export default router;
