# module/gtasks - V8 module

Keep lightweight task lists in sync with your workflows using a small wrapper around Google Tasks. It is designed to fit neatly into automations that need a quick list, add, or complete step without extra ceremony.

This module is part of the Instago V8 runtime ecosystem. Learn more at https://instago.ai.

## Technical reference

Exports:
- `lists({ maxResults?, scope? })`
- `listsCreate({ title, scope? })`
- `list({ tasklistId, maxResults?, scope? })`
- `add({ tasklistId, title, scope? })`
- `update({ tasklistId, taskId, title?, scope? })`
- `done({ tasklistId, taskId, scope? })`
- `undo({ tasklistId, taskId, scope? })`
- `remove({ tasklistId, taskId, scope? })`
- `clear({ tasklistId, scope? })`

Usage:
```js
const gauth = require('gauth@latest');
const gtasks = require('gtasks@latest');

// Configure gauth before using gtasks (see gauth@latest for options).
gauth.configure({ /* ... */ });
```

Configuration:
- This module does not read any env keys directly.
- Configure `gauth@latest` and pass `scope` to methods when needed. If omitted, the default scope is `tasks`.

Examples:
```js
const gtasks = require('gtasks@latest');

await gtasks.lists({ maxResults: 50 });
await gtasks.listsCreate({ title: 'Inbox' });
```

```js
const gtasks = require('gtasks@latest');

await gtasks.list({ tasklistId, maxResults: 50 });
await gtasks.add({ tasklistId, title: 'Task title' });
await gtasks.update({ tasklistId, taskId, title: 'New title' });
await gtasks.done({ tasklistId, taskId });
await gtasks.undo({ tasklistId, taskId });
await gtasks.remove({ tasklistId, taskId });
await gtasks.clear({ tasklistId });
```
