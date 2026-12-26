/**
 * Cổng đội: pass random trên Worker — không dùng SOCKET_SECRET / bot trên web public.
 */
(function (global) {
  'use strict';

  var STORE = 'team_gate_session_v1';
  var BLOCK_UI = true;

  function bridge() {
    try {
      return String((global.APP_CONFIG && global.APP_CONFIG.FLOW_BRIDGE_URL) || '').trim().replace(/\/$/, '');
    } catch (e) {
      return '';
    }
  }

  function readSession() {
    try {
      var raw = global.sessionStorage.getItem(STORE);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeSession(data) {
    try {
      global.sessionStorage.setItem(STORE, JSON.stringify(data || {}));
    } catch (e) {}
  }

  function clearSession() {
    try {
      global.sessionStorage.removeItem(STORE);
    } catch (e) {}
  }

  function teamToken() {
    var s = readSession();
    return s && s.token ? String(s.token).trim() : '';
  }

  function attachDevBlock() {
    if (!BLOCK_UI) return;
    document.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    }, true);
    document.addEventListener('keydown', function (e) {
      var k = String(e.key || '').toUpperCase();
      if (k === 'F12') {
        e.preventDefault();
        return;
      }
      if (e.ctrlKey && e.shiftKey && (k === 'I' || k === 'J' || k === 'C' || k === 'K')) {
        e.preventDefault();
        return;
      }
      if (e.ctrlKey && (k === 'U' || k === 'S')) e.preventDefault();
    }, true);
  }

  if (BLOCK_UI && typeof document !== 'undefined') {
    attachDevBlock();
  }

  function gateStyles() {
    return (
      '.team-gate-overlay{position:fixed;inset:0;z-index:99999;background:#0c0f14;display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,sans-serif}' +
      '.team-gate-box{max-width:400px;width:100%;background:#151b24;border:1px solid #2a3544;border-radius:14px;padding:24px;color:#eef2f8}' +
      '.team-gate-box h2{margin:0 0 8px;font-size:1.1rem}.team-gate-box p{margin:0 0 16px;color:#8b97a8;font-size:0.85rem}' +
      '.team-gate-box label{display:block;margin:10px 0 4px;font-size:0.8rem;color:#8b97a8}' +
      '.team-gate-box select,.team-gate-box input{width:100%;padding:10px 12px;border-radius:8px;border:1px solid #2a3544;background:#0c0f14;color:#eef2f8}' +
      '.team-gate-box button{margin-top:16px;width:100%;padding:12px;border:0;border-radius:8px;background:#2563eb;color:#fff;font-weight:600;cursor:pointer}' +
      '.team-gate-ipbox{margin:0 0 16px;padding:12px;border-radius:10px;border:1px dashed #d97706;background:rgba(217,119,6,.08)}' +
      '.team-gate-ipwarn{margin:0 0 10px;font-size:0.8rem;color:#fbbf24;line-height:1.4}' +
      '.team-gate-iprow{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.team-gate-iprow code{flex:1;min-width:140px;padding:8px 10px;border-radius:8px;background:#0c0f14;border:1px solid #2a3544;font-size:0.85rem;word-break:break-all;color:#eef2f8}' +
      '.team-gate-copy{margin-top:0!important;width:auto!important;padding:8px 14px!important;font-size:0.8rem!important;background:#374151!important}' +
      '.team-gate-err{color:#f87171;font-size:0.8rem;margin-top:10px;min-height:1.2em}'
    );
  }

  function showGate(onOk) {
    var secure = !!(global.APP_CONFIG && global.APP_CONFIG.SECURE_TEAM_GATE);
    if (!secure) {
      if (typeof onOk === 'function') onOk();
      return;
    }
    attachDevBlock();
    var root = bridge();
    if (!root) {
      if (typeof onOk === 'function') onOk();
      return;
    }
    function mountLoginUi() {
    var style = document.createElement('style');
    style.textContent = gateStyles();
    document.head.appendChild(style);

    var overlay = document.createElement('div');
    overlay.className = 'team-gate-overlay';
    overlay.innerHTML =
      '<div class="team-gate-box">' +
      '<h2>Admin — mật khẩu đội</h2>' +
      '<p>Nhập pass đội → đúng bảng đơn. Chưa vào được thường do <b>IP chưa được kích hoạt</b>.</p>' +
      '<div class="team-gate-ipbox">' +
      '<p class="team-gate-ipwarn">⚠️ <b>IP chưa kích hoạt?</b> Bấm <b>Copy IP</b> gửi quản lý (Zalo/Tele) để thêm vào whitelist — rồi F5 trang này.</p>' +
      '<div class="team-gate-iprow">' +
      '<code id="tgMyIp">Đang lấy IP…</code>' +
      '<button type="button" class="team-gate-copy" id="tgCopyIp">Copy IP</button>' +
      '</div></div>' +
      '<label>Mật khẩu đội</label><input id="tgTeamPass" type="password" autocomplete="current-password" />' +
      '<button type="button" id="tgTeamGo">Vào</button>' +
      '<div class="team-gate-err" id="tgTeamErr"></div></div>';
    document.body.appendChild(overlay);

    var err = document.getElementById('tgTeamErr');
    var ipEl = document.getElementById('tgMyIp');
    var copyBtn = document.getElementById('tgCopyIp');

    function showMyIp(ip) {
      if (!ipEl) return;
      ipEl.textContent = ip && ip !== '—' ? ip : 'Không lấy được IP — thử F5';
    }

    fetch(root + '/public/my-ip', { cache: 'no-store' })
      .then(function (r) {
        return r.json().catch(function () { return {}; });
      })
      .then(function (b) {
        showMyIp(b && b.my_ip ? String(b.my_ip) : '');
      })
      .catch(function () {
        showMyIp('');
      });

    if (copyBtn) {
      copyBtn.onclick = function () {
        var ip = ipEl ? String(ipEl.textContent || '').trim() : '';
        if (!ip || ip.indexOf('Đang') === 0 || ip.indexOf('Không') === 0) {
          err.textContent = 'Chưa có IP để copy — đợi 1 giây rồi thử lại.';
          return;
        }
        var msg = 'IP xin mở admin web: ' + ip;
        function ok() {
          err.style.color = '#4ade80';
          err.textContent = 'Đã copy — gửi quản lý để kích hoạt IP.';
          setTimeout(function () {
            err.textContent = '';
            err.style.color = '';
          }, 4000);
        }
        if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
          global.navigator.clipboard.writeText(msg).then(ok).catch(function () {
            err.textContent = 'Copy thủ công: ' + ip;
          });
        } else {
          try {
            var ta = document.createElement('textarea');
            ta.value = msg;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            ok();
          } catch (e) {
            err.textContent = 'Copy thủ công: ' + ip;
          }
        }
      };
    }

    document.getElementById('tgTeamGo').onclick = function () {
      err.textContent = '';
      var pass = document.getElementById('tgTeamPass').value || '';
      if (!pass) {
        err.textContent = 'Nhập mật khẩu.';
        return;
      }
      fetch(root + '/team/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass }),
      })
        .then(function (r) {
          return r.json().then(function (b) {
            return { ok: r.ok, body: b };
          });
        })
        .then(function (res) {
          if (!res.ok || !res.body || !res.body.ok) {
            var ecode = res.body && res.body.error;
            if (ecode === 'ip_denied') {
              var rip = res.body && res.body.my_ip ? String(res.body.my_ip) : '';
              err.textContent = 'IP Worker thấy' + (rip ? ' (' + rip + ')' : '') + ' không có trong list — chỉ mở trang GitHub được, không đăng nhập. Extension “fake IP” không đổi IP tới Worker.';
            }
            else if (ecode === 'team_not_configured') err.textContent = 'Đội chưa cấu hình pass trên Worker — báo admin chạy push pass.';
            else if (ecode === 'unknown_team') err.textContent = 'Sai đội.';
            else err.textContent = 'Sai mật khẩu (dùng pass trong team-passwords.local.txt).';
            return;
          }
          writeSession(res.body);
          startSessionWatch();
          overlay.remove();
          if (typeof onOk === 'function') onOk(res.body);
        })
        .catch(function () {
          err.textContent = 'Không kết nối Worker.';
        });
    };
    }

    var cached = readSession();
    if (cached && cached.token) {
      fetch(root + '/team/session', {
        method: 'GET',
        headers: { 'X-Team-Token': String(cached.token) },
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (b) {
            return { ok: r.ok, body: b };
          });
        })
        .then(function (res) {
          if (res.ok && res.body && res.body.ok) {
            var merged = cached;
            if (res.body.site_key) {
              merged = {
                token: cached.token,
                team_id: res.body.team_id || cached.team_id,
                site_key: res.body.site_key,
                label: res.body.label || cached.label,
                admin_username: res.body.admin_username || cached.admin_username,
                branch_chat_id: res.body.branch_chat_id || cached.branch_chat_id || "",
              };
              writeSession(merged);
            }
            startSessionWatch();
            if (typeof onOk === 'function') onOk(merged);
            return;
          }
          clearSession();
          mountLoginUi();
        })
        .catch(function () {
          mountLoginUi();
        });
      return;
    }

    mountLoginUi();
  }

  var _sessionWatchStarted = false;
  function startSessionWatch() {
    if (_sessionWatchStarted) return;
    var secure = !!(global.APP_CONFIG && global.APP_CONFIG.SECURE_TEAM_GATE);
    var root = bridge();
    if (!secure || !root) return;
    _sessionWatchStarted = true;
    setInterval(function () {
      var cached = readSession();
      if (!cached || !cached.token) return;
      fetch(root + '/team/session', {
        method: 'GET',
        headers: { 'X-Team-Token': String(cached.token) },
        cache: 'no-store',
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (b) {
            return { ok: r.ok, body: b };
          });
        })
        .then(function (res) {
          if (res.ok && res.body && res.body.ok) return;
          clearSession();
          try {
            global.location.reload();
          } catch (e) {}
        })
        .catch(function () {});
    }, 40000);
  }

  global.TeamGate = {
    token: teamToken,
    session: readSession,
    logout: clearSession,
    require: showGate,
    startSessionWatch: startSessionWatch,
    apiHeaders: function () {
      var t = teamToken();
      var h = { 'Content-Type': 'application/json' };
      if (t) h['X-Team-Token'] = t;
      var sec = String((global.APP_CONFIG && global.APP_CONFIG.SOCKET_SECRET) || '').trim();
      if (sec) h['X-Flow-Secret'] = sec;
      return h;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);