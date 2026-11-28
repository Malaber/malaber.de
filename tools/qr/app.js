'use strict';

const $ = id => document.getElementById(id);
const modeInputs = document.querySelectorAll('input[name="mode"]');
const canvas = $('qr');
const status = $('status');
let currentCode = null;

function render() {
  const wifi = document.querySelector('input[name="mode"]:checked').value === 'wifi';
  const security = $('security').value;
  $('text-fields').hidden = wifi;
  $('wifi-fields').hidden = !wifi;
  $('password-field').hidden = security === 'nopass';
  currentCode = null;
  canvas.hidden = true;
  $('placeholder').hidden = false;
  $('png').disabled = true;
  $('svg').disabled = true;
  status.textContent = '';
  // Clear old pixels as well as hiding the preview.
  canvas.width = 0;
  canvas.height = 0;

  if (wifi ? !$('ssid').value : !$('content').value) return;

  try {
    const payload = wifi ? qrCore.wifiPayload({
      ssid: $('ssid').value,
      security,
      password: $('password').value,
      hidden: $('hidden-network').checked
    }) : $('content').value;
    const code = qrCore.makeQr(payload);
    const count = code.getModuleCount();
    const scale = Math.floor(1024 / (count + 8));
    canvas.width = canvas.height = (count + 8) * scale;
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#000';
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        if (code.isDark(y, x)) context.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale);
      }
    }
    currentCode = code;
    canvas.hidden = false;
    $('placeholder').hidden = true;
    $('png').disabled = false;
    $('svg').disabled = false;
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : 'Could not generate this QR code.';
  }
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

for (const input of modeInputs) input.addEventListener('change', render);
for (const id of ['content', 'ssid', 'password']) $(id).addEventListener('input', render);
for (const id of ['security', 'hidden-network']) $(id).addEventListener('change', render);
$('show-password').addEventListener('change', () => {
  $('password').type = $('show-password').checked ? 'text' : 'password';
});
$('clear').addEventListener('click', () => {
  for (const id of ['content', 'ssid', 'password']) $(id).value = '';
  $('security').value = 'WPA';
  $('hidden-network').checked = false;
  $('show-password').checked = false;
  $('password').type = 'password';
  render();
  (document.querySelector('input[name="mode"]:checked').value === 'wifi' ? $('ssid') : $('content')).focus();
});
$('png').addEventListener('click', () => {
  if (!currentCode) return;
  canvas.toBlob(blob => {
    if (blob) download(blob, 'qr-code.png');
    else status.textContent = 'Could not export the PNG.';
  }, 'image/png');
});
$('svg').addEventListener('click', () => {
  if (currentCode) download(new Blob([qrCore.toSvg(currentCode)], { type: 'image/svg+xml' }), 'qr-code.svg');
});
render();
