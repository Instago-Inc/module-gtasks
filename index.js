// Google Tasks helper using gauth@latest and Tasks API.
//
// API (selected):
// - lists({ maxResults?, scope? })
// - listsCreate({ title, scope? })
// - list({ tasklistId, maxResults?, scope? })
// - add({ tasklistId, title, scope? })
// - update({ tasklistId, taskId, title?, scope? })
// - done({ tasklistId, taskId, scope? })
// - undo({ tasklistId, taskId, scope? })
// - remove({ tasklistId, taskId, scope? })
// - clear({ tasklistId, scope? })

(function() {
  const httpx = require('http@latest');
  const auth = require('auth@latest');
  const gauth = require('gauth@latest');
  const qs = require('qs@latest');

  const TASKS_BASE = 'https://tasks.googleapis.com/tasks/v1';
  const DEFAULT_SCOPE = ['tasks'];

  function resolveScope(opts) {
    return (opts && (opts.scope || opts.scopes || opts.services)) || DEFAULT_SCOPE;
  }

  async function request({ path, method, params, bodyObj, scope }) {
    const token = await gauth.auth({ scope: resolveScope({ scope }) });
    let url = TASKS_BASE + '/' + String(path || '').replace(/^\//, '');
    if (params && typeof params === 'object') {
      const q = qs.encode(params);
      if (q) url += '?' + q;
    }
    const headers = Object.assign({ 'Content-Type': 'application/json' }, auth.bearer(token));
    const res = await httpx.json({ url, method: method || 'GET', headers, bodyObj });
    const status = res && res.status;
    const ok = res && (typeof res.ok === 'boolean' ? res.ok : !(status >= 400));
    return { ok, status, data: (res && (res.json || res.raw)) || null, raw: res && res.raw };
  }

  async function lists({ maxResults, scope } = {}) {
    const params = {};
    if (maxResults) params.maxResults = Number(maxResults) || 0;
    return await request({ path: 'users/@me/lists', params, scope });
  }

  async function listsCreate({ title, scope } = {}) {
    if (!title) return { ok: false, error: 'gtasks.listsCreate: title required' };
    return await request({ path: 'users/@me/lists', method: 'POST', bodyObj: { title: String(title) }, scope });
  }

  async function list({ tasklistId, maxResults, scope } = {}) {
    if (!tasklistId) return { ok: false, error: 'gtasks.list: tasklistId required' };
    const params = {};
    if (maxResults) params.maxResults = Number(maxResults) || 0;
    return await request({ path: 'lists/' + encodeURIComponent(tasklistId) + '/tasks', params, scope });
  }

  async function add({ tasklistId, title, scope } = {}) {
    if (!tasklistId || !title) return { ok: false, error: 'gtasks.add: tasklistId/title required' };
    return await request({ path: 'lists/' + encodeURIComponent(tasklistId) + '/tasks', method: 'POST', bodyObj: { title: String(title) }, scope });
  }

  async function update({ tasklistId, taskId, title, scope } = {}) {
    if (!tasklistId || !taskId) return { ok: false, error: 'gtasks.update: tasklistId/taskId required' };
    const body = {};
    if (title) body.title = String(title);
    return await request({ path: 'lists/' + encodeURIComponent(tasklistId) + '/tasks/' + encodeURIComponent(taskId), method: 'PATCH', bodyObj: body, scope });
  }

  async function done({ tasklistId, taskId, scope } = {}) {
    if (!tasklistId || !taskId) return { ok: false, error: 'gtasks.done: tasklistId/taskId required' };
    return await request({ path: 'lists/' + encodeURIComponent(tasklistId) + '/tasks/' + encodeURIComponent(taskId), method: 'PATCH', bodyObj: { status: 'completed' }, scope });
  }

  async function undo({ tasklistId, taskId, scope } = {}) {
    if (!tasklistId || !taskId) return { ok: false, error: 'gtasks.undo: tasklistId/taskId required' };
    return await request({ path: 'lists/' + encodeURIComponent(tasklistId) + '/tasks/' + encodeURIComponent(taskId), method: 'PATCH', bodyObj: { status: 'needsAction', completed: null }, scope });
  }

  async function remove({ tasklistId, taskId, scope } = {}) {
    if (!tasklistId || !taskId) return { ok: false, error: 'gtasks.remove: tasklistId/taskId required' };
    return await request({ path: 'lists/' + encodeURIComponent(tasklistId) + '/tasks/' + encodeURIComponent(taskId), method: 'DELETE', scope });
  }

  async function clear({ tasklistId, scope } = {}) {
    if (!tasklistId) return { ok: false, error: 'gtasks.clear: tasklistId required' };
    return await request({ path: 'lists/' + encodeURIComponent(tasklistId) + '/clear', method: 'POST', scope });
  }

  module.exports = { lists, listsCreate, list, add, update, done, undo, remove, clear };
})();
