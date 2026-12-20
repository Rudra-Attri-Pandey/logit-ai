'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {verifyIdToken}=require('../firebase-token');
const {publicKey, privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const key=publicKey.export({type:'spki',format:'pem'});
const project='void-reformer-auth';
const now=Math.floor(Date.now()/1000);
const base={iss:'https://securetoken.google.com/'+project,aud:project,sub:'synthetic-owner',iat:now,auth_time:now,exp:now+3600,email_verified:true,firebase:{sign_in_provider:'google.com'}};
const encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
function token(claims={},header={},signer=privateKey){const input=encode({alg:'RS256',kid:'test-key',...header})+'.'+encode({...base,...claims});return input+'.'+crypto.sign('RSA-SHA256',Buffer.from(input),signer).toString('base64url');}
const fetcher=async(url)=>{assert.equal(url,'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');return new Response(JSON.stringify({'test-key':key}),{headers:{'cache-control':'max-age=300'}});};
test('valid signature and verified Google account',async()=>{const t=token();const result=await verifyIdToken(t,project,fetcher);assert.equal(result.id,base.sub);assert.equal(result.token,t);assert.ok(result.expiresIn<=3600);});
test('reject wrong project, issuer, provider, unverified email, expired and future tokens',async()=>{for(const c of [{aud:'other'},{iss:'https://other'},{firebase:{sign_in_provider:'password'}},{email_verified:false},{exp:now-1},{iat:now+120},{auth_time:now+120},{sub:''}])assert.equal(await verifyIdToken(token(c),project,fetcher),null);});
test('reject tampering, unsupported algorithm and key, malformed token',async()=>{const other=crypto.generateKeyPairSync('rsa',{modulusLength:2048}).privateKey;for(const t of [token({}, {}, other),token({},{alg:'none'}),token({},{kid:'unknown'}),'not-a-token'])assert.equal(await verifyIdToken(t,project,fetcher),null);});
