# fabui/shared/web-storage

Typed, signal-aware browser storage abstraction for the **FabUI** application.  
Wraps `sessionStorage` and `localStorage` behind a unified service with optional cross-tab synchronisation.

---

## Packages

| Nx project                             | Import path                                         | Purpose                                                                                                   |
| -------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `fabui-shared-web-storage-model`       | `@hcworkspace/fabui/shared/web-storage/model`       | Shared types and DI tokens                                                                                |
| `fabui-shared-web-storage-data-access` | `@hcworkspace/fabui/shared/web-storage/data-access` | `WebStorageService`, `WebStorageIdentityService`, `provideWebStorage()`, and `WebStorageDataAccessConfig` |

---

## Concepts

### `WebStorageContext<T>`

A descriptor object that tells the service **where** and **how** to persist a value,
and whether the key should be scoped to the active tenant and/or user.

```ts
interface WebStorageContext<T> {
  key: string; // storage key suffix (prefix is added by config)
  behavior: WebStorageBehavior;
  includeTenant?: boolean; // opt-in — include tenantId in the key (default: false)
  includeUser?: boolean; // opt-in — include userId in the key (default: false)
}
```

### `WebStorageBehavior`

| Value     | Reads from                                           | Writes to        |
| --------- | ---------------------------------------------------- | ---------------- |
| `Session` | `sessionStorage` only                                | `sessionStorage` |
| `Local`   | `localStorage` only                                  | `localStorage`   |
| `Hybrid`  | `sessionStorage` first, falls back to `localStorage` | both storages    |

### Key format and tenant/user scoping

Every key is stored as `{contextPrefix}--c:{context.key}--b:{BEHAVIOR}`.  
The behavior segment (`--b:SESSION`, `--b:LOCAL`, or `--b:HYBRID`) ensures that two contexts with the same `key` but different behaviors never collide in storage.  
The context prefix is built **per context** from `keyPrefix`, `tenantId`, and `userId`
according to the `includeTenant` / `includeUser` flags on the context:

| `includeTenant`   | `includeUser`     | Context prefix                        | Full key example                                                    |
| ----------------- | ----------------- | ------------------------------------- | ------------------------------------------------------------------- |
| `false` / omitted | `false` / omitted | `keyPrefix`                           | `fabui--c:projects.project-list.filter--b:HYBRID`                   |
| `true`            | `false` / omitted | `keyPrefix--t:{tenantId}`             | `fabui--t:myshop--c:projects.project-list.filter--b:HYBRID`         |
| `false` / omitted | `true`            | `keyPrefix--u:{userId}`               | `fabui--u:mike--c:projects.project-list.filter--b:HYBRID`           |
| `true`            | `true`            | `keyPrefix--t:{tenantId}--u:{userId}` | `fabui--t:myshop--u:mike--c:projects.project-list.filter--b:HYBRID` |

`tenantId` and `userId` values are URL-encoded via `encodeURIComponent` before being embedded in the key.

By default (flags omitted or `false`) the key contains **no** tenant or user segment,
making the value accessible across all tenants and users — useful for shared UI preferences
or cross-tenant contexts. Set `includeTenant: true` and/or `includeUser: true` only on
contexts that must be isolated per tenant or user.

> **Guard behaviour:** when `includeTenant: true` but `tenantId` is `null` (or `includeUser: true` but `userId` is `null`), the key resolves to an empty string and all operations (`get`, `set`, `remove`) are no-ops until valid identity values are provided.

`tenantId` and `userId` are read dynamically on every operation from `WebStorageIdentityService` — they can be updated after login by calling `identityService.update()` without recreating the service.

## Setup

### 1 — Register the provider in `AppModule`

`WebStorageDataAccessConfig` now only holds `keyPrefix`. Identity (`tenantId` / `userId`) is managed separately by `WebStorageIdentityService`.

```ts
// apps/fabui/src/app/module-configs/web-storage.config.ts
import { WebStorageDataAccessConfig } from '@hcworkspace/fabui/shared/web-storage/data-access';

export const webStorageConfig: WebStorageDataAccessConfig = {
  keyPrefix: 'fabui',
};

// apps/fabui/src/app/app.module.ts
import { provideWebStorage } from '@hcworkspace/fabui/shared/web-storage/data-access';

@NgModule({
  providers: [provideWebStorage(webStorageConfig)],
})
export class AppModule {}
```

`provideWebStorage()` uses `makeEnvironmentProviders` and must be placed in `providers`, not `imports`.

After the user authenticates, inject `WebStorageIdentityService` and call `update()` to atomically set both fields — the service picks up the new values on the next operation without any restart:

