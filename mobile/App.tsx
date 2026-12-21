import 'react-native-url-polyfill/auto';
import React, { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { KeyboardTypeOptions, TextInputProps } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { Alert, ActivityIndicator, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

type DataRecord = Record<string, any>;
type ChatMessage = { role: 'assistant' | 'user'; text: string };
type FieldProps = { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; keyboardType?: KeyboardTypeOptions; secureTextEntry?: boolean; autoCapitalize?: TextInputProps['autoCapitalize'] };
type ButtonProps = { title: string; onPress: () => any; disabled?: boolean; danger?: boolean };
type SegmentProps = { options: string[]; value: string; onChange: (value: string) => void };
type Transaction = DataRecord & { _id: string; type: string; title: string; category: string; amount: number; date?: string };

const secureStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey, { auth: { storage: secureStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } })
  : null;
const API = process.env.EXPO_PUBLIC_API_URL || '';
const NAV = ['Overview', 'My Finance', 'Trading Hub', 'Budgets', 'AI Assistant', 'Reports', 'Settings'];
const money = (n: number | string | null | undefined) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const monthKey = () => new Date().toISOString().slice(0, 7);

export default function App() {
  const [session, setSession] = useState<Session | null>(null), [checking, setChecking] = useState(true);
  const [mode, setMode] = useState('login'), [name, setName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [page, setPage] = useState('Overview'), [busy, setBusy] = useState(false), [notice, setNotice] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]), [trades, setTrades] = useState<DataRecord[]>([]), [budgets, setBudgets] = useState<DataRecord[]>([]), [adminUsers, setAdminUsers] = useState<DataRecord[]>([]), [adminMode, setAdminMode] = useState(false), [profile, setProfile] = useState<DataRecord | null>(null);
  const [txType, setTxType] = useState('expense'), [txTitle, setTxTitle] = useState(''), [txCategory, setTxCategory] = useState('Food'), [txAmount, setTxAmount] = useState(''), [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [symbol, setSymbol] = useState(''), [side, setSide] = useState('buy'), [quantity, setQuantity] = useState(''), [entryPrice, setEntryPrice] = useState('');
  const [budgetCategory, setBudgetCategory] = useState('Food'), [budgetLimit, setBudgetLimit] = useState('');
  const [question, setQuestion] = useState(''), [chat, setChat] = useState<ChatMessage[]>([{ role: 'assistant', text: 'Hello! Ask me about your income, expenses, budgets or recorded trades.' }]);
  const isAdmin = profile?.role === 'admin' || adminMode || (session?.user?.app_metadata?.role === 'admin') || (session?.user?.app_metadata?.roles || []).includes('admin');

  useEffect(() => {
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => { if (session) loadAll(); else { setTransactions([]); setTrades([]); setBudgets([]); } }, [session]);
  async function api(path: string, options: RequestInit = {}): Promise<any> {
    if (!supabase) throw new Error('Supabase mobile configuration is missing.');
    if (!API) throw new Error('Mobile API URL is missing. Set EXPO_PUBLIC_API_URL to your deployed backend URL.');
    const { data: { session: current } } = await supabase.auth.getSession();
    const response = await fetch(API.replace(/\/$/, '') + path, {
      ...options, headers: { 'Content-Type': 'application/json', ...(current?.access_token ? { Authorization: `Bearer ${current.access_token}` } : {}), ...((options.headers || {}) as Record<string, string>) }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || `Request failed (${response.status})`);
    return body;
  }
  async function loadAll() {
    setBusy(true);
    try {
      const [t, tr, b] = await Promise.all([api('/transactions'), api('/trades'), api('/budgets')]);
      setTransactions(t.items || []); setTrades(tr.items || []); setBudgets(b.items || []);
      setNotice('');
    } catch (e: unknown) { setNotice(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }
  async function authenticate() {
    if (!supabase) { Alert.alert('Setup required', 'Configure the Supabase public URL and publishable/anon key in mobile build environment variables.'); return; }
    setBusy(true);
    try {
      const result = mode === 'register'
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() } } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (mode === 'register' && !result.data.session) Alert.alert('Confirm your email', 'Registration created. Confirm your email, then sign in.');
      else if (mode === 'register') Alert.alert('Welcome', 'Your account is ready.');
    } catch (e: unknown) { Alert.alert('Authentication', e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }
  async function addTransaction() {
    if (!txTitle.trim() || !(Number(txAmount) > 0)) return Alert.alert('Check details', 'Enter a title and an amount greater than zero.');
    try { await api('/transactions', { method: 'POST', body: JSON.stringify({ type: txType, title: txTitle.trim(), category: txCategory.trim(), amount: Number(txAmount), date: txDate }) }); setTxTitle(''); setTxAmount(''); await loadAll(); Alert.alert('Saved', 'Transaction added to your account.'); }
    catch (e: unknown) { Alert.alert('Could not save', e instanceof Error ? e.message : String(e)); }
  }
  async function loadAdminUsers() {
    try {
      const result = await api('/admin/users');
      setAdminUsers(result.items || []);
      return true;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setNotice(message);
      Alert.alert('Admin', message);
      return false;
    }
  }

  // The backend is the source of truth for the administrator allowlist.
  useEffect(() => {
    let active = true;
    if (!session) {
      setProfile(null); setAdminMode(false); setAdminUsers([]);
      if (page === 'Admin') setPage('Overview');
      return () => { active = false; };
    }
    (async () => {
      try {
        const result = await api('/profile');
        if (!active) return;
        setProfile(result.profile || null);
        const admin = result.profile?.role === 'admin';
        setAdminMode(admin);
        if (admin) await loadAdminUsers();
      } catch (e: unknown) {
        if (active) setNotice(`Could not verify account role: ${e instanceof Error ? e.message : String(e)}`);
      }
    })();
    return () => { active = false; };
  }, [session]);

  async function deleteTransaction(id: string) {
    Alert.alert('Delete transaction?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api('/transactions/' + id, { method: 'DELETE' });
            await loadAll();
          } catch (e: unknown) {
            Alert.alert('Error', e instanceof Error ? e.message : String(e));
          }
        }
      }
    ]);
  }
  async function addTrade() {
    if (!symbol.trim() || !(Number(quantity) > 0) || !(Number(entryPrice) > 0)) return Alert.alert('Check details', 'Enter a symbol, quantity and entry price greater than zero.');
    try { await api('/trades', { method: 'POST', body: JSON.stringify({ symbol: symbol.trim().toUpperCase(), side, quantity: Number(quantity), entryPrice: Number(entryPrice) }) }); setSymbol(''); setQuantity(''); setEntryPrice(''); await loadAll(); Alert.alert('Saved', 'Trade added to your journal.'); }
    catch (e: unknown) { Alert.alert('Could not save', e instanceof Error ? e.message : String(e)); }
  }
  async function saveBudget() {
    if (!budgetCategory.trim() || !(Number(budgetLimit) > 0)) return Alert.alert('Check details', 'Enter a category and a limit greater than zero.');
    try { await api('/budgets', { method: 'POST', body: JSON.stringify({ category: budgetCategory.trim(), month: monthKey(), limit: Number(budgetLimit) }) }); setBudgetLimit(''); await loadAll(); Alert.alert('Saved', 'Monthly budget updated.'); }
    catch (e: unknown) { Alert.alert('Could not save', e instanceof Error ? e.message : String(e)); }
  }
  async function askAI() {
    const q = question.trim(); if (!q) return;
    setQuestion(''); setChat((old) => [...old, { role: 'user', text: q }]);
    try { const result = await api('/ai/chat', { method: 'POST', body: JSON.stringify({ question: q }) }); setChat((old) => [...old, { role: 'assistant', text: result.answer || 'No answer returned.' }]); }
    catch (e: unknown) { setChat((old) => [...old, { role: 'assistant', text: e instanceof Error ? e.message : String(e) }]); }
  }
  const income = useMemo(() => transactions.filter(x => x.type === 'income').reduce((s, x) => s + Number(x.amount), 0), [transactions]);
  const expenses = useMemo(() => transactions.filter(x => x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0), [transactions]);
  const invested = useMemo(() => trades.filter(x => x.side === 'buy').reduce((s, x) => s + Number(x.quantity) * Number(x.entryPrice), 0), [trades]);
  const categoryTotals = useMemo(() => Object.entries(transactions.filter(x => x.type === 'expense').reduce<Record<string, number>>((o, x) => { o[x.category] = (o[x.category] || 0) + Number(x.amount); return o; }, {})).sort((a, b) => b[1] - a[1]), [transactions]);

  if (checking) return <SafeAreaView style={styles.center}><ActivityIndicator size="large" color="#4779e8"/><Text style={styles.muted}>Loading FinWise AI…</Text></SafeAreaView>;
  if (!session) return <SafeAreaView style={styles.authPage}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.authInner}>
    <Text style={styles.brand}>FINWISE <Text style={styles.brandAI}>AI</Text></Text><Text style={styles.heading}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</Text><Text style={styles.muted}>Your personal finance, trading journal and AI insights.</Text>
    {mode === 'register' && <Field label="Full name" value={name} onChangeText={setName} placeholder="Your name"/>}
    <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none"/>
    <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry/>
    <PrimaryButton title={busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} onPress={authenticate} disabled={busy}/>
    <Text style={styles.switchText} onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? "Don't have an account? Create account" : 'Already registered? Sign in'}</Text>
  </KeyboardAvoidingView></SafeAreaView>;

  return <SafeAreaView style={styles.safe}>
    <View style={styles.header}><View><Text style={styles.brand}>FINWISE <Text style={styles.brandAI}>AI</Text></Text><Text style={styles.mutedSmall}>{session.user.email}</Text></View><TouchableOpacity onPress={loadAll} style={styles.refresh}><Text style={styles.refreshText}>↻</Text></TouchableOpacity></View>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <Text style={styles.heading}>{page}</Text>
      {busy && <ActivityIndicator color="#4779e8"/>}
      {page === 'Overview' && <>
        <View style={styles.statGrid}><Stat label="NET CASH FLOW" value={money(income-expenses)}/><Stat label="TOTAL INCOME" value={money(income)}/><Stat label="TOTAL EXPENSES" value={money(expenses)}/><Stat label="INVESTED VALUE" value={money(invested)}/></View>
        <Card title="Financial snapshot"><Text style={styles.body}>Transactions: {transactions.length}</Text><Text style={styles.body}>Recorded trades: {trades.length}</Text><Text style={styles.body}>Savings rate: {income ? ((income-expenses)/income*100).toFixed(1) : '0.0'}%</Text></Card>
        <Card title="Recent transactions">{transactions.slice(0,5).map(x => <TransactionRow key={x._id} item={x}/>) }{transactions.length===0 && <Empty text="No transactions yet. Add your first income or expense in My Finance."/>}</Card>
      </>}
      {page === 'My Finance' && <>
        <Card title="Add transaction">
          <Segment options={['expense','income']} value={txType} onChange={setTxType}/>
          <Field label="Title" value={txTitle} onChangeText={setTxTitle} placeholder="e.g. Grocery shopping"/>
          <Field label="Category" value={txCategory} onChangeText={setTxCategory} placeholder="Food, Salary, Travel…"/>
          <Field label="Amount (₹)" value={txAmount} onChangeText={setTxAmount} keyboardType="decimal-pad" placeholder="0.00"/>
          <Field label="Date (YYYY-MM-DD)" value={txDate} onChangeText={setTxDate} placeholder="2026-12-18"/>
          <PrimaryButton title="Save transaction" onPress={addTransaction}/>
        </Card>
        <Card title="All transactions">{transactions.map(x => <View key={x._id} style={styles.rowBetween}><View style={{flex:1}}><TransactionRow item={x}/></View><TouchableOpacity onPress={() => deleteTransaction(x._id)}><Text style={styles.delete}>Delete</Text></TouchableOpacity></View>)}{!transactions.length && <Empty text="Your transactions will appear here."/>}</Card>
      </>}
      {page === 'Trading Hub' && <>
        <View style={styles.statGrid}><Stat label="TRADES" value={String(trades.length)}/><Stat label="INVESTED VALUE" value={money(invested)}/></View>
        <Card title="Add trade"><Segment options={['buy','sell']} value={side} onChange={setSide}/><Field label="Symbol" value={symbol} onChangeText={setSymbol} placeholder="e.g. INFY"/><Field label="Quantity" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" placeholder="0"/><Field label="Entry price (₹)" value={entryPrice} onChangeText={setEntryPrice} keyboardType="decimal-pad" placeholder="0.00"/><PrimaryButton title="Save trade" onPress={addTrade}/></Card>
        <Card title="Trading journal">{trades.map(x => <View key={x._id} style={styles.listRow}><Text style={styles.rowTitle}>{x.symbol} · {String(x.side).toUpperCase()}</Text><Text style={styles.body}>{x.quantity} × {money(x.entryPrice)}</Text></View>)}{!trades.length && <Empty text="No trades recorded yet."/>}</Card>
        <Text style={styles.disclaimer}>Trade records are user-entered. This app does not execute trades or provide guaranteed returns.</Text>
      </>}
      {page === 'Budgets' && <>
        <Card title="Set monthly budget"><Field label="Category" value={budgetCategory} onChangeText={setBudgetCategory} placeholder="Food"/><Field label="Monthly limit (₹)" value={budgetLimit} onChangeText={setBudgetLimit} keyboardType="decimal-pad" placeholder="0.00"/><PrimaryButton title="Save budget" onPress={saveBudget}/></Card>
        <Card title="Your budgets">{budgets.map(x => <View key={x._id || x.category} style={styles.listRow}><Text style={styles.rowTitle}>{x.category}</Text><Text style={styles.body}>{money(x.limit)} · {x.month}</Text></View>)}{!budgets.length && <Empty text="No budgets set for your account yet."/>}</Card>
      </>}
      {page === 'AI Assistant' && <>
        <Card title="FinWise AI Assistant"><Text style={styles.muted}>Ask questions about your own recorded financial data.</Text>{chat.map((m,i) => <View key={i} style={[styles.chatBubble, m.role==='user' ? styles.userBubble : styles.aiBubble]}><Text style={styles.body}>{m.text}</Text></View>)}<Field label="Your question" value={question} onChangeText={setQuestion} placeholder="Summarise my spending this month…"/><PrimaryButton title="Ask FinWise AI" onPress={askAI}/></Card>
        <Text style={styles.disclaimer}>AI responses may be inaccurate and are informational only, not investment, tax or legal advice.</Text>
      </>}
      {page === 'Reports' && <>
        <View style={styles.statGrid}><Stat label="INCOME" value={money(income)}/><Stat label="EXPENSES" value={money(expenses)}/><Stat label="NET" value={money(income-expenses)}/></View>
        <Card title="Expense categories">{categoryTotals.map(([cat, amount]) => <View key={cat} style={styles.listRow}><Text style={styles.rowTitle}>{cat}</Text><Text style={styles.body}>{money(amount)} · {expenses ? (amount/expenses*100).toFixed(1) : 0}%</Text></View>)}{!categoryTotals.length && <Empty text="Add expenses to see category insights."/>}</Card>
      </>}
      {page === 'Admin' && isAdmin && <Card title="Admin · Registered users"><Text style={styles.body}>Administrator access is verified by the backend account allowlist.</Text>{adminUsers.map(u => <View key={u.id} style={styles.listRow}><View style={{flex:1}}><Text style={styles.rowTitle}>{u.email || 'No email'}</Text><Text style={styles.mutedSmall}>{u.confirmed ? 'Email confirmed' : 'Pending confirmation'}</Text></View><Text style={styles.mutedSmall}>{u.lastSignInAt ? 'Active' : 'New'}</Text></View>)}{!adminUsers.length && <Empty text="Use Refresh users to load registered accounts."/>}<PrimaryButton title="Refresh users" onPress={loadAdminUsers}/></Card>}
      {page === 'Settings' && <><Card title="Account"><Text style={styles.body}>Signed in as {session.user.email}</Text><Text style={styles.body}>Your records are scoped to your authenticated account.</Text>{isAdmin && <Text style={styles.admin}>ADMIN ACCOUNT · VERIFIED</Text>}<PrimaryButton title="Sign out" onPress={async () => { await supabase?.auth.signOut(); }} danger/></Card><Card title="Security"><Text style={styles.body}>Your mobile session is stored using the device secure storage facility. Secret provider keys must remain on the backend and must never be added to this app.</Text></Card></>}
    </ScrollView>
    <View style={styles.tabBar}>{[...NAV, ...(isAdmin ? ['Admin'] : [])].map(n => <TouchableOpacity key={n} onPress={() => setPage(n)} style={[styles.tab, page===n && styles.tabActive]}><Text style={[styles.tabText, page===n && styles.tabTextActive]}>{n==='AI Assistant'?'✦':n==='Overview'?'⌂':n==='Settings'?'⚙':n==='Admin'?'♙':n==='Trading Hub'?'↗':n==='Reports'?'▤':n==='Budgets'?'◷':'₹'}</Text><Text style={[styles.tabLabel, page===n && styles.tabTextActive]}>{n==='Trading Hub'?'Trading':n==='AI Assistant'?'AI':n==='My Finance'?'Finance':n}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}
function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
}: FieldProps): React.JSX.Element {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9aa8bd"
        keyboardType={keyboardType ?? 'default'}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize ?? 'sentences'}
        style={styles.input}
      />
    </View>
  );
}

