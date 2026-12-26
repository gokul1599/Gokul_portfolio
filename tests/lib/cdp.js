const http = require('http');
const crypto = require('crypto');

/**
 * Minimal zero-dependency RFC-6455 WebSocket client for Node runtimes
 * lacking global WebSocket (e.g. Node 20 without --experimental-websocket).
 */
function createFallbackWebSocket(wsUrl) {
  const url = new URL(wsUrl);
  const key = crypto.randomBytes(16).toString('base64');
  let socket = null;
  let buffer = Buffer.alloc(0);
  let closed = false;

  const wrapper = {
    onopen: null,
    onmessage: null,
    onerror: null,
    onclose: null,
    send(text) {
      if (!socket || closed) return;
      const payload = Buffer.from(String(text), 'utf8');
      const len = payload.length;
      const mask = crypto.randomBytes(4);
      let header;
      if (len < 126) {
        header = Buffer.alloc(6);
        header[0] = 0x81;
        header[1] = 0x80 | len;
        mask.copy(header, 2);
      } else if (len < 65536) {
        header = Buffer.alloc(8);
        header[0] = 0x81;
        header[1] = 0x80 | 126;
        header.writeUInt16BE(len, 2);
        mask.copy(header, 4);
      } else {
        header = Buffer.alloc(14);
        header[0] = 0x81;
        header[1] = 0x80 | 127;
        header.writeBigUInt64BE(BigInt(len), 2);
        mask.copy(header, 10);
      }
      const masked = Buffer.allocUnsafe(len);
      for (let i = 0; i < len; i++) masked[i] = payload[i] ^ mask[i & 3];
      socket.write(Buffer.concat([header, masked]));
    },
    close() {
      if (closed) return;
      closed = true;
      if (socket) {
        try {
          socket.end(Buffer.from([0x88, 0x80, 0x00, 0x00, 0x00, 0x00]));
          socket.destroy();
        } catch (e) {}
      }
    }
  };

  const req = http.request({
    hostname: url.hostname,
    port: Number(url.port) || 80,
    path: url.pathname + url.search,
    method: 'GET',
    headers: {
      Connection: 'Upgrade',
      Upgrade: 'websocket',
      'Sec-WebSocket-Version': '13',
      'Sec-WebSocket-Key': key
    }
  });

  req.on('upgrade', (_res, sock, head) => {
    socket = sock;
    if (head && head.length) buffer = Buffer.concat([buffer, head]);

    sock.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 2) {
        const b1 = buffer[0];
        const b2 = buffer[1];
        const opcode = b1 & 0x0f;
        let len = b2 & 0x7f;
        let offset = 2;
        if (len === 126) {
          if (buffer.length < 4) break;
          len = buffer.readUInt16BE(2);
          offset = 4;
        } else if (len === 127) {
          if (buffer.length < 10) break;
          len = Number(buffer.readBigUInt64BE(2));
          offset = 10;
        }
        if (b2 & 0x80) offset += 4;
        if (buffer.length < offset + len) break;
        const payload = buffer.subarray(offset, offset + len);
        buffer = buffer.subarray(offset + len);
        if (opcode === 0x8) {
          wrapper.close();
          if (typeof wrapper.onclose === 'function') wrapper.onclose();
          break;
        }
        if (opcode === 0x9) {
          // Pong frame
          const pong = Buffer.from([0x8a, 0x80, 0, 0, 0, 0]);
          sock.write(pong);
          continue;
        }
        if ((opcode === 0x1 || opcode === 0x0) && typeof wrapper.onmessage === 'function') {
          wrapper.onmessage({ data: payload.toString('utf8') });
        }
      }
    });

    sock.on('error', (err) => {
      if (typeof wrapper.onerror === 'function') wrapper.onerror(err);
    });
    sock.on('close', () => {
      closed = true;
      if (typeof wrapper.onclose === 'function') wrapper.onclose();
    });

    if (typeof wrapper.onopen === 'function') wrapper.onopen();
  });

  req.on('error', (err) => {
    if (typeof wrapper.onerror === 'function') wrapper.onerror(err);
  });
  req.end();
  return wrapper;
}

/**
 * Opens a Chrome DevTools Protocol WebSocket session with timeout and cleanup handling.
 */
async function createCdpSession(wsUrl, options = {}) {
  const timeoutMs = options.timeoutMs || 10000;
  const onEvent = typeof options.onEvent === 'function' ? options.onEvent : null;
  const WsImpl = typeof globalThis.WebSocket === 'function' ? globalThis.WebSocket : null;
  const ws = WsImpl ? new WsImpl(wsUrl) : createFallbackWebSocket(wsUrl);

  const pending = new Map();
  let msgId = 1;

  function rejectAll(reason) {
    for (const { reject, timer } of pending.values()) {
      clearTimeout(timer);
      reject(reason);
    }
    pending.clear();
  }

  await new Promise((resolve, reject) => {
    const connectTimer = setTimeout(() => {
      try { ws.close(); } catch (e) {}
      reject(new Error(`CDP WebSocket connection timeout after ${timeoutMs}ms`));
    }, timeoutMs);

    ws.onopen = () => {
      clearTimeout(connectTimer);
      resolve();
    };
    ws.onerror = (err) => {
      clearTimeout(connectTimer);
      reject(err instanceof Error ? err : new Error('CDP WebSocket connection error'));
    };
  });

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (onEvent && data.method) onEvent(data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject, timer } = pending.get(data.id);
      clearTimeout(timer);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    }
  };

  ws.onerror = (err) => {
    rejectAll(err instanceof Error ? err : new Error('CDP WebSocket error'));
  };

  ws.onclose = () => {
    rejectAll(new Error('CDP WebSocket closed before command completed'));
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = msgId++;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP command timeout (${method}) after ${timeoutMs}ms`));
      }, timeoutMs);
      pending.set(id, { resolve, reject, timer });
      ws.send(JSON.stringify({ id, method, params }));
    });

  return { ws, send };
}

module.exports = { createCdpSession };
