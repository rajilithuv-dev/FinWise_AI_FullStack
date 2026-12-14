import { supabase } from '../lib/supabase';
const API=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
export async function api(path,options={}){
 const {data:{session}}=supabase?await supabase.auth.getSession():{data:{session:null}};
 const res=await fetch(`${API}${path}`,{...options,headers:{'Content-Type':'application/json',...(session?.access_token?{Authorization:`Bearer ${session.access_token}`} : {}),...(options.headers||{})}});
 const body=await res.json().catch(()=>({})); if(!res.ok) throw new Error(body.message||'API request failed'); return body;
}
