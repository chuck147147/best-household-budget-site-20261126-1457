import {seedTransactions,seedBudgets,seedGoals,seedBills} from './data.js';
const KEY='ledger-and-lark-v1';
const seed=()=>({transactions:seedTransactions(),budgets:seedBudgets(),goals:seedGoals(),bills:seedBills()});
export function saveState(state){localStorage.setItem(KEY,JSON.stringify(state));}
export function loadState(){try{const data=JSON.parse(localStorage.getItem(KEY));if(data&&Array.isArray(data.transactions)&&data.budgets&&Array.isArray(data.goals)&&Array.isArray(data.bills))return data;}catch{}const state=seed();saveState(state);return state;}
export function resetDemoData(){const state=seed();saveState(state);return state;}
export function generateId(){return globalThis.crypto?.randomUUID?.()||`local-${Date.now()}-${Math.random().toString(36).slice(2)}`;}
