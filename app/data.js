export const CATEGORIES = [
 ['Housing','#3b6651','H'],['Utilities','#83a18b','U'],['Groceries','#a4b57c','G'],['Dining','#d99553','D'],['Transport','#789ba4','T'],['Family & health','#b3a1be','F'],['Lifestyle','#c5aa80','L'],['Home & pets','#a48272','P']
].map(([name,colour,icon])=>({name,colour,icon}));
export const RECURRING = [{name:'Netflix',amount:15.49,day:8},{name:'Spotify Family',amount:19.99,day:12},{name:'iCloud storage',amount:2.99,day:16},{name:'Neighborhood gym',amount:45,day:24}];
export function seedBudgets(){return Object.fromEntries(CATEGORIES.map((c,i)=>[c.name,[2200,350,800,350,400,1100,250,300][i]]));}
export function seedGoals(){return [{id:'g1',name:'A little more peace of mind',label:'Emergency fund',target:15000,saved:8250,monthly:450,icon:'☂'},{id:'g2',name:'Next stop: somewhere sunny',label:'Summer in Portugal',target:6000,saved:2400,monthly:300,icon:'☀'},{id:'g3',name:'Room for new memories',label:'Home refresh',target:3000,saved:975,monthly:150,icon:'⌂'}];}
export function seedBills(){return [{name:'Neighborhood gym',day:24,amount:45,category:'Lifestyle'},{name:'City electric',day:26,amount:94.60,category:'Utilities'},{name:'Internet · Oak Fiber',day:28,amount:65,category:'Utilities'},{name:'Rent · Maplewood',day:1,amount:2100,category:'Housing'}];}
export function seedTransactions(){
 const rows=[]; let id=0;
 for(let m=6;m<=11;m++){
 const month=`2026-${String(m).padStart(2,'0')}`;
 const add=(day,description,category,amount,type='expense',account='Joint checking')=>rows.push({id:`seed-${++id}`,date:`${month}-${String(day).padStart(2,'0')}`,description,category,amount:Math.round(amount*100)/100,type,account});
 add(1,'Sofia · Northstar Design','Income',4200,'income'); add(2,'Mateo · City Schools','Income',3350,'income'); add(15,'Freelance · Brand illustration','Income',m===11?650:450+m*25,'income');
 add(1,'Maplewood · Monthly rent','Housing',2100);add(4,'City water & waste','Utilities',72);add(6,'Mobile family plan','Utilities',85);
 add(3,'Little Oaks · Childcare','Family & health',680);add(10,'Oak Street Pharmacy','Family & health',32.5+m);add(17,'Family dental copay','Family & health',65);
 [3,7,12,18].forEach((d,i)=>add(d,['Whole Foods Market','Sunday farmers market','Trader Joe’s','Neighborhood grocer'][i],'Groceries',105+i*24+m*2));
 [5,9,14,20].forEach((d,i)=>add(d,['Café Juniper · Breakfast','La Mesa · Family dinner','Friday pizza night','Little Bird · Date night'][i],'Dining',m===11?[42.5,128.4,46.8,153.5][i]:30+i*17+m*2));
 add(4,'Metro · Monthly passes','Transport',120);add(13,'Shell · Fuel','Transport',48+m);add(19,'City parking','Transport',18);
 RECURRING.filter(r=>m!==11||r.day<=20).forEach(r=>add(r.day,r.name,'Lifestyle',r.amount));
 add(11,'Riverside Cinema','Lifestyle',38);add(7,'Paws & Claws · Dog food','Home & pets',64);add(16,'Home essentials · Target','Home & pets',42+m);
 if(m!==11){add(26,'City electric','Utilities',90+m);add(28,'Internet · Oak Fiber','Utilities',65);add(25,'Trader Joe’s · Weekly shop','Groceries',145);}
 add(21,'Green Corner · Houseplants & soil','Home & pets',27.5+m);add(23,'Corner bakery · Sourdough & pastries','Groceries',18.75);add(27,'City library · Printing & fines','Lifestyle',6.4);
 const oneOffs={6:[[9,'Riverside pool · Day passes','Lifestyle',24],[15,'Hardware store · Garden hose & tools','Home & pets',58.3],[22,'Anniversary flowers','Lifestyle',45]],7:[[8,'Beach day · Parking & snacks','Lifestyle',36.2],[18,'Farm stand · Peaches & corn','Groceries',29.4],[29,'Car wash & vacuum','Transport',16]],8:[[12,'Back-to-school supplies','Family & health',84.6],[19,'Kids’ new shoes','Family & health',72],[24,'Farmers market · Honey & jam','Groceries',22.8]],9:[[10,'Car service & inspection','Transport',189.5],[21,'Bookshop · Fall reading','Lifestyle',43.7],[27,'Museum family day','Lifestyle',38]],10:[[14,'Halloween costumes','Family & health',56.9],[24,'Pumpkin patch & cider','Groceries',31.5],[30,'Neighborhood bake sale','Dining',19.25]],11:[[6,'Thanksgiving market · Early order','Groceries',88.4],[13,'Winter tires fund · Deposit','Transport',150],[19,'Guest room linens','Home & pets',64.2]]};
 (oneOffs[m]||[]).forEach(([d,desc,cat,amt])=>add(d,desc,cat,amt));
 }
 return rows;
}
