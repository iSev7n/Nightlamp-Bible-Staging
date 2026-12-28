// Local TWA widget protocol v1. Android transfers the MessagePort first;
// subsequent protocol messages (including nightlamp.hello) arrive on that port.
const PAGE_ORIGIN = 'https://isev7n.github.io';
const NATIVE_APP_ORIGIN = 'android-app://isev7n.github.io';

export function connectNativeWidget(snapshot) {
  if(window.NightlampNative?.snapshot){
    let last='';
    const push=async()=>{
      const data=JSON.stringify(await snapshot());
      if(last!==data&&NightlampNative.snapshot(data))last=data;
    };
    const refresh=()=>push().catch(e=>console.warn('Widget refresh',e));
    refresh();
    document.addEventListener('nightlamp-theme-changed',refresh);
    setInterval(refresh,3000);
    document.addEventListener('visibilitychange',push);
    return push;
  }
  let port = null;
  let nonce = null;
  let last = '';
  let busy = false;
  let pending = '';
  let sentAt = 0;

  function setStatus(state, detail = '') {
    const status = { state, detail, at: new Date().toISOString() };
    window.__nightlampNativeBridgeStatus = status;
    console.info('[NightlampNative]', state, detail);
  }

  async function publish() {
    if (!port || !nonce || busy) return;
    busy = true;
    const target = port;
    const token = nonce;
    try {
      const data = await snapshot();
      const serialized = JSON.stringify(data);
      if (target === port && token === nonce && serialized !== last && (serialized !== pending || Date.now() - sentAt > 5000)) {
        target.postMessage(JSON.stringify({
          type: 'nightlamp.snapshot', version: 1, nonce: token, channel: 'staging', sequence: sentAt = Date.now(), data
        }));
        pending = serialized;
        setStatus('snapshot-sent', 'Widget snapshot sent through the native MessagePort');
      }
    } catch (error) {
      setStatus('snapshot-error', String(error?.message || error));
    } finally {
      busy = false;
    }
  }

  function handleNativeMessage(messageEvent) {
    let hello;
    try {
      hello = typeof messageEvent.data === 'string'
        ? JSON.parse(messageEvent.data)
        : messageEvent.data;
    } catch {
      setStatus('message-rejected', 'Native handshake was not valid JSON');
      return;
    }
    if (hello?.type === 'nightlamp.ack' && hello.nonce === nonce && hello.version === 1 && hello.sequence === sentAt) {
      if (hello.accepted) { last = pending; setStatus('snapshot-acknowledged', 'Android saved widget snapshot'); }
      else setStatus('snapshot-rejected', 'Android rejected snapshot; inspect Logcat');
      return;
    }
    if (!hello || hello.type !== 'nightlamp.hello' || hello.version !== 1 ||
        typeof hello.nonce !== 'string' || !/^[a-f0-9-]{36}$/i.test(hello.nonce)) {
      setStatus('message-rejected', 'Handshake type, version or nonce was invalid');
      return;
    }

    // Staging requires an explicit channel; production and legacy handshakes are rejected.
    if (hello.channel !== 'staging') { setStatus('message-rejected', 'Wrong release channel'); return; }
    if (nonce !== hello.nonce) { last = ''; pending = ''; sentAt = 0; }
    nonce = hello.nonce;
    setStatus('channel-connected', 'Android handshake accepted over transferred MessagePort');
    publish();
  }

  function attachPort(event) {
    if (location.origin !== PAGE_ORIGIN ||
        !(
          location.pathname.startsWith('/Nightlamp-Bible-Staging/')
        ) ||
        window.top !== window) return;

    // Chrome identifies the verified Android application using the
    // android-app:// origin declared through Digital Asset Links.
    if (event.origin !== NATIVE_APP_ORIGIN) {
      setStatus('message-rejected', `Unexpected sender origin: ${event.origin || '(empty)'}`);
      return;
    }

    // The initial TWA window message transfers the port and normally has
    // empty event.data. Android's first postMessage is delivered ON the port.
    const incomingPort = event.ports && event.ports[0];
    if (!incomingPort) {
      setStatus('message-rejected', 'TWA message did not transfer a MessagePort');
      return;
    }

    try {
      port?.close();
      port = incomingPort;
      nonce = null;
        pending = '';
      sentAt = 0;
      last = '';
      port.onmessage = handleNativeMessage;
      port.onmessageerror = () => setStatus('port-error', 'MessagePort could not deserialize a message');
      port.start();
      port.postMessage(JSON.stringify({type:'nightlamp.ready', version:1, channel:'staging'}));
      setStatus('port-received', 'Verified Android MessagePort received; awaiting handshake');
    } catch (error) {
      setStatus('channel-error', String(error?.message || error));
    }
  }
  window.addEventListener('message', attachPort);
  if (window.__nightlampEarlyListener) {
    window.removeEventListener('message', window.__nightlampEarlyListener);
    const queued = window.__nightlampEarlyPorts || [];
    delete window.__nightlampEarlyListener;
    delete window.__nightlampEarlyPorts;
    for (const event of queued) attachPort(event);
  }

  document.addEventListener('nightlamp-theme-changed', publish);
  setInterval(publish, 3000);
  document.addEventListener('visibilitychange', publish);
  if (!port) setStatus('waiting-for-android', 'Waiting for the native TWA MessagePort');
  return publish;
}
