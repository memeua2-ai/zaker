'use strict';
// نسخة الويب: تشتغل من غير نت وتتضاف على الشاشة الرئيسية
if (!window.zaker && 'serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(() => {}); }
