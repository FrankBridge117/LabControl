const express=require('express'),pg=require('pg'),jwt=require('jsonwebtoken'),bcrypt=require('bcryptjs');
const {Pool}=pg;
const app=express(); app.use(express.json({limit:'1mb'}));
// Express 4 no captura automáticamente rechazos de promesas en handlers async.
const wrapAsync=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
for(const method of ['get','post','patch','put','delete']){
 const original=app[method].bind(app);
 app[method]=(...args)=>{const index=args.length-1;if(typeof args[index]==='function')args[index]=wrapAsync(args[index]);return original(...args);};
}
const pool=new Pool({connectionString:process.env.DATABASE_URL});
const S=process.env.SERVICE, SECRET=process.env.JWT_SECRET||'dev_secret_change_me';
const roles={student:'Alumno',teacher:'Docente',attendant:'Encargado',admin:'Administrador',supervisor:'Supervisor'};
const q=(sql,args=[])=>pool.query(sql,args);
function auth(req,res,next){
 const h=req.headers.authorization||'',token=h.startsWith('Bearer ')?h.slice(7):'';
 try{req.user=jwt.verify(token,SECRET);next()}catch(e){res.status(401).json({error:'Sesión no válida o expirada'});}
}
function allow(...r){return (req,res,next)=>r.includes(req.user.role)?next():res.status(403).json({error:'No tienes permisos para realizar esta operación'});}
async function event(user,action,type,id,details=''){
 try{await fetch((process.env.AUDIT_URL||'http://audit-service:3004')+'/events',{method:'POST',headers:{'content-type':'application/json','x-internal-key':SECRET},body:JSON.stringify({actor_id:user?.id||null,actor_name:user?.name||'Sistema',action,entity_type:type,entity_id:String(id||''),details})});}catch(e){console.error('Auditoría no disponible:',e.message);}
}
async function seed(){
 const count=await q('SELECT COUNT(*)::int n FROM users');
 if(S==='auth' && count.rows[0].n===0){
  const pass=await bcrypt.hash('LabControl2026!',10);
  const users=[
   ['Francisco de Jesús Pincle Puente','2023211850','student','Ingeniería en Sistemas Computacionales',''],
   ['Abril Cruz Ramírez','2023211950','student','Ingeniería en Sistemas Computacionales',''],
   ['Luis Fernando Pérez Acuautla','2023211308','student','Ingeniería en Sistemas Computacionales',''],
   ['Daen Sánchez Marín','2023211576','student','Ingeniería en Sistemas Computacionales',''],
   ['Pedro Jair Suárez Flores','2023211504','student','Ingeniería en Sistemas Computacionales',''],
   ['Rogelio Reyes Reyes','rogelio.reyes','teacher','','Mtro. Ciencias de la Computación'],
   ['Sthefany Villarreal Jiménez','sthefany.villarreal','teacher','','Mtra. Ciencias de la Computación'],
   ['José de Jesús Olivera Tenorio','jose.olivera','teacher','','Ing. Redes'],
   ['Cinthia Jiménez Morlán','cinthia.jimenez','teacher','','Pedagogía'],
   ['Juan Carlos Martínez Torres','juan.martinez','teacher','','Mtro. Ciencias de la Computación'],
   ['Maribel Arriaga Ortiz','maribel.arriaga','teacher','','Psicología'],
   ['Encargado de Laboratorio','encargado','attendant','',''],
   ['Administrador LabControl','admin','admin','',''],
   ['Supervisor Institucional','supervisor','supervisor','','']
  ];
  for(const u of users){
   const username=u[2]==='student'?u[1]:u[1];
   await q('INSERT INTO users(full_name,username,password_hash,role,student_id,career,title) VALUES($1,$2,$3,$4,$5,$6,$7)',
    [u[0],username,pass,u[2],u[2]==='student'?u[1]:null,u[3],u[4]]);
  }
 }
 const ic=await q('SELECT COUNT(*)::int n FROM items');
 if(S==='inventory' && ic.rows[0].n===0){
  const items=[
   ['LAP-001','Laptop Dell Latitude','Cómputo','Dell','Latitude 5420','DL5420-001','Laboratorio de Cómputo 1','AVAILABLE','Bueno'],
   ['LAP-002','Laptop Lenovo ThinkPad','Cómputo','Lenovo','ThinkPad E14','LN-E14-002','Laboratorio de Cómputo 1','AVAILABLE','Bueno'],
   ['PRO-001','Proyector Epson','Proyección','Epson','PowerLite X49','EP-X49-001','Audiovisual','AVAILABLE','Bueno'],
   ['HDM-001','Cable HDMI 2 m','Cables','Genérico','HDMI 2m','HDMI-001','Almacén','AVAILABLE','Bueno'],
   ['VGA-001','Cable VGA 6 m','Cables','Genérico','VGA 6m','VGA-001','Almacén','AVAILABLE','Bueno'],
   ['RTR-001','Router inalámbrico','Redes','TP-Link','Archer C6','TPL-C6-001','Laboratorio de Redes','AVAILABLE','Bueno'],
   ['IMP-001','Impresora multifuncional','Impresión','HP','LaserJet Pro','HP-LJ-001','Laboratorio 2','MAINTENANCE','En mantenimiento'],
   ['HER-001','Kit de herramientas','Herramientas','Truper','Kit 32 piezas','TR-032-001','Almacén','AVAILABLE','Bueno'],
   ['CON-001','Extensión eléctrica 6 m','Conexiones','Genérico','6 metros','EXT-006-001','Almacén','DAMAGED','Dañado']
  ];
  for(const i of items)await q('INSERT INTO items(code,name,category,brand,model,serial_number,location,status,condition) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',i);
 }
}
app.get('/health',async(req,res)=>{try{await q('SELECT 1');res.json({status:'ok',service:S,database:'connected'});}catch(e){console.error('Health check failed:',e.message);res.status(503).json({status:'degraded',service:S,database:'unavailable'});}});
if(S==='auth'){
 app.post('/login',async(req,res)=>{
  try{
   const {username,password}=req.body||{}; if(!username||!password)return res.status(400).json({error:'Ingresa usuario y contraseña'});
   const r=await q('SELECT * FROM users WHERE username=$1 AND active=true',[String(username).trim()]);
   if(!r.rowCount||!await bcrypt.compare(password,r.rows[0].password_hash))return res.status(401).json({error:'Credenciales incorrectas'});
   const u=r.rows[0],token=jwt.sign({id:u.id,name:u.full_name,username:u.username,role:u.role,student_id:u.student_id},SECRET,{expiresIn:'8h'});
   res.json({token,user:{id:u.id,name:u.full_name,username:u.username,role:u.role,role_name:roles[u.role],student_id:u.student_id,career:u.career,title:u.title}});
  }catch(e){console.error(e);res.status(500).json({error:'No fue posible iniciar sesión'});}
 });
 app.get('/users',auth,allow('admin','supervisor'),async(req,res)=>{const r=await q('SELECT id,full_name,username,role,student_id,career,title,active,created_at FROM users ORDER BY role,full_name');res.json(r.rows)});
 app.post('/users',auth,allow('admin'),async(req,res)=>{
  try{const {full_name,username,password,role,student_id,career,title}=req.body;if(!full_name||!username||!password||!['student','teacher','attendant','admin','supervisor'].includes(role))return res.status(400).json({error:'Completa nombre, usuario, contraseña y rol válido'});
   const hash=await bcrypt.hash(password,10),r=await q('INSERT INTO users(full_name,username,password_hash,role,student_id,career,title) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,full_name,username,role,student_id,career,title',[full_name,username,hash,role,student_id||null,career||'',title||'']);
   await event(req.user,'Usuario registrado','Usuario',r.rows[0].id,full_name);res.status(201).json(r.rows[0]);
  }catch(e){res.status(e.code==='23505'?409:500).json({error:e.code==='23505'?'El usuario o matrícula ya existe':'No se pudo registrar el usuario'});}
 });
}
if(S==='inventory'){
 app.get('/items',auth,async(req,res)=>{const {search='',status='',category=''}=req.query;const r=await q(`SELECT * FROM items WHERE ($1='' OR name ILIKE '%'||$1||'%' OR code ILIKE '%'||$1||'%' OR category ILIKE '%'||$1||'%') AND ($2='' OR status=$2) AND ($3='' OR category=$3) ORDER BY id DESC`,[search,status,category]);res.json(r.rows)});
 app.post('/items',auth,allow('admin','attendant'),async(req,res)=>{
  try{const {code,name,category,brand='',model='',serial_number='',location='Laboratorio 1',condition='Bueno',notes=''}=req.body;if(!code||!name||!category)return res.status(400).json({error:'Código, nombre y categoría son obligatorios'});
   const r=await q('INSERT INTO items(code,name,category,brand,model,serial_number,location,condition,notes) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',[code,name,category,brand,model,serial_number,location,condition,notes]);await event(req.user,'Equipo registrado','Equipo',r.rows[0].id,name);res.status(201).json(r.rows[0]);
  }catch(e){res.status(e.code==='23505'?409:500).json({error:e.code==='23505'?'El código de equipo ya existe':'No se pudo registrar el equipo'});}
 });
 app.patch('/items/:id',auth,allow('admin','attendant'),async(req,res)=>{
  const {status,condition,location,notes}=req.body;
  if(status&&!['AVAILABLE','DAMAGED','MAINTENANCE','LOST'].includes(status))return res.status(400).json({error:'Estado no permitido para edición manual'});
  const r=await q("UPDATE items SET status=COALESCE($1,status),condition=COALESCE($2,condition),location=COALESCE($3,location),notes=COALESCE($4,notes) WHERE id=$5 AND (status NOT IN ('RESERVED','LOANED') OR $1 IS NULL) RETURNING *",[status||null,condition||null,location||null,notes||null,req.params.id]);
  if(!r.rowCount)return res.status(409).json({error:'Equipo no encontrado o reservado/en préstamo; no se puede cambiar su estado manualmente'});await event(req.user,'Equipo actualizado','Equipo',req.params.id,r.rows[0].name);res.json(r.rows[0]);
 });
 app.post('/items/:id/status',auth,allow('admin','attendant'),async(req,res)=>{
  const {status,condition=''}=req.body;if(!['AVAILABLE','DAMAGED','MAINTENANCE','LOST'].includes(status))return res.status(400).json({error:'Estado inválido'});
  const r=await q("UPDATE items SET status=$1,condition=COALESCE(NULLIF($2,''),condition) WHERE id=$3 AND status NOT IN ('LOANED','RESERVED') RETURNING *",[status,condition,req.params.id]);
  if(!r.rowCount)return res.status(409).json({error:'Equipo no encontrado o reservado/en préstamo'});await event(req.user,'Estado de equipo: '+status,'Equipo',req.params.id,'');res.json(r.rows[0]);
 });
 app.post('/items/:id/reserve',async(req,res)=>{if(req.headers['x-internal-key']!==SECRET)return res.sendStatus(403);const r=await q("UPDATE items SET status='RESERVED' WHERE id=$1 AND status='AVAILABLE' RETURNING *",[req.params.id]);if(!r.rowCount)return res.status(409).json({error:'El equipo ya no está disponible'});res.json(r.rows[0])});
 app.post('/items/:id/state',async(req,res)=>{if(req.headers['x-internal-key']!==SECRET)return res.sendStatus(403);const {status}=req.body||{};if(!['AVAILABLE','RESERVED','LOANED','DAMAGED','MAINTENANCE','LOST'].includes(status))return res.status(400).json({error:'Estado de inventario inválido'});const r=await q('UPDATE items SET status=$1 WHERE id=$2 RETURNING *',[status,req.params.id]);if(!r.rowCount)return res.status(404).json({error:'Equipo no encontrado'});res.json(r.rows[0])});
}
if(S==='loans'){
 app.get('/loans',auth,async(req,res)=>{
  let sql=`SELECT l.*,i.code item_code,i.name item_name,i.category,u.full_name student_name,u.student_id,t.full_name teacher_name,a.full_name attendant_name,rv.full_name reviewer_name FROM loans l JOIN items i ON i.id=l.item_id JOIN users u ON u.id=l.student_id LEFT JOIN users t ON t.id=l.teacher_id LEFT JOIN users a ON a.id=l.attendant_id LEFT JOIN users rv ON rv.id=l.reviewer_id`;
  const args=[];if(req.user.role==='student'){args.push(req.user.id);sql+=' WHERE l.student_id=$1';}else if(req.user.role==='teacher'){args.push(req.user.id);sql+=" WHERE (l.reviewer_id=$1 OR l.teacher_id=$1)";}
  sql+=' ORDER BY l.requested_at DESC';const r=await q(sql,args);res.json(r.rows);
 });
 app.post('/loans',auth,allow('student'),async(req,res)=>{
  try{const {item_id,due_at,purpose}=req.body;if(!item_id||!due_at||!purpose)return res.status(400).json({error:'Equipo, fecha de devolución y motivo son obligatorios'});
   if(new Date(due_at+'T23:59:59')<new Date())return res.status(400).json({error:'La fecha de devolución debe ser futura'});
   const reviewer=await q("SELECT u.id FROM users u LEFT JOIN (SELECT reviewer_id,COUNT(*) FILTER (WHERE status='REQUESTED') pending FROM loans GROUP BY reviewer_id) p ON p.reviewer_id=u.id WHERE u.role='teacher' AND u.active=true ORDER BY COALESCE(p.pending,0),u.id LIMIT 1");
   if(!reviewer.rowCount)return res.status(503).json({error:'No hay docentes activos disponibles para recibir solicitudes. Contacta al administrador.'});
   const reserve=await fetch(process.env.INVENTORY_URL+'/items/'+item_id+'/reserve',{method:'POST',headers:{'content-type':'application/json','x-internal-key':SECRET},body:'{}'});if(!reserve.ok){const x=await reserve.json().catch(()=>({}));return res.status(409).json({error:x.error||'Equipo no disponible'});}
   let r;try{r=await q("INSERT INTO loans(item_id,student_id,reviewer_id,due_at,purpose) VALUES($1,$2,$3,$4,$5) RETURNING *",[item_id,req.user.id,reviewer.rows[0].id,due_at,purpose]);}catch(dbErr){await fetch(process.env.INVENTORY_URL+'/items/'+item_id+'/state',{method:'POST',headers:{'content-type':'application/json','x-internal-key':SECRET},body:JSON.stringify({status:'AVAILABLE'})}).catch(()=>{});throw dbErr;}await event(req.user,'Solicitud de préstamo creada y asignada','Préstamo',r.rows[0].id,'Equipo '+item_id+' · Docente responsable '+reviewer.rows[0].id);res.status(201).json(r.rows[0]);
  }catch(e){console.error(e);res.status(500).json({error:'No se pudo crear la solicitud'});}
 });
 app.patch('/loans/:id/action',auth,async(req,res)=>{
  const client=await pool.connect();let inventoryChanged=false,previousItemState=null,itemId=null;
  try{
   await client.query('BEGIN');
   const r0=await client.query('SELECT * FROM loans WHERE id=$1 FOR UPDATE',[req.params.id]);
   if(!r0.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'Solicitud no encontrada'});}
   const l=r0.rows[0];itemId=l.item_id;
   const {action,note='',condition=''}=req.body||{};let sql,args,next,itemState;
   if(action==='approve'&&req.user.role==='teacher'&&l.reviewer_id===req.user.id&&l.status==='REQUESTED'){
    sql="UPDATE loans SET status='APPROVED',teacher_id=$1,teacher_note=$2 WHERE id=$3 RETURNING *";args=[req.user.id,String(note).slice(0,2000),l.id];next='APPROVED';itemState='RESERVED';
   }else if(action==='reject'&&req.user.role==='teacher'&&l.reviewer_id===req.user.id&&l.status==='REQUESTED'){
    sql="UPDATE loans SET status='REJECTED',teacher_id=$1,teacher_note=$2 WHERE id=$3 RETURNING *";args=[req.user.id,String(note).slice(0,2000),l.id];next='REJECTED';itemState='AVAILABLE';
   }else if(action==='deliver'&&['attendant','admin'].includes(req.user.role)&&l.status==='APPROVED'){
    sql="UPDATE loans SET status='DELIVERED',attendant_id=$1,delivery_condition=$2 WHERE id=$3 RETURNING *";args=[req.user.id,condition||'Bueno',l.id];next='DELIVERED';itemState='LOANED';
   }else if(action==='return'&&['attendant','admin'].includes(req.user.role)&&l.status==='DELIVERED'){
    const damaged=/dañ|roto|incompleto/i.test(condition);sql="UPDATE loans SET status='RETURNED',return_condition=$1,returned_at=NOW(),attendant_id=$2 WHERE id=$3 RETURNING *";args=[condition||'Bueno',req.user.id,l.id];next='RETURNED';itemState=damaged?'DAMAGED':'AVAILABLE';
   }else{await client.query('ROLLBACK');return res.status(403).json({error:'La acción no está permitida para tu rol, asignación o estado actual'});}
   previousItemState=l.status==='DELIVERED'?'LOANED':'RESERVED';
   const stateResponse=await fetch(process.env.INVENTORY_URL+'/items/'+l.item_id+'/state',{method:'POST',headers:{'content-type':'application/json','x-internal-key':SECRET},body:JSON.stringify({status:itemState})}).catch(()=>null);
   if(!stateResponse||!stateResponse.ok){await client.query('ROLLBACK');return res.status(503).json({error:'No se pudo actualizar el inventario. No se modificó la solicitud; inténtalo nuevamente.'});}
   inventoryChanged=true;
   const updated=await client.query(sql,args);await client.query('COMMIT');
   await event(req.user,'Préstamo '+action,'Préstamo',l.id,'Estado de solicitud: '+next+' · Estado de equipo: '+itemState);
   res.json(updated.rows[0]);
  }catch(e){try{await client.query('ROLLBACK')}catch{}
   if(inventoryChanged&&itemId&&previousItemState){await fetch(process.env.INVENTORY_URL+'/items/'+itemId+'/state',{method:'POST',headers:{'content-type':'application/json','x-internal-key':SECRET},body:JSON.stringify({status:previousItemState})}).catch(()=>{});}
   throw e;
  }finally{client.release();}
 });
 app.post('/loans/incidents',auth,allow('attendant','admin'),async(req,res)=>{
  const {item_id,kind,description}=req.body;if(!item_id||!kind||!description)return res.status(400).json({error:'Completa equipo, tipo y descripción'});
  const r=await q('INSERT INTO incidents(item_id,reporter_id,kind,description) VALUES($1,$2,$3,$4) RETURNING *',[item_id,req.user.id,kind,description]);
  if(kind.toUpperCase().includes('DAÑ')||kind.toUpperCase().includes('EXTR')||kind.toUpperCase().includes('PERD'))await fetch(process.env.INVENTORY_URL+'/items/'+item_id+'/status',{method:'POST',headers:{'content-type':'application/json','authorization':req.headers.authorization},body:JSON.stringify({status:kind.toUpperCase().includes('EXTR')||kind.toUpperCase().includes('PERD')?'LOST':'DAMAGED'})});
  await event(req.user,'Incidencia registrada','Incidencia',r.rows[0].id,description);res.status(201).json(r.rows[0]);
 });
 app.get('/loans/incidents',auth,allow('admin','attendant','supervisor'),async(req,res)=>{const r=await q('SELECT x.*,i.name item_name,u.full_name reporter FROM incidents x LEFT JOIN items i ON i.id=x.item_id LEFT JOIN users u ON u.id=x.reporter_id ORDER BY x.created_at DESC');res.json(r.rows)});
}
if(S==='audit'){
 app.post('/events',async(req,res)=>{if(req.headers['x-internal-key']!==SECRET)return res.sendStatus(403);const {actor_id,actor_name,action,entity_type,entity_id,details}=req.body;await q('INSERT INTO events(actor_id,actor_name,action,entity_type,entity_id,details) VALUES($1,$2,$3,$4,$5,$6)',[actor_id||null,actor_name||'Sistema',action,entity_type,entity_id||'',details||'']);res.sendStatus(201)});
 app.get('/events',auth,allow('admin','attendant','supervisor'),async(req,res)=>{const r=await q('SELECT * FROM events ORDER BY created_at DESC LIMIT 200');res.json(r.rows)});
}
app.use((err,req,res,next)=>{console.error(`[${S}] ${req.method} ${req.originalUrl}:`,err);if(!res.headersSent)res.status(500).json({error:'Error interno del servicio. La operación no pudo completarse.',service:S});});

(async()=>{try{let ready=false;for(let attempt=1;attempt<=20;attempt++){try{await q('SELECT 1');ready=true;break;}catch(e){console.error(`[${S}] PostgreSQL no disponible (${attempt}/20): ${e.message}`);await new Promise(r=>setTimeout(r,2000));}}if(!ready)throw new Error('PostgreSQL no respondió después de 40 segundos');if(S==='loans'){await q('ALTER TABLE loans ADD COLUMN IF NOT EXISTS reviewer_id INTEGER REFERENCES users(id)');await q('CREATE INDEX IF NOT EXISTS loans_reviewer_status_idx ON loans(reviewer_id,status)');await q("UPDATE loans SET reviewer_id=(SELECT id FROM users WHERE role='teacher' AND active=true ORDER BY id LIMIT 1) WHERE reviewer_id IS NULL AND status='REQUESTED'");}await seed();app.listen(process.env.PORT||3001,'0.0.0.0',()=>console.log(S+' service listening'));}catch(e){console.error('Startup error',e);process.exit(1)}})();