function PrimaryButton({
  title,
  onPress,
  disabled,
  danger,
}: ButtonProps): React.JSX.Element {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[styles.primary, danger && styles.danger, disabled && { opacity: 0.6 }]}
    >
      <Text style={styles.primaryText}>{title}</Text>
    </TouchableOpacity>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): React.JSX.Element {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: string;
}): React.JSX.Element {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function Empty({ text }: { text: string }): React.JSX.Element {
  return <Text style={styles.muted}>{text}</Text>;
}

function Segment({
  options,
  value,
  onChange,
}: SegmentProps): React.JSX.Element {
  return (
    <View style={styles.segment}>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          onPress={() => onChange(option)}
          style={[
            styles.segmentOption,
            value === option && styles.segmentSelected,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              value === option && styles.segmentTextSelected,
            ]}
          >
            {option.toUpperCase()}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function TransactionRow({ item }: { item: Transaction }): React.JSX.Element {
  return (
    <View style={styles.listRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{item.title}</Text>
        <Text style={styles.mutedSmall}>
          {item.category} · {String(item.date || '').slice(0, 10)}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          item.type === 'income' ? styles.income : styles.expense,
        ]}
      >
        {item.type === 'income' ? '+' : '−'}
        {money(item.amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
 safe:{flex:1,backgroundColor:'#f4f7fb'},center:{flex:1,alignItems:'center',justifyContent:'center',gap:12,backgroundColor:'#f4f7fb'},authPage:{flex:1,backgroundColor:'#f4f7fb',justifyContent:'center',padding:24},authInner:{gap:10},header:{paddingHorizontal:20,paddingTop:28,paddingBottom:12,minHeight:90,backgroundColor:'#fff',borderBottomWidth:1,borderColor:'#e5eaf2',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{fontSize:18,fontWeight:'900',letterSpacing:1,color:'#24477f'},brandAI:{color:'#4779e8'},heading:{fontSize:25,fontWeight:'800',color:'#18294a',marginTop:12,marginBottom:10},muted:{fontSize:13,color:'#77869e',lineHeight:20,marginBottom:6},mutedSmall:{fontSize:11,color:'#8290a5',marginTop:3},content:{padding:16,paddingBottom:28},refresh:{backgroundColor:'#edf2fc',width:44,height:48,borderRadius:12,alignItems:'center',justifyContent:'center',overflow:'visible',marginTop:8},refreshText:{fontSize:28,lineHeight:36,color:'#4779e8',textAlign:'center',includeFontPadding:true},notice:{padding:12,backgroundColor:'#fff1d9',color:'#805b16',borderRadius:10,marginBottom:12},statGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:12},stat:{backgroundColor:'#fff',borderRadius:14,padding:14,width:'48%',flexGrow:1,minHeight:86,justifyContent:'center'},statLabel:{fontSize:10,fontWeight:'800',color:'#8190a8',letterSpacing:.7},statValue:{fontSize:18,fontWeight:'800',color:'#1d3152',marginTop:8},card:{backgroundColor:'#fff',borderRadius:16,padding:16,marginBottom:14,borderWidth:1,borderColor:'#e9edf4'},cardTitle:{fontSize:16,fontWeight:'800',color:'#203454',marginBottom:12},body:{fontSize:13,color:'#52627a',lineHeight:20},field:{marginBottom:10},label:{fontSize:12,fontWeight:'700',color:'#596982',marginBottom:6},input:{backgroundColor:'#f8faff',borderWidth:1,borderColor:'#e0e7f1',borderRadius:10,paddingHorizontal:12,paddingVertical:11,fontSize:14,color:'#203454'},primary:{backgroundColor:'#4779e8',padding:13,borderRadius:10,alignItems:'center',marginTop:5},danger:{backgroundColor:'#b43d48'},primaryText:{fontSize:14,fontWeight:'800',color:'#fff'},switchText:{textAlign:'center',color:'#4779e8',fontWeight:'700',padding:12},segment:{flexDirection:'row',backgroundColor:'#eef2f8',padding:4,borderRadius:10,marginBottom:12},segmentOption:{flex:1,padding:10,alignItems:'center',borderRadius:8},segmentSelected:{backgroundColor:'#4779e8'},segmentText:{fontSize:12,fontWeight:'800',color:'#73819a'},segmentTextSelected:{color:'#fff'},listRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:10,borderBottomWidth:1,borderColor:'#eef1f6',gap:10},rowTitle:{fontSize:13,fontWeight:'700',color:'#273b5b'},amount:{fontSize:13,fontWeight:'800'},income:{color:'#18865a'},expense:{color:'#bd4c59'},delete:{color:'#bd4c59',fontSize:12,fontWeight:'700',padding:8},rowBetween:{flexDirection:'row',alignItems:'center'},chatBubble:{padding:11,borderRadius:12,marginVertical:5,maxWidth:'94%'},aiBubble:{backgroundColor:'#f0f4fb',alignSelf:'flex-start'},userBubble:{backgroundColor:'#e4edff',alignSelf:'flex-end'},disclaimer:{fontSize:11,color:'#8793a6',lineHeight:17,marginHorizontal:3,marginBottom:12},admin:{color:'#18865a',fontWeight:'900',marginTop:8},tabBar:{flexDirection:'row',backgroundColor:'#fff',borderTopWidth:1,borderColor:'#e5eaf2',paddingVertical:6,paddingHorizontal:2,justifyContent:'space-around'},tab:{flex:1,alignItems:'center',paddingVertical:5},tabActive:{backgroundColor:'#edf3ff',borderRadius:10},tabText:{fontSize:17,color:'#8391a7'},tabLabel:{fontSize:9,color:'#8391a7',marginTop:2},tabTextActive:{color:'#3268d5',fontWeight:'800'}
});