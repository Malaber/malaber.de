'use strict';

// Shared by the browser UI and dependency-free Node.js tests.
const qrCore = (() => {
  const encoder = typeof module === 'object' && module.exports
    ? require('./vendor/qrcode.js')
    : qrcode;

  encoder.stringToBytes = text => Array.from(new TextEncoder().encode(text));

  function escapeWifi(value) {
    return value.replace(/[\\;,:"]/g, char => '\\' + char);
  }

  function wifiPayload({ ssid, security, password = '', hidden = false }) {
    if (!ssid) throw new Error('Enter a network name.');
    if (!['WPA', 'WEP', 'nopass'].includes(security)) throw new Error('Invalid security type.');
    if (security !== 'nopass' && !password) throw new Error('Enter the Wi-Fi password.');
    return 'WIFI:T:' + security + ';S:' + escapeWifi(ssid) + ';'
      + (security === 'nopass' ? '' : 'P:' + escapeWifi(password) + ';')
      + (hidden ? 'H:true;' : '') + ';';
  }

  function makeQr(payload) {
    if (!payload) throw new Error('Enter text or a URL.');
    // Byte-mode capacity for version 40 at medium error correction.
    if (new TextEncoder().encode(payload).length > 2331) {
      throw new Error('The content is too long for one QR code.');
    }
    const code = encoder(0, 'M');
    code.addData(payload, 'Byte');
    code.make();
    return code;
  }

  function toSvg(code) {
    const count = code.getModuleCount();
    const size = count + 8; // Four-module quiet zone on each side.
    let path = '';
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        if (code.isDark(y, x)) path += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size
      + '" width="' + size * 10 + '" height="' + size * 10 + '" shape-rendering="crispEdges">'
      + '<rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="' + path + '"/></svg>';
  }

  return { wifiPayload, makeQr, toSvg };
})();

if (typeof module === 'object' && module.exports) module.exports = qrCore;
