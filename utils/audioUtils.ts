// Utility to decode raw PCM data from Gemini TTS
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function decodeAudioData(
  audioData: ArrayBuffer,
  sampleRate: number = 24000
): Promise<AudioBuffer> {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate });
  
  // Create a buffer. Gemini TTS output is typically mono (1 channel) pcm.
  // Note: Standard Web Audio API decodeAudioData expects a full file format (wav/mp3) usually.
  // Gemini returns raw PCM. We must manually create the buffer.
  // The data from Gemini is 16-bit integers.
  
  const dataView = new DataView(audioData);
  const numSamples = audioData.byteLength / 2; // 16-bit = 2 bytes
  const buffer = audioContext.createBuffer(1, numSamples, sampleRate);
  const channelData = buffer.getChannelData(0);

  for (let i = 0; i < numSamples; i++) {
    // Convert 16-bit int to float [-1.0, 1.0]
    const sample = dataView.getInt16(i * 2, true); // Little endian
    channelData[i] = sample / 32768.0;
  }

  return buffer;
}

export async function playAudioBuffer(buffer: AudioBuffer): Promise<void> {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  source.start(0);
  
  return new Promise((resolve) => {
    source.onended = () => resolve();
  });
}