const fs = require('fs');

function writeWav(filename, generatorFunc, durationInSeconds) {
  const sampleRate = 44100;
  const numSamples = sampleRate * durationInSeconds;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); 
  buffer.writeUInt16LE(1, 22); 
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32); 
  buffer.writeUInt16LE(16, 34); 
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    let t = i / sampleRate;
    let sample = generatorFunc(t);
    let val = Math.max(-1, Math.min(1, sample)) * 32767;
    buffer.writeInt16LE(val, 44 + i * 2);
  }

  fs.writeFileSync(filename, buffer);
  console.log(`Generado ${filename}`);
}

// 1. Background Harmonic Drone (loopable 4 seconds)
writeWav('F:/Proyectos Universitarios/ruta-puqi-fear-hunger/public/bgm.wav', (t) => {
  // Acorde menor profundo (D2, F2, A2)
  let s1 = Math.sin(t * 73.4 * Math.PI * 2);
  let s2 = Math.sin(t * 87.3 * Math.PI * 2);
  let s3 = Math.sin(t * 110.0 * Math.PI * 2);
  
  // LFO para darle un efecto de respiración tétrica
  let lfo = (Math.sin(t * 0.5 * Math.PI * 2) + 1) / 2; 
  
  return ((s1 + s2 + s3) / 3) * (0.3 + 0.7 * lfo) * 0.4;
}, 4);

// 2. Game Over Harmonic Impact (3 seconds)
writeWav('F:/Proyectos Universitarios/ruta-puqi-fear-hunger/public/gameover.wav', (t) => {
  // Tono grave que desciende (Impacto cinematográfico)
  let freq = 120 * Math.exp(-t * 1.5);
  let s1 = Math.sin(t * freq * Math.PI * 2);
  
  // Disonancia
  let freq2 = 125 * Math.exp(-t * 1.5);
  let s2 = Math.sin(t * freq2 * Math.PI * 2);

  // Fade out suave
  let env = Math.exp(-t * 1.5);
  
  // Ligera distorsión al inicio
  let distortion = (Math.random() * 2 - 1) * Math.exp(-t * 8) * 0.2;

  return ((s1 + s2) / 2 + distortion) * env * 0.7;
}, 3);
