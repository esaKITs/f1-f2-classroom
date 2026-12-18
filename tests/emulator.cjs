// Use the local WebSocket transport. The emulator HTTP long-poll frame uses unload, which recent Chromium blocks.
module.exports = async function (b, opts = {}) {
  const c = await b.newContext({ viewport: { width: 1360, height: 900 }, ...opts });
  if (process.env.TEST_CDN_DIR)
    await c.route(/https:\/\/(www.gstatic.com|cdnjs.cloudflare.com|cdn.jsdelivr.net)\//, (route) =>
      route.fulfill({
        path: process.env.TEST_CDN_DIR + '/' + new URL(route.request().url()).pathname.split('/').pop(),
        contentType: 'text/javascript',
      })
    );
  await c.route('**/firebase-config.js*', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `
window.B1_FIREBASE_CONFIG={apiKey:"demo-classroom",projectId:"demo-classroom",databaseURL:"wss://demo-classroom-default-rtdb.firebaseio.com",authDomain:"demo-classroom.firebaseapp.com",appId:"1:1234567:web:deadbeef"};
window.addEventListener('load',()=>{const originalInit=firebase.initializeApp.bind(firebase);
firebase.initializeApp=(...args)=>{
 const app=originalInit(...args);
 app.auth().useEmulator('http://127.0.0.1:9099',{disableWarnings:true});
 app.database().useEmulator('127.0.0.1',9000);
 return app;
};},{once:true});`,
    })
  );
  return c;
};
