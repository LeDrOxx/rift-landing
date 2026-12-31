// Stands in for Rift Desktop's preload bridge (`window.rift`, desktop/src/common/api.ts) with
// made-up data, so the real interface can be captured without anything personal in it.
(() => {
  const now = Date.now(), min = 60_000, hour = 60 * min, day = 24 * hour;
  const view = new URLSearchParams(location.search).get('view');
  const version = document.currentScript.dataset.version;
  const act = (id, name, icon, rest) => ({ id, name, icon, pinned: true, widget: true, confirm: false, ...rest });
  const steps = [
    { step: 'claude.installed', status: 'ok', message: 'Claude Code found' },
    { step: 'claude.login', status: 'ok', message: 'Signed in' },
    { step: 'agent', status: 'ok', message: `Rift agent ${version} is running` },
    { step: 'tailscale.installed', status: 'ok', message: 'Tailscale is installed' },
    { step: 'tailscale.running', status: 'ok', message: 'Signed in as you@example.com (laptop.tail1234.ts.net)' },
    { step: 'tailscale.serve', status: 'ok', message: 'Secure access is on (tailscale serve)' },
    { step: 'https', status: 'ok', message: 'Reachable at https://laptop.tail1234.ts.net' },
    { step: 'browser', preview: 'web', status: 'ok', message: 'A Chromium browser is installed for the web preview' },
    { step: 'ffmpeg', preview: 'web', status: 'ok', message: 'ffmpeg is installed (hardware H.264)' },
    { step: 'android', preview: 'android', status: 'ok', message: 'Android SDK found with 2 emulators' },
    { step: 'ios', preview: 'ios', status: 'ok', message: 'Xcode found with 6 iOS simulators' },
    { step: 'idb', preview: 'ios', status: 'ok', message: 'idb_companion is installed (iOS simulator video and touch)' },
  ];
  const answers = {
    app: { version, platform: 'darwin', computer: 'Mac' },
    agent: {
      state: 'running', version, bundledVersion: version,
      status: { agentVersion: version, connections: 2, sessions: 1, running: 1, startedAt: now - 5 * hour, port: 7878, quota: { status: 'ok' } },
      phones: [{ name: 'iPhone', viaTailnet: true }],
      devices: [{ id: 'a', name: 'iPhone 17', platform: 'ios' }, { id: 'b', name: 'Pixel 9', platform: 'android' }],
    },
    connections: [
      { id: '1', client: 'phone', deviceId: 'p', deviceName: 'iPhone', connectedAt: now - 20 * min, viaTailnet: true, rttMs: 24, foreground: true },
      { id: '2', client: 'vscode', connectedAt: now - 3 * hour, viaTailnet: false, foreground: true },
    ],
    devices: [{ id: 'p', name: 'iPhone', revoked: 0, created_at: now - 30 * day, last_seen: now }],
    usage: undefined, // no plan or usage in screenshots
    streams: { source: { width: 0, height: 0 }, peers: [] },
    settings: { launchAtLogin: true, previewMode: 'both', subagents: true },
    update: { state: 'none' },
    lastPreviewChecks: {},
    chats: [],
    actions: {
      actions: [
        act('deploy', 'Deploy staging', 'cloud-upload', { kind: 'script', script: './scripts/deploy.sh staging', cwd: '/Users/you/Workspace/shop', window: true, run: { state: 'running', startedAt: now - 48_000, window: true, input: true, waiting: true } }),
        act('backup', 'Back up database', 'archive', { kind: 'script', script: 'pg_dump orders > ~/backups/orders.sql', window: false, run: { state: 'done', startedAt: now - 3 * hour, endedAt: now - 3 * hour + 21_000 } }),
        act('lock', 'Lock', 'lock', { kind: 'control', control: 'lock' }),
        act('display', 'Display off', 'monitor', { kind: 'control', control: 'displayOff' }),
        act('mute', 'Mute', 'volume-off', { kind: 'control', control: 'mute' }),
        act('clean', 'Clean build folders', 'trash', { kind: 'script', script: 'rm -rf build dist', cwd: '/Users/you/Workspace/shop', window: false, pinned: false, confirm: true }),
      ],
      state: { muted: false, volume: 40, locked: false, displayOff: false },
      controls: ['lock', 'displayOff', 'sleep', 'volume', 'volumeUp', 'volumeDown', 'mute', 'openApp', 'openUrl', 'restart', 'shutdown'],
      shell: 'zsh', shortcuts: true, window: true,
    },
    actionLog: { lines: ['$ ./scripts/deploy.sh staging', 'Building shop v1.2.0…', '✔ 3 tests passed', '✔ Uploaded'], partial: 'Switch staging to v1.2.0? [y/N] ' },
  };
  const stepListeners = [];
  window.rift = new Proxy({}, {
    get: (_, name) => {
      if (name === 'onNavigate') return (cb) => (setTimeout(() => cb(view), 300), () => {});
      if (name === 'onSetupStep') return (cb) => (stepListeners.push(cb), () => {});
      if (name === 'runSetup') return async () => (steps.forEach((s) => stepListeners.forEach((cb) => cb(s))), steps);
      if (String(name).startsWith('on')) return () => () => {};
      return async () => answers[name];
    },
  });
})();
