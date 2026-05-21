const fs = require('fs');

function writeWav(filename, generatorFunc, durationInSeconds) {
  const sampleRate = 44100;
  const numSamples = sampleRate * durationInSeconds;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  // WAV Header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // 1 canal
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits por muestra
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    let sample = generatorFunc(i, sampleRate);
    let val = Math.max(-1, Math.min(1, sample)) * 32767;
    buffer.writeInt16LE(val, 44 + i * 2);
  }

  fs.writeFileSync(filename, buffer);
  console.log(`Generado ${filename}`);
}

// 1. Audio de prueba (Beep simple)
writeWav('F:/Proyectos Universitarios/ruta-puqi-fear-hunger/public/test.wav', (i, sr) => {
  return Math.sin((i / sr) * 440 * Math.PI * 2) * 0.3; // Tono A4 suave
}, 1);

// 2. Audio de glitch/Game Over (Ruido estático caótico)
writeWav('F:/Proyectos Universitarios/ruta-puqi-fear-hunger/public/glitch.wav', (i, sr) => {
  let sample = (Math.random() * 2 - 1); // Ruido blanco
  if (i % 4000 < 200) sample *= 3; // Pulsos intensos
  if (i % 10000 < 5000) sample *= 0.1; // Entrecortes
  return sample * 0.6;
}, 2);
