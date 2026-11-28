import { createVolume } from "./tray-volume.ts";

/**
 * Windows 98 sound events and the original files they play, with a per-sample gain. Events the
 * "Windows Default" scheme fills use its files; the ones it leaves blank (menus, windows, Question)
 * use the Utopia scheme that ships on the Windows 98 CD.
 */
const samples = {
  startup: ["startup.wav", 0.5], // Start Windows: The Microsoft Sound
  navigate: ["start.wav", 0.55], // Windows Explorer: Start Navigation
  notify: ["ding.wav", 0.38], // Default sound
  error: ["chord.wav", 0.38], // Asterisk, Exclamation and Critical Stop
  recycle: ["recycle.wav", 0.45], // Empty Recycle Bin
  question: ["question.wav", 0.45], // Question
  popup: ["menu-popup.wav", 0.5], // Menu popup
  command: ["menu-command.wav", 0.5], // Menu command
  open: ["open.wav", 0.45], // Open program
  close: ["close.wav", 0.45], // Close program
  maximize: ["maximize.wav", 0.45], // Maximize
  minimize: ["minimize.wav", 0.45], // Minimize
  restoreUp: ["restore-up.wav", 0.45], // Restore Up
  restoreDown: ["restore-down.wav", 0.45], // Restore Down
  shutdown: ["logoff.wav", 0.38], // Exit Windows
} as const;
export type Sound = keyof typeof samples;

export function createSounds(button: HTMLButtonElement) {
  const players = new Map<Sound, HTMLAudioElement>();
  const volume = createVolume(
    button,
    () => {
      for (const [name, player] of players) {
        player.volume = volume.gain * samples[name][1];
        if (volume.gain === 0) {
          player.pause();
          player.currentTime = 0;
        }
      }
    },
    () => play("notify"),
  );
  /** Window and menu sounds wait until the desktop has started, and stop once Windows shuts down. */
  let running = false;
  function player(name: Sound) {
    let audio = players.get(name);
    if (!audio) {
      audio = new Audio("audio/" + samples[name][0]);
      audio.preload = "auto";
      players.set(name, audio);
    }
    return audio;
  }
  function start(name: Sound) {
    const audio = player(name);
    audio.volume = volume.gain * samples[name][1];
    audio.currentTime = 0;
    return audio.play();
  }
  function play(name: Sound) {
    if (volume.gain === 0 || (!running && name !== "shutdown")) return;
    void start(name).catch(() => {});
  }
  /**
   * Plays the startup sound as the desktop appears. Browsers block audio before the first click or key,
   * so a blocked attempt waits for that first gesture instead of staying silent.
   */
  function startup() {
    running = true;
    // Warm the short menu sounds so the first right-click is not delayed by a download.
    player("popup");
    player("command");
    if (volume.gain === 0) return;
    start("startup").catch(() => {
      const events = ["pointerdown", "keydown"] as const;
      const retry = () => {
        for (const type of events) document.removeEventListener(type, retry, true);
        if (running) play("startup");
      };
      for (const type of events) document.addEventListener(type, retry, true);
    });
  }
  /** Plays Exit Windows and silences everything after it, such as the windows closing behind it. */
  function shutdown() {
    play("shutdown");
    running = false;
  }
  return { play, startup, shutdown, paint: volume.paint, hide: volume.hide };
}
