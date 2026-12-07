const express=require('express');
const {createProxyMiddleware}=require('http-proxy-middleware');
const path=require('path');
const app=express();
const routes=[
 ['/api/auth',process.env.AUTH_URL],
 ['/api/inventory',process.env.INVENTORY_URL],
 ['/api/loans',process.env.LOANS_URL],
 ['/api/audit',process.env.AUDIT_URL]
];
for(const [prefix,target] of routes){
 app.use(prefix,createProxyMiddleware({target,changeOrigin:true,pathRewrite:{[`^${prefix}`]:''},proxyTimeout:8000,timeout:8000,
  on:{error:(err,req,res)=>{if(!res.headersSent)res.status(503).json({error:'Servicio temporalmente no disponible',service:prefix.slice(5)});}}}));
}
app.use(express.static(path.join(__dirname,'public')));
app.get('/health',(req,res)=>res.json({status:'ok',service:'gateway'}));
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.listen(process.env.PORT||3000,()=>console.log('API Gateway listo en puerto '+(process.env.PORT||3000)));
