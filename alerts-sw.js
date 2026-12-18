'use strict';
const assets=['STRK','ARB','ZK','BTC','ETH','LINEA','DOT','ZRO','OP'];
const safeCoins=list=>Array.isArray(list)?[...new Set(list.filter(s=>assets.includes(s)))]:[];
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
 let msg={};try{msg=event.data?.json()||{}}catch{}
 const body=typeof msg.text==='string'?msg.text.slice(0,1200):'Откройте приложение для просмотра.';
 const coins=msg.id==='range'?safeCoins(msg.symbols||[msg.symbol]):[];
 const title=msg.id==='test'?'Quanta · Тест уведомлений':coins.length===1?'Quanta · Цена '+coins[0]:'Quanta · Уведомления о цене';
 event.waitUntil(self.registration.showNotification(title,{body,silent:false,lang:'ru',data:{coins}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const base=self.registration.scope,coins=safeCoins(event.notification.data?.coins);
  const target=coins.length?base+'#price='+coins.join(','):base;
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const found=windows.find(c=>c.url.startsWith(base)&&['','index.html'].includes(c.url.slice(base.length).split(/[?#]/)[0])&&'focus' in c);
  if(found)try{
   if(coins.length)found.postMessage({type:'quanta-price',coins});
   await found.focus();return;
  }catch{}
  await self.clients.openWindow(target);
 })());
});
