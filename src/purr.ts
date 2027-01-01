import type { Call } from "./reaction";

// Local PCM recordings work in WebKit as well as Chromium. The purr has a
// crossfaded loop point and includes the cat's own inhale/exhale rhythm.
export class Purr {
  private ctx?: AudioContext;
  private master?: GainNode;
  private purr?: GainNode;
  private loop?: AudioBufferSourceNode;
  private voice?: AudioBufferSourceNode;
  private clips = new Map<Call, AudioBuffer>();
  private enabled = false;
  private intensity = 0;

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on && !this.ctx) {
      const ctx = new AudioContext();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);
      this.purr = ctx.createGain();
      this.purr.gain.value = 0;
      this.purr.connect(this.master);
      for (const name of ["purr", "mew", "meow", "protest"] as const) {
        void this.load(ctx, name).catch((err) => console.warn(`Cannot load ${name}`, err));
      }
    }
    if (!this.ctx || !this.master) return;
    if (on) void this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(on ? 1 : 0, now, 0.012);
    if (!on) {
      this.voice?.stop(now + 0.06);
      this.voice = undefined;
      this.setIntensity(0);
    }
  }

  private async load(ctx: AudioContext, name: Call | "purr") {
    const response = await fetch(`${import.meta.env.BASE_URL}assets/${name}.wav`);
    if (!response.ok) throw new Error(response.statusText);
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
    if (name !== "purr") {
      this.clips.set(name, buffer);
      return;
    }
    const loop = ctx.createBufferSource();
    loop.buffer = buffer;
    loop.loop = true;
    loop.connect(this.purr!);
    loop.start();
    this.loop = loop;
  }

  update(level: number, call?: Call) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const clip = call && this.clips.get(call);
    if (clip && !this.voice) {
      const voice = this.ctx.createBufferSource();
      voice.buffer = clip;
      voice.playbackRate.value = 0.96 + Math.random() * 0.08;
      const gain = this.ctx.createGain();
      gain.gain.value = call === "protest" ? 0.44 : 0.32;
      voice.connect(gain).connect(this.master);
      voice.onended = () => {
        if (this.voice === voice) this.voice = undefined;
      };
      this.voice = voice;
      voice.start();
    }
    this.setIntensity(this.voice ? level * 0.35 : level);
  }

  private setIntensity(level: number) {
    if (!this.ctx || !this.purr) return;
    const value = level < 0.025 ? 0 : level;
    if (value === this.intensity || (value && Math.abs(value - this.intensity) < 0.01)) return;
    const t = this.ctx.currentTime;
    this.purr.gain.setTargetAtTime(value * 0.76, t, value > this.intensity ? 0.18 : 0.08);
    this.loop?.playbackRate.setTargetAtTime(0.94 + value * 0.08, t, 0.45);
    this.intensity = value;
  }
}
