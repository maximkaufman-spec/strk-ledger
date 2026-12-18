'use strict';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
 let msg={};try{msg=event.data?.json()||{}}catch{}
 const body=typeof msg.text==='string'?msg.text.slice(0,320):'Откройте приложение для просмотра.';
 const title=msg.id==='price'?'Quanta · Цена STRK':msg.id==='test'?'Quanta · Тест уведомлений':'Quanta Portfolio';
 // Keep alerts distinct. The device controls sound, banners and Focus.
 event.waitUntil(self.registration.showNotification(title,{body,silent:false,lang:'ru'}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const base=self.registration.scope,windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const found=windows.find(c=>c.url.startsWith(base)&&'focus' in c);
  if(found){try{await found.focus();return}catch{}}
  await self.clients.openWindow(base);
 })());
});
