/**
 * Serviço de autenticação do painel administrativo.
 * Em produção, substituir por autenticação server-side com JWT/sessões.
 */
const AuthService = (() => {
  const SESSION_KEY = 'forno_lenha_session';
  const SESSION_DURATION = 8 * 60 * 60 * 1000; // 8 horas

  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  let _initialized = false;

  async function initCredentials() {
    if (_initialized) return;
    const username = 'Mauro';
    const password = 'Mauroadmin1029384756';
    AuthService._hash = await hashPassword(username + ':' + password);
    _initialized = true;
  }

  async function login(username, password) {
    await initCredentials();
    const combined = username + ':' + password;
    const hash = await hashPassword(combined);
    if (hash === AuthService._hash) {
      const session = {
        token: hash,
        expiresAt: Date.now() + SESSION_DURATION,
        username: username,
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { success: true };
    }
    return { success: false, message: 'Usuário ou senha incorretos.' };
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function isAuthenticated() {
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
      if (!session) return false;
      if (Date.now() > session.expiresAt) {
        logout();
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  function requireAuth() {
    if (!isAuthenticated()) {
      window.location.href = '../admin/login.html';
      return false;
    }
    return true;
  }

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  return { login, logout, isAuthenticated, requireAuth, getSession, initCredentials };
})();
