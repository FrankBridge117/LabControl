const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const app = express();
const PORT = Number(process.env.PORT || 3000);
const services = {
  auth: process.env.AUTH_URL || 'http://auth-service:3001',
  inventory: process.env.INVENTORY_URL || 'http://inventory-service:3002',
  loans: process.env.LOANS_URL || 'http://loan-service:3003',
  audit: process.env.AUDIT_URL || 'http://audit-service:3004'
};
function proxy(prefix, target, backendPrefix = '') {
  app.use(prefix, createProxyMiddleware({
    target, changeOrigin: true,
    // Express strips the mounted prefix from req.url; restore the backend route.
    pathRewrite: incomingPath => `${backendPrefix}${incomingPath === '/' ? '' : incomingPath}` || '/',
    proxyTimeout: 10000, timeout: 10000,
    on: { error: (err, req, res) => {
      console.error(`[gateway] ${prefix} -> ${target}: ${err.message}`);
      if (!res.headersSent) {
        res.writeHead(503, {'content-type':'application/json; charset=utf-8'});
        res.end(JSON.stringify({error:`El servicio ${prefix.replace('/api/','')} no está disponible temporalmente`,code:'UPSTREAM_UNAVAILABLE',service:prefix.replace('/api/','')}));
      }
    }}
  }));
}
proxy('/api/auth', services.auth);
proxy('/api/inventory', services.inventory);
proxy('/api/loans', services.loans, '/loans');
proxy('/api/audit', services.audit);
app.use(express.static(path.join(__dirname,'public'),{maxAge:'1h'}));
app.get('/health', async (req,res) => {
  const checks = await Promise.all(Object.entries(services).map(async ([name,url]) => {
    try { const response=await fetch(`${url}/health`,{signal:AbortSignal.timeout(2500)}); const body=await response.json().catch(()=>({})); return [name,{ok:response.ok,status:response.status,service:body.service||name}]; }
    catch(error) { return [name,{ok:false,error:error.message}]; }
  }));
  const dependencies=Object.fromEntries(checks), ok=Object.values(dependencies).every(x=>x.ok);
  res.status(ok?200:503).json({status:ok?'ok':'degraded',service:'gateway',dependencies});
});
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.listen(PORT,'0.0.0.0',()=>console.log(`API Gateway listo en puerto ${PORT}`));
