/* Cℓum — short original Web Audio cues, no media downloads or background tracks. */
(() => {
  const app = window.Clum ||= {};
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  let context, output, unlocked = false;
  const last = new Map();
  // Each partial is [start Hz, end Hz, seconds, gain, optional delay].
  const cues = {
    hover: [[780, 970, .052, .012]],
    click: [[510, 325, .095, .028]],
    card: [[230, 115, .23, .052], [610, 910, .14, .019, .025]],
    glitch: [[435, 258, .055, .025], [760, 540, .045, .016, .052], [250, 140, .15, .034, .07]],
    pulse: [[170, 325, .27, .036], [340, 650, .22, .022, .04]],
    portal: [[110, 329.63, .65, .041], [220, 659.25, .6, .022, .075], [659.25, 493.88, .3, .015, .35]],
    fragment: [[659.25, 659.25, .24, .034], [987.77, 987.77, .31, .024, .085]],
    terminal: [[590, 525, .055, .025], [880, 750, .065, .012, .04]],
    solve: [[392, 392, .22, .03], [493.88, 493.88, .26, .029, .07], [659.25, 659.25, .3, .026, .14]],
    core: [[146.83, 293.66, .52, .042], [440, 440, .64, .03, .14], [587.33, 587.33, .71, .03, .24], [880, 880, .53, .018, .34]]
  };

  function setLevel() {
    if (!output) return;
    output.gain.setTargetAtTime(app.muted || document.hidden ? 0 : .75, context.currentTime, .006);
  }
  function arm(event) {
    if (!event.isTrusted || event.repeat) return;
    unlocked = true;
    if (context?.state === 'suspended' && !app.muted) context.resume().catch(() => {});
  }

  app.sound = name => {
    if (!unlocked || app.muted || document.hidden || !Object.hasOwn(cues, name)) return;
    const now = performance.now();
    if (now - (last.get(name) ?? -Infinity) < (name === 'hover' ? 170 : 70)) return;
    last.set(name, now);
    try {
      if (!context) {
        context = new Audio();
        output = context.createGain();
        output.gain.value = .75;
        output.connect(context.destination);
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
      const at = context.currentTime;
      for (const [from, to, duration, level, delay = 0] of cues[name]) {
        const osc = context.createOscillator(), envelope = context.createGain();
        const start = at + delay;
        osc.type = name === 'glitch' || name === 'terminal' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(from, start);
        osc.frequency.exponentialRampToValueAtTime(to, start + duration);
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(level, start + Math.min(.035, duration * .12));
        envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
        osc.connect(envelope).connect(output);
        osc.start(start);
        osc.stop(start + duration + .005);
      }
    } catch { /* The same controls work without audio output. */ }
  };

  for (const type of ['pointerdown', 'keydown', 'click']) {
    document.addEventListener(type, arm, true);
  }
  window.addEventListener('clum:mute', setLevel);
  window.addEventListener('pageshow', setLevel);
  document.addEventListener('visibilitychange', setLevel);
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || !unlocked) return;
    const target = e.target.closest?.('button:enabled,a[href]');
    if (target && !target.contains(e.relatedTarget)) app.sound('hover');
  });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || !e.isTrusted) return;
    const button = e.target.closest?.('button:enabled');
    if (button && !button.matches('.clum-volume,[data-anomaly]') && !button.closest('dialog')) app.sound('click');
  });
})();
