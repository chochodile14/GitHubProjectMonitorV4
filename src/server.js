
require('dotenv').config({ path: require('path').join(__dirname,'..','.env') });
const express=require('express');
const axios=require('axios');
const path=require('path');

const app=express();
app.use(express.json());
app.use(express.static(path.join(__dirname,'..','public')));

let commits=[];

async function sendWhatsApp(message){
 try{
   if(!process.env.GREEN_API_TOKEN) return;
   await axios.post(
     `https://7107.api.greenapi.com/waInstance${process.env.GREEN_API_INSTANCE}/sendMessage/${process.env.GREEN_API_TOKEN}`,
     { chatId: process.env.WHATSAPP_GROUP_ID, message }
   );
 }catch(e){
   console.log("WhatsApp:", e.response?.data || e.message);
 }
}

app.get('/api/stats',(req,res)=>{
 const byAuthor={};
 commits.forEach(c=>byAuthor[c.author]=(byAuthor[c.author]||0)+1);
 res.json({total:commits.length, commits, byAuthor});
});

app.post('/webhook/github', async(req,res)=>{
 const payload=req.body;
 if(payload.commits){
   for(const commit of payload.commits){
     const item={author:commit.author.name,message:commit.message,date:new Date().toLocaleString(),url:commit.url};
     commits.unshift(item);
     await sendWhatsApp(`🚀 Nouvelle mise à jour\n👤 ${item.author}\n📝 ${item.message}`);
   }
 }
 res.sendStatus(200);
});

app.listen(3000,()=>console.log("http://localhost:3000"));