```ts
// e.g. inside an auth effect / login handler
import { WebStorageIdentityService } from '@hcworkspace/fabui/shared/web-storage/data-access';

// inject in a service or effect
private readonly webStorageIdentity = inject(WebStorageIdentityService);

// on login
this.webStorageIdentity.update(loggedInUser.tenantId, loggedInUser.id);

// on logout
this.webStorageIdentity.update(null, null);
```

### 2 — Declare storage contexts and register `WEB_STORAGE_SCOPE` providers

Define contexts in a `web-storage.scope.ts` file inside the relevant `data-access` library.  
Register them with the `WEB_STORAGE_SCOPE` multi-token so `clear()` (without arguments) knows which keys belong to this feature.

```ts
// libs/fabui/projects/data-access/src/lib/web-storage.scope.ts
import { Provider } from '@angular/core';
import { WEB_STORAGE_SCOPE, WebStorageBehavior, WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/model';

export const PROJECT_WIZARD_FORM_DATA_CONTEXT: WebStorageContext<ProjectWizardFormData> = {
  key: 'projects.project-wizard.form-data',
  behavior: WebStorageBehavior.Session, // cleared when the tab closes
  includeTenant: true, // draft is per-tenant
  includeUser: true, // draft is per-user
};

export const PROJECT_LIST_FILTER_CONTEXT: WebStorageContext<ProjectListFilterState> = {
  key: 'projects.project-list.filter',
  behavior: WebStorageBehavior.Hybrid, // persists across tabs via localStorage, overridden per-session
  includeTenant: true, // filter is per-tenant
  includeUser: true, // filter is per-user
};

export const projectsWebStorageScopeProviders: Provider[] = [
  { provide: WEB_STORAGE_SCOPE, useValue: PROJECT_WIZARD_FORM_DATA_CONTEXT, multi: true },
  { provide: WEB_STORAGE_SCOPE, useValue: PROJECT_LIST_FILTER_CONTEXT, multi: true },
];
```

---

## API — `WebStorageIdentityService`

Manages the active `tenantId` / `userId` pair used to scope storage keys.  
Provided in root; inject it wherever identity needs to be updated (auth effects, login handlers).

### `tenantId: Signal<string | null>`

### `userId: Signal<string | null>`

Read-only computed signals reflecting the current identity.

### `update(tenantId, userId): void`

Atomically replaces both identity fields. Pass `null` to either argument to clear that field (e.g. on logout).  
Because both values are updated in a single `signal.set()`, derived signals and in-flight operations always see a consistent pair.

```ts
// Set after login
identityService.update(loggedInUser.tenantId, loggedInUser.id);

// Clear on logout
identityService.update(null, null);
```

---

## API — `WebStorageService`

Inject `WebStorageService` (provided in root) directly into any standalone component or service.

### `get<T>(context): T | undefined`

Reads a value from the appropriate storage tier.  
Returns `undefined` if the key is absent or the stored JSON is corrupted.

```ts
const stored = this.webStorage.get(PROJECT_LIST_FILTER_CONTEXT);
```

### `set<T>(context, value): void`

Serialises `value` as JSON and writes it according to the context behavior.  
Also updates any active `watch()` signal for the same context.

```ts
this.webStorage.set(PROJECT_WIZARD_FORM_DATA_CONTEXT, draft);
```

### `remove<T>(context): void`

Deletes the key from the relevant storage tier(s) and resets the signal to `undefined`.

```ts
this.webStorage.remove(PROJECT_WIZARD_FORM_DATA_CONTEXT);
```

### `clear(context?): void`

- Called **with** a context → equivalent to `remove(context)`.
- Called **without** a context → removes every context registered via `WEB_STORAGE_SCOPE` **and** every context that has an active `watch()` signal, ensuring no in-memory signal is left stale.

```ts
this.webStorage.clear(); // remove all registered and watched contexts
this.webStorage.clear(PROJECT_LIST_FILTER_CONTEXT); // remove one context
```

### `watch<T>(context): Signal<T | undefined>`

Returns an Angular `Signal` that stays in sync with storage writes made through the service **and** with native `StorageEvent` updates fired by other browser tabs (local storage only).  
Multiple calls with the same context return the same signal instance.

```ts
readonly filterState = this.webStorage.watch(PROJECT_LIST_FILTER_CONTEXT);
// use in template: {{ filterState()?.viewMode }}
```

---

## Usage in FabUI projects

### Project Wizard — session draft persistence

`ProjectWizardComponent` restores a draft on construction and auto-saves it on every change via an Angular `effect`:

