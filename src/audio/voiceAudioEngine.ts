export type ChimeType = 'MIC_ON' | 'GIFT' | 'VIP_ENTRANCE';

export interface VoiceAudioSnapshot {
  isCapturingMic: boolean;
  micAmplitude: number;
  waveformBars: number[];
  isMonitorEnabled: boolean;
  isLanBroadcastEnabled: boolean;
  isSpeakerMuted: boolean;
}

type Listener = (snap: VoiceAudioSnapshot) => void;

class WebVoiceAudioEngine {
  private audioCtx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private monitorGain: GainNode | null = null;
  private rafId: number | null = null;

  private isCapturingMic = false;
  private micAmplitude = 0;
  private waveformBars: number[] = Array(12).fill(0);
  private isMonitorEnabled = false;
  private isLanBroadcastEnabled = false;
  private isSpeakerMuted = false;

  private listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): VoiceAudioSnapshot {
    return {
      isCapturingMic: this.isCapturingMic,
      micAmplitude: this.micAmplitude,
      waveformBars: [...this.waveformBars],
      isMonitorEnabled: this.isMonitorEnabled,
      isLanBroadcastEnabled: this.isLanBroadcastEnabled,
      isSpeakerMuted: this.isSpeakerMuted,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  async hasPermission(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return false;
    }
    try {
      if (navigator.permissions?.query) {
        const res = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        if (res.state === 'granted') return true;
      }
    } catch {
      // permissions query not always supported for microphone
    }
    return this.isCapturingMic;
  }

  async startMicCapture(): Promise<boolean> {
    if (this.isCapturingMic) return true;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      const ctx = this.ensureContext();
      if (!ctx) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }

      this.stream = stream;
      this.sourceNode = ctx.createMediaStreamSource(stream);
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.monitorGain = ctx.createGain();
      this.monitorGain.gain.value = this.isMonitorEnabled && !this.isSpeakerMuted ? 0.65 : 0;

      this.sourceNode.connect(this.analyser);
      this.sourceNode.connect(this.monitorGain);
      this.monitorGain.connect(ctx.destination);

      this.isCapturingMic = true;
      this.emit();
      this.startLoop();
      return true;
    } catch {
      this.isCapturingMic = false;
      this.micAmplitude = 0;
      this.waveformBars = Array(12).fill(0);
      this.emit();
      return false;
    }
  }

  private startLoop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    const timeData = new Uint8Array(this.analyser?.fftSize ?? 256);

    const tick = () => {
      if (!this.isCapturingMic || !this.analyser) return;
      this.analyser.getByteTimeDomainData(timeData);

      let sumSq = 0;
      for (let i = 0; i < timeData.length; i++) {
        const normalized = (timeData[i] - 128) / 128;
        sumSq += normalized * normalized;
      }
      const rms = Math.sqrt(sumSq / timeData.length);
      const amplified = Math.min(1, rms * 3.8);
      const gated = amplified < 0.08 ? 0 : amplified;

      const chunkSize = Math.max(1, Math.floor(timeData.length / 12));
      const bars: number[] = [];
      for (let b = 0; b < 12; b++) {
        let peak = 0;
        const start = b * chunkSize;
        for (let j = start; j < start + chunkSize && j < timeData.length; j++) {
          const v = Math.abs(timeData[j] - 128) / 128;
          if (v > peak) peak = v;
        }
        bars.push(gated === 0 ? 0 : Math.min(1, peak * 3.2));
      }

      this.micAmplitude = gated;
      this.waveformBars = bars;
      this.emit();
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  stopMicCapture() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    try {
      this.sourceNode?.disconnect();
      this.analyser?.disconnect();
      this.monitorGain?.disconnect();
    } catch {
      // ignore disconnect errors
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.sourceNode = null;
    this.analyser = null;
    this.monitorGain = null;
    this.isCapturingMic = false;
    this.micAmplitude = 0;
    this.waveformBars = Array(12).fill(0);
    this.emit();
  }

  setMonitorEnabled(enabled: boolean) {
    this.isMonitorEnabled = enabled;
    if (this.monitorGain) {
      this.monitorGain.gain.value = enabled && !this.isSpeakerMuted ? 0.65 : 0;
    }
    this.emit();
  }

  setLanBroadcastEnabled(enabled: boolean) {
    this.isLanBroadcastEnabled = enabled;
    this.emit();
  }

  setSpeakerMuted(muted: boolean) {
    this.isSpeakerMuted = muted;
    if (this.monitorGain) {
      this.monitorGain.gain.value = this.isMonitorEnabled && !muted ? 0.65 : 0;
    }
    this.emit();
  }

  playChime(type: ChimeType) {
    if (this.isSpeakerMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const freqs =
      type === 'MIC_ON'
        ? [523.25, 659.25]
        : type === 'GIFT'
          ? [587.33, 783.99, 1046.5]
          : [440.0, 554.37, 659.25, 880.0];

    const now = ctx.currentTime;
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.085 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.24);
    });
  }

  release() {
    this.stopMicCapture();
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}

export const voiceAudioEngine = new WebVoiceAudioEngine();
