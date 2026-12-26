/** Admin GitHub: pass đội + IP Worker. Không admin77, không MD5, không Tele token. */
window.APP_CONFIG = {
  ADMIN_WEB_ONLY: true,
  SOCKET_URL: 'https://x-socket.boltnew.store',
  SOCKET_SECRET: '',
  FLOW_BRIDGE_URL: 'https://tele-flow-bridge.phongduytran1449.workers.dev',
  SECURE_TEAM_GATE: true,
  WEB_NO_TELEGRAM: true,
  SITE_KEY: '',
  get SITE_ID() {
    return 'admin-teams';
  },
  isSameSite: function () {
    return true;
  },
};