```ts
// libs/fabui/projects/feature – project-wizard.component.ts
constructor() {
  const storedDraft = this.webStorage.get(PROJECT_WIZARD_FORM_DATA_CONTEXT);
  if (storedDraft) {
    this.draft.set({ ...INITIAL_PROJECT_DRAFT, ...storedDraft });
  }

  effect(() => {
    this.webStorage.set(PROJECT_WIZARD_FORM_DATA_CONTEXT, this.draft() as ProjectWizardFormData);
  });
}
```

The draft is scoped to `Session` storage, so it is cleared automatically when the browser tab closes.

### Project List — filter state persistence

`ProjectListPageComponent` reads the stored filter state during URL query-param synchronisation, falls back to stored values when params are absent, and persists all filter signals back to storage on every change:

```ts
// libs/fabui/projects/feature – project-list-page.component.ts
constructor() {
  const storedState = this.webStorage.get(PROJECT_LIST_FILTER_CONTEXT);

  // Restore: URL params take precedence; stored state fills in when params are absent.
  this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
    const nextViewMode = this.isViewMode(params.get('view'))
      ? params.get('view')!
      : (storedState?.viewMode ?? 'grid');
    this.viewMode.set(nextViewMode);
    // … similar for searchTerm, searchTags, searchFields, sortField, sortOrder
  });

  // Persist: write all filter signals to storage whenever any of them change.
  effect(() => {
    if (this.syncingFromUrl()) return;
    this.webStorage.set(PROJECT_LIST_FILTER_CONTEXT, {
      viewMode: this.viewMode(),
      searchTerm: this.searchTerm(),
      searchTags: this.searchTags(),
      searchFields: this.searchFields(),
      sortField: this.sortField(),
      sortOrder: this.sortOrder(),
    });
  });
}
```

`Hybrid` behavior keeps the filter alive across reloads (localStorage) while still allowing per-session overrides (sessionStorage takes precedence). The persist effect skips writes while `syncingFromUrl` is `true` to avoid persisting intermediate values during the initial URL parse.

---

## Cross-context synchronisation

The service attaches a native `storage` event listener during construction.  
It monitors **both** `localStorage` and `sessionStorage` storage areas. When an external browsing context
(another tab, an iframe, or a popup opened from the same origin) modifies a key that matches a watched
context, the corresponding `watch()` signal is updated automatically — no polling required.

Key matching is **context-aware**: the expected storage key (including the `--b:{BEHAVIOR}` suffix) is rebuilt from the context on every event, so a context with `includeTenant: false`
correctly matches `fabui--c:some-key--b:LOCAL` even when a `tenantId` is configured at the app level,
while a context with `includeTenant: true` only matches keys that include the current tenant segment.

---

## Error handling

All storage operations are wrapped in `try/catch` blocks:

- `set` silently drops the write if the storage API throws (e.g. quota exceeded, security error) or if the serialised value exceeds `MAX_VALUE_CHARS` (50 000 characters). The in-memory `watch()` signal is **only updated when the write succeeds**, preventing divergence between storage and signal state.
- `remove` silently no-ops on storage errors; the signal is reset only when the remove succeeds.
- `get` / `watch` return `undefined` for missing or malformed JSON.
- The service is SSR-safe: it guards every access to `window` with a `typeof window !== 'undefined'` check.

---

## Testing

Unit tests live at:
`libs/fabui/shared/web-storage/data-access/src/lib/services/web-storage.service.spec.ts`

Run with:

```bash
npx nx test fabui-shared-web-storage-data-access
```

Key test scenarios:

- `Session` / `Local` / `Hybrid` read–write isolation
- `Session` and `Local` contexts sharing the same `key` are fully independent (distinct `--b:` suffixes)
- JSON corruption → `undefined` returned
- `watch()` signal reactivity (set, remove, cross-tab `StorageEvent` for both `localStorage` and `sessionStorage`)
- Graceful handling of unavailable storage APIs (localStorage or sessionStorage, or both)
- Listener cleanup on service destruction
- Value exceeding `MAX_VALUE_CHARS` is silently dropped; in-memory signal is not updated
- Compound prefix: key format for all `tenantId`/`userId` combinations
- Data isolation between tenants and between users within the same tenant
- Dynamic `tenantId`/`userId` update via `WebStorageIdentityService.update()` without recreating the service
- `StorageEvent` routing with compound prefix (valid match and prefix mismatch)
- Context-level `includeTenant` / `includeUser` flags: key format for all flag combinations
- Cross-tenant/cross-user data sharing when flags are omitted or `false`
- Cross-tab `StorageEvent` routing respects context-level flags (not app-level prefix)
- No-op guard: operations with `includeTenant: true` / `includeUser: true` when the corresponding identity value is `null`
