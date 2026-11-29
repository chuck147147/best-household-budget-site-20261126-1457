import {RECURRING} from './data.js';
export const formatMoney=(value,decimals=0)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(value);
export const monthKey=date=>typeof date==='string'?date.slice(0,7):`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
export const transactionsInMonth=(rows,month)=>rows.filter(t=>monthKey(t.date)===month);
export const sumIncome=rows=>rows.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0);
export const sumExpenses=rows=>rows.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0);
export const spentByCategory=rows=>rows.filter(t=>t.type==='expense').reduce((a,t)=>(a[t.category]=(a[t.category]||0)+t.amount,a),{});
export const budgetStatus=(spent,budget)=>spent>budget?'Over':spent>=budget*.85?'Tight':'On track';
export const savingsRate=rows=>sumIncome(rows)?(sumIncome(rows)-sumExpenses(rows))/sumIncome(rows)*100:0;
export function shiftMonth(month,offset){const [y,m]=month.split('-').map(Number);return monthKey(new Date(y,m-1+offset,1));}
export function sixMonthCashflow(rows,month){return Array.from({length:6},(_,i)=>{const key=shiftMonth(month,i-5),ts=transactionsInMonth(rows,key);return {label:new Date(`${key}-01T12:00:00`).toLocaleDateString('en-US',{month:'short'}),income:sumIncome(ts),spent:sumExpenses(ts)};});}
export const daysInMonth=month=>new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate();
export const elapsedDay=month=>month==='2026-11'?20:month<'2026-11'?daysInMonth(month):1;
export function cumulativeDailySpend(rows,month){let sum=0;return Array.from({length:daysInMonth(month)},(_,i)=>{sum+=sumExpenses(rows.filter(t=>t.date===`${month}-${String(i+1).padStart(2,'0')}`));return sum;});}
export function goalProjection(goal,month='2026-11'){if(goal.saved>=goal.target)return 'Goal reached';if(goal.monthly<=0)return 'Set a contribution';const key=shiftMonth(month,Math.ceil((goal.target-goal.saved)/goal.monthly));return new Date(`${key}-01T12:00:00`).toLocaleDateString('en-US',{month:'short',year:'numeric'});}
export function computeInsights(state,month){const rows=transactionsInMonth(state.transactions,month),cats=spentByCategory(rows),prev=transactionsInMonth(state.transactions,shiftMonth(month,-1)),previous=spentByCategory(prev),total=sumExpenses(rows);const biggest=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0];const growing=Object.entries(cats).filter(([c])=>previous[c]>0).map(([c,v])=>[c,(v/previous[c]-1)*100]).sort((a,b)=>b[1]-a[1])[0];return {biggest:biggest?`${biggest[0]} makes up ${(biggest[1]/total*100).toFixed(0)}% of your spending.`:'Your spending story starts with your first transaction.',rate:savingsRate(rows),change:savingsRate(rows)-savingsRate(prev),subscriptions:sumExpenses(rows.filter(t=>RECURRING.some(r=>r.name===t.description))),growing:growing?`${growing[0]} ${growing[1]>=0?'grew':'fell'} ${Math.abs(growing[1]).toFixed(1)}% vs last month${growing[1]<0?' — your fastest relative change':''}.`:'Add another month to compare categories.',cut:(cats.Dining||0)*.15};}
