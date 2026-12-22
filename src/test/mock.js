function __mockDay(n){var d=new Date(Date.now()+n*86400000);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var MOCK_D1=__mockDay(5),MOCK_D2=__mockDay(6);
(function(){
var DB=JSON.parse(localStorage.getItem('mockdb')||'null')||{users:[],profiles:[],admins:[],services:[
 {id:'cut',name:'Anas Special Cut',price:27,minutes:40,sort:1},{id:'mod',name:'Anas ModCut ✂️',price:30,minutes:30,sort:2},{id:'ah',name:'Anas After Hour Special',price:35,minutes:40,sort:5,request_only:true}],
 slots:[{id:1,day:MOCK_D1,time:'10:00:00',booked:false},{id:2,day:MOCK_D1,time:'10:40:00',booked:false},{id:3,day:MOCK_D2,time:'12:00:00',booked:false}],bookings:[],reviews:[],messages:[],shop_settings:[{id:1,address:'',note:'',cancel_hours:12,stamps_needed:10,stamp_reward:'5 € Rabatt',week_template:null}],gallery:[],seq:100};
function save(){localStorage.setItem('mockdb',JSON.stringify(DB))}
var sess=JSON.parse(localStorage.getItem('mocksess')||'null'),cbs=[];
function uid(){return sess&&sess.user.id}
function isAdmin(){return DB.admins.indexOf(uid())>-1}
function E(m){return {data:null,error:{message:m}}}
function Q(t){this.t=t;this.f=[];this.op='select';this.one=0}
Q.prototype.select=function(){return this};Q.prototype.limit=function(){return this};Q.prototype.order=function(){return this};
Q.prototype.eq=function(c,v){this.f.push(function(r){return r[c]===v});return this};
Q.prototype.gte=function(c,v){this.f.push(function(r){return r[c]>=v});return this};
Q.prototype.lt=function(c,v){this.f.push(function(r){return r[c]<v});return this};
Q.prototype.in=function(c,v){this.f.push(function(r){return v.indexOf(r[c])>-1});return this};
Q.prototype.maybeSingle=function(){this.one=1;return this};
Q.prototype.insert=function(o){this.op='insert';this.o=o;return this};
Q.prototype.upsert=function(o){this.op='upsert';this.o=o;return this};
Q.prototype.update=function(o){this.op='update';this.o=o;return this};
Q.prototype.delete=function(){this.op='delete';return this};
Q.prototype.then=function(res,rej){return Promise.resolve(this.run()).then(res,rej)};
Q.prototype.run=function(){
 var t=this.t,f=this.f;if(!DB[t])DB[t]=[];var rows=DB[t].filter(function(r){return f.every(function(fn){return fn(r)})});
 var u=uid();
 if(this.op==='select'){
  if(t==='profiles')rows=rows.filter(function(r){return r.id===u||isAdmin()});
  if(t==='bookings')rows=rows.filter(function(r){return r.user_id===u||isAdmin()}).map(function(b){var o=Object.assign({},b);o.slots=DB.slots.find(function(s){return s.id===b.slot_id});o.profiles=DB.profiles.find(function(p){return p.id===b.user_id});return o});
  if(t==='messages')rows=rows.filter(function(r){return r.customer_id===u||isAdmin()}).map(function(m){var o=Object.assign({},m);o.profiles=DB.profiles.find(function(p){return p.id===m.customer_id});return o});
  if(t==='reviews')rows=rows.filter(function(r){return r.approved||r.user_id===u||isAdmin()});
  if(t==='waitlist')rows=rows.filter(function(r){return r.user_id===u||isAdmin()}).map(function(w){var o=Object.assign({},w);o.profiles=DB.profiles.find(function(p){return p.id===w.user_id});return o});
  rows=JSON.parse(JSON.stringify(rows));
  return {data:this.one?(rows[0]||null):rows,error:null};
 }
 if(this.op==='insert'&&t==='reviews'){
  if(!u)return E('rls');if(!DB.bookings.some(function(b){var sl=DB.slots.find(function(x){return x.id===b.slot_id});return b.user_id===u&&new Date(sl.day+'T'+sl.time).getTime()+b.minutes*60000<=Date.now()}))return E('no_past_booking');if(DB.reviews.some(function(r){return r.user_id===u}))return E('duplicate key value violates unique constraint "reviews_user_id_key"');
  var p=DB.profiles.find(function(p){return p.id===u});DB.reviews.push({id:++DB.seq,user_id:u,name:p.name,stars:this.o.stars,text:this.o.text,approved:true,created_at:new Date().toISOString()});save();return {data:null,error:null};
 }
 if(this.op==='insert'&&t==='waitlist'){if(!u)return E('rls');if(DB.waitlist.some(function(w){return w.user_id===u&&w.day===this.o.day},this))return E('duplicate key value violates unique constraint');DB.waitlist.push({id:++DB.seq,user_id:u,day:this.o.day,created_at:new Date().toISOString()});save();return {data:null,error:null}}
 if(this.op==='insert'&&t==='messages'){var o=this.o;if(!u)return E('rls');
  if(!((o.customer_id===u&&!o.from_admin)||(isAdmin()&&o.from_admin)))return E('new row violates row-level security policy');
  DB.messages.push({id:++DB.seq,customer_id:o.customer_id,from_admin:!!o.from_admin,body:o.body,created_at:new Date().toISOString(),read_at:null});save();return {data:null,error:null}}
 if(this.op==='insert'&&['services','gallery','slots'].indexOf(t)>-1){if(!isAdmin())return E('new row violates row-level security policy');[].concat(this.o).forEach(function(o){var r=Object.assign({},o);if(t!=='services')r.id=++DB.seq;if(t==='slots'){r.time=r.time.length===5?r.time+':00':r.time;r.booked=false}DB[t].push(r)});save();return {data:null,error:null}}
 if(this.op==='upsert'&&t==='slots'){if(!isAdmin())return E('rls');this.o.forEach(function(o){if(!DB.slots.some(function(s){return s.day===o.day&&s.time.slice(0,5)===o.time}))DB.slots.push({id:++DB.seq,day:o.day,time:o.time+':00',booked:false})});save();return {data:null,error:null}}
 if(this.op==='update'){if(!isAdmin()&&!(t==='profiles'&&rows.every(function(r){return r.id===u})))return {data:null,error:null};var o=this.o;rows.forEach(function(r){Object.assign(r,o)});save();return {data:null,error:null}}
 if(this.op==='delete'){var del=rows.filter(function(r){return isAdmin()||((t==='reviews'||t==='waitlist')&&r.user_id===u)});DB[t]=DB[t].filter(function(r){return del.indexOf(r)<0});save();return {data:null,error:null}}
 return E('unsupported');
};
function rpc(n,a){
 var u=uid();
 if(n==='owner_profile'){var p=DB.profiles.find(function(p){return p.id===DB.admins[0]});return Promise.resolve({data:p?[{id:p.id,name:p.name,avatar_v:p.avatar_v||null}]:[],error:null})}
 if(n==='member_count')return Promise.resolve({data:DB.profiles.filter(function(p){return DB.admins.indexOf(p.id)<0}).length,error:null});
 if(n==='save_push_subscription'||n==='delete_push_subscription'||n==='push_test'){window.__pushCalls=(window.__pushCalls||[]).concat([n+':'+(a&&a.p_endpoint||'')]);return Promise.resolve({data:null,error:null})}
 if(n==='admin_set_password'){if(!isAdmin())return Promise.resolve(E('forbidden'));if(DB.admins.indexOf(a.p_user)>-1)return Promise.resolve(E('not_for_admins'));var u2=DB.users.find(function(x){return x.id===a.p_user});if(!u2)return Promise.resolve(E('not_found'));u2.pw=a.p_password;u2.temp_pw=true;save();return Promise.resolve({data:null,error:null})}
 if(n==='admin_set_discount'){if(!isAdmin())return Promise.resolve(E('forbidden'));var bd=DB.bookings.find(function(x){return x.id===a.p_id});if(!bd)return Promise.resolve(E('not_found'));bd.paid=a.p_amount;bd.discount_note=a.p_amount==null?null:(a.p_note||null);save();return Promise.resolve({data:null,error:null})}
 if(n==='admin_calendar_token'){if(!isAdmin())return Promise.resolve(E('forbidden'));if(!DB.calTok||a.p_new)DB.calTok='tok'+Math.random().toString(36).slice(2);save();return Promise.resolve({data:DB.calTok,error:null})}
 if(n==='phone_available'){return Promise.resolve({data:a.p_phone!=='+491605550123',error:null})}
 if(n==='admin_set_paid'){if(!isAdmin())return Promise.resolve(E('forbidden'));var bk=DB.bookings.find(function(x){return x.id===a.p_id});if(!bk)return Promise.resolve(E('not_found'));bk.paid=a.p_amount;save();return Promise.resolve({data:null,error:null})}
 if(n==='admin_book'){if(!isAdmin())return Promise.resolve(E('forbidden'));var sv=DB.services.find(function(x){return x.id===a.p_service});
  var sl=DB.slots.find(function(x){return x.day===a.p_day&&x.time.slice(0,5)===a.p_time});
  if(sl&&sl.booked)return Promise.resolve(E('slot_taken'));
  if(!sl){sl={id:++DB.seq,day:a.p_day,time:a.p_time+':00',booked:true};DB.slots.push(sl)}else sl.booked=true;
  DB.bookings.push({id:++DB.seq,slot_id:sl.id,user_id:a.p_user,service:sv.name,price:sv.price,minutes:sv.minutes});save();return Promise.resolve({data:DB.seq,error:null})}
 if(n==='is_admin')return Promise.resolve({data:isAdmin(),error:null});
 if(!u)return Promise.resolve(E('not_logged_in'));
 if(n==='mark_read'){DB.messages.forEach(function(m){if(isAdmin()?(m.customer_id===a.p_customer&&!m.from_admin):(m.customer_id===u&&m.from_admin))m.read_at=m.read_at||new Date().toISOString()});save();return Promise.resolve({data:null,error:null})}
 if(n==='book_slot'){var s=DB.slots.find(function(x){return x.id===a.p_slot}),sv=DB.services.find(function(x){return x.id===a.p_service});
  if(s.booked)return Promise.resolve(E('slot_taken'));
  if(DB.bookings.filter(function(b){var sl=DB.slots.find(function(x){return x.id===b.slot_id});return b.user_id===u&&sl&&new Date(sl.day+'T'+sl.time).getTime()>Date.now()}).length>=2)return Promise.resolve(E('too_many'));
  s.booked=true;DB.bookings.push({id:++DB.seq,slot_id:s.id,user_id:u,service:sv.name,price:sv.price,minutes:sv.minutes});save();return Promise.resolve({data:DB.seq,error:null})}
 if(n==='cancel_booking'){var b=DB.bookings.find(function(x){return x.id===a.p_id});if(b.user_id!==u&&!isAdmin())return Promise.resolve(E('forbidden'));
  DB.bookings=DB.bookings.filter(function(x){return x!==b});DB.slots.find(function(s){return s.id===b.slot_id}).booked=false;save();return Promise.resolve({data:null,error:null})}
 if(n==='delete_my_account'){DB.bookings.filter(function(b){return b.user_id===u}).forEach(function(b){DB.slots.find(function(s){return s.id===b.slot_id}).booked=false});
  ['bookings','reviews'].forEach(function(t){DB[t]=DB[t].filter(function(r){return r.user_id!==u})});DB.profiles=DB.profiles.filter(function(p){return p.id!==u});DB.users=DB.users.filter(function(x){return x.id!==u});save();return Promise.resolve({data:null,error:null})}
}
function setS(s,ev){sess=s;localStorage.setItem('mocksess',JSON.stringify(s));cbs.forEach(function(c){c(ev,s)})}
window.supabase={createClient:function(){return {
 from:function(t){return new Q(t)},rpc:rpc,
 storage:{from:function(bk){if(bk==='gallery')return {upload:function(path){window.__galUp=(window.__galUp||0)+1;return Promise.resolve({data:{path:path},error:null})},remove:function(){return Promise.resolve({data:[],error:null})}};return {upload:function(){window.__uploads=(window.__uploads||0)+1;return Promise.resolve({data:{},error:null})},remove:function(){return Promise.resolve({data:[],error:null})}}}},
 channel:function(){var c={on:function(){return c},subscribe:function(){return c}};return c},removeChannel:function(){},
 auth:{
  getSession:function(){return Promise.resolve({data:{session:sess}})},
  onAuthStateChange:function(c){cbs.push(c);return {data:{subscription:{unsubscribe:function(){}}}}},
  signUp:function(o){if(DB.users.some(function(x){return x.email===o.email}))return Promise.resolve(E('User already registered'));
   var id='u'+(++DB.seq);DB.users.push({id:id,email:o.email,pw:o.password});DB.profiles.push({id:id,name:o.options.data.name,phone:o.options.data.phone,email:o.email,created_at:new Date().toISOString(),notify_slots:true});
   if(DB.users.length===1)DB.admins.push(id);if(localStorage.getItem('mock_confirm')==='1'&&DB.users.length>1){DB.users[DB.users.length-1].unconfirmed=true;save();return Promise.resolve({data:{user:{id:id,identities:[{}]},session:null},error:null})}save();var s={user:{id:id,email:o.email}};setS(s,'SIGNED_IN');return Promise.resolve({data:{user:{id:id,identities:[{}]},session:s},error:null})},
  verifyOtp:function(o){var x=DB.users.find(function(u){return u.email===o.email});if(!x||o.token!=='123456')return Promise.resolve(E('Token has expired or is invalid'));x.unconfirmed=false;save();var s={user:{id:x.id,email:x.email,user_metadata:{}}};setS(s,'SIGNED_IN');return Promise.resolve({data:{session:s,user:s.user},error:null})},
  resend:function(){window.__resent=(window.__resent||0)+1;return Promise.resolve({data:{},error:null})},
  signInWithPassword:function(o){var x=DB.users.find(function(x){return x.email===o.email&&x.pw===o.password});if(!x)return Promise.resolve(E('Invalid login credentials'));if(x.unconfirmed)return Promise.resolve(E('Email not confirmed'));
   var s={user:{id:x.id,email:x.email,user_metadata:{temp_pw:!!x.temp_pw}}};setS(s,'SIGNED_IN');return Promise.resolve({data:{session:s},error:null})},
  signOut:function(){setS(null,'SIGNED_OUT');return Promise.resolve({error:null})},
  resetPasswordForEmail:function(){return Promise.resolve({error:null})},
  updateUser:function(o){var ss=JSON.parse(localStorage.getItem('mocksess')||'null');var x=ss&&DB.users.find(function(y){return y.id===ss.user.id});if(x&&o&&o.password){x.pw=o.password;x.temp_pw=false;save()}return Promise.resolve({data:{user:ss?Object.assign({},ss.user,{user_metadata:{temp_pw:false}}):null},error:null})}
 }}}};
})();
