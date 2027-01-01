export type Call = "mew" | "meow" | "protest";

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const follow = (from: number, to: number, dt: number, seconds: number) =>
  from + (to - from) * (1 - Math.exp(-dt / seconds));

// Position in body UV; velocity in body lengths per second, independent of zoom.
interface Touch {
  u: number;
  v: number;
  vx: number;
  vy: number;
}

export class Reaction {
  comfort = 0;
  alert = 0;
  nuzzle = 0;
  turn = 0;
  arch = 0;
  ear = 0;
  earSide = 1;
  breath = 0;
  private time = 0;
  private nextEar = 3 + Math.random() * 5;
  private earStart = -2;
  private nextCall = 0;
  private greeted = false;
  private startled = false;

  step(dt: number, touch: Touch | null, pull: number): Call | undefined {
    this.time += dt;
    const speed = touch ? Math.hypot(touch.vx, touch.vy) : 0;
    const head = touch ? clamp((0.36 - touch.u) / 0.14) : 0;
    const back = touch ? (1 - head) * clamp((touch.u - 0.22) / 0.5) : 0;
    const rough = clamp((speed - 1.6) / 1.8);
    const alarm = Math.max(pull, rough * 0.8);
    this.alert = follow(this.alert, alarm, dt, alarm > this.alert ? 0.09 : 0.75);

    // A still hand is reassuring, but rubbing along the fur builds trust faster.
    const along = touch ? clamp(touch.vx / (speed || 1)) : 0;
    const rub = clamp(speed / 0.3) * (1 - rough) * (0.65 + 0.35 * Math.max(along, head));
    const ease = 1 - this.alert;
    const calm = touch ? (0.15 * (1 - rough) + 0.85 * rub) * ease : 0;
    this.comfort = follow(this.comfort, calm, dt, alarm > 0.4 ? 0.14 : calm > this.comfort ? 0.85 : 2.4);
    this.breath += dt * (1.95 - this.comfort * 0.42 + this.alert * 1.2);

    const lean = head * ease * (0.65 + 0.35 * rub);
    this.nuzzle = follow(this.nuzzle, lean, dt, lean > this.nuzzle ? 0.16 : 0.5);
    this.turn = follow(this.turn, touch ? lean * (touch.v - 0.5) * 2 : 0, dt, 0.22);
    this.arch = follow(this.arch, back * ease * (0.4 + 0.6 * rub), dt, back ? 0.18 : 0.52);

    if (this.time >= this.nextEar || (head > 0.5 && speed > 0.1 && this.time - this.earStart > 1.4)) {
      this.earStart = this.time;
      this.earSide = touch && head ? (touch.v < 0.5 ? -1 : 1) : (Math.random() < 0.5 ? -1 : 1);
      this.nextEar = this.time + 4 + Math.random() * 7;
    }
    const t = this.time - this.earStart;
    this.ear = t < 0.4 ? Math.sin(t * 19) * Math.exp(-t * 8) : 0;

    // Respond to transitions, not to each move event or every frame of a hold.
    if (this.alert < 0.15) this.startled = false;
    if (this.comfort < 0.18) this.greeted = false;
    if (alarm > 0.55 && this.alert > 0.55 && !this.startled && this.time >= this.nextCall) {
      this.startled = true;
      this.nextCall = this.time + 3;
      return "protest";
    }
    if (rub > 0.25 && this.comfort > 0.48 && !this.greeted && this.time >= this.nextCall) {
      this.greeted = true;
      // A greeting lasts at most ~1.05s. A subsequent pull can get a reply
      // once it finishes; continued stroking alone never replays the greeting.
      this.nextCall = this.time + 1.25;
      return head > 0.5 || Math.random() < 0.6 ? "mew" : "meow";
    }
  }
}
