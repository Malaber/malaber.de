const { test } = require('node:test');
const assert = require('node:assert/strict');
const { wifiPayload, makeQr, toSvg } = require('../tools/qr/core.js');

test('secured, open and hidden Wi-Fi networks', () => {
  assert.equal(wifiPayload({ ssid: 'Guest', security: 'WPA', password: 'secret' }), 'WIFI:T:WPA;S:Guest;P:secret;;');
  assert.equal(wifiPayload({ ssid: 'Guest', security: 'nopass', password: 'ignored' }), 'WIFI:T:nopass;S:Guest;;');
  assert.equal(wifiPayload({ ssid: 'Guest', security: 'WEP', password: 'abc', hidden: true }), 'WIFI:T:WEP;S:Guest;P:abc;H:true;;');
});

test('Wi-Fi escaping preserves delimiters, quotes and whitespace', () => {
  assert.equal(wifiPayload({ ssid: ' A;B:C,D"E\\ ', security: 'WPA', password: 'p;:\\' }), 'WIFI:T:WPA;S: A\\;B\\:C\\,D\\"E\\\\ ;P:p\\;\\:\\\\;;');
  assert.throws(() => wifiPayload({ ssid: '', security: 'nopass' }), /network name/);
  assert.throws(() => wifiPayload({ ssid: 'Guest', security: 'WPA' }), /password/);
});

test('encoder accepts UTF-8, URLs and Wi-Fi payloads', () => {
  for (const content of ['https://malaber.de', 'Grüße 🌍', wifiPayload({ ssid: 'Gäste', security: 'WPA', password: 'secret' })]) {
    const code = makeQr(content);
    assert.ok(code.getModuleCount() >= 21);
    assert.equal(code.isDark(0, 0), true);
    assert.ok(toSvg(code).startsWith('<svg'));
    const size = code.getModuleCount() + 8;
    assert.ok(toSvg(code).includes('viewBox="0 0 ' + size + ' ' + size + '"'));
  }
  assert.throws(() => makeQr(''), /Enter text/);
  assert.throws(() => makeQr('🌍'.repeat(600)), /too long/);
});
