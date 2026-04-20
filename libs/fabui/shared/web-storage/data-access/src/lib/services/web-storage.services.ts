import { DestroyRef, inject, Injectable, Signal, signal, WritableSignal } from '@angular/core';
import { WebStorageBehavior, WebStorageContext, WEB_STORAGE_SCOPE } from '@hcworkspace/fabui/shared/web-storage/model';
import { WebStorageDataAccessConfig } from '../config/web-storage.config';

@Injectable({
  providedIn: 'root',
})
export class WebStorageService {
  private readonly dataAccessConfig: WebStorageDataAccessConfig = inject(WebStorageDataAccessConfig);
  private readonly scopeContexts: WebStorageContext<unknown>[] | null = inject(WEB_STORAGE_SCOPE, { optional: true });
  private readonly contextSignals = new Map<string, WritableSignal<unknown>>();
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor() {
    this.initStorageEventListener();
  }

  get<T>(context: WebStorageContext<T>): T | undefined {
    const key = this.buildKey(context.key);
    const sessionValue = this.readFromStorage<T>(this.getSessionStorage(), key);

    if (context.behavior === WebStorageBehavior.Session) {
      return sessionValue;
    }

    if (context.behavior === WebStorageBehavior.Local) {
      return this.readFromStorage<T>(this.getLocalStorage(), key);
    }

    return sessionValue ?? this.readFromStorage<T>(this.getLocalStorage(), key);
  }

  set<T>(context: WebStorageContext<T>, value: T): void {
    const key = this.buildKey(context.key);

    if (context.behavior === WebStorageBehavior.Session) {
      this.writeToStorage(this.getSessionStorage(), key, value);
    } else if (context.behavior === WebStorageBehavior.Local) {
      this.writeToStorage(this.getLocalStorage(), key, value);
    } else {
      this.writeToStorage(this.getSessionStorage(), key, value);
      this.writeToStorage(this.getLocalStorage(), key, value);
    }

    (this.contextSignals.get(context.key) as WritableSignal<T> | undefined)?.set(value);
  }

  remove<T>(context: WebStorageContext<T>): void {
    const key = this.buildKey(context.key);

    if (context.behavior === WebStorageBehavior.Session) {
      this.removeFromStorage(this.getSessionStorage(), key);
    } else if (context.behavior === WebStorageBehavior.Local) {
      this.removeFromStorage(this.getLocalStorage(), key);
    } else {
      this.removeFromStorage(this.getSessionStorage(), key);
      this.removeFromStorage(this.getLocalStorage(), key);
    }

    this.contextSignals.get(context.key)?.set(undefined);
  }

  clear(context?: WebStorageContext<unknown>): void {
    if (context) {
      this.remove(context);
      return;
    }

    for (const registeredContext of this.getRegisteredContexts()) {
      this.remove(registeredContext);
    }
  }

  watch<T>(context: WebStorageContext<T>): Signal<T | undefined> {
    const existing = this.contextSignals.get(context.key);
    if (existing) {
      return existing as Signal<T | undefined>;
    }
    const sig = signal<T | undefined>(this.get(context));
    this.contextSignals.set(context.key, sig as WritableSignal<unknown>);
    return sig;
  }

  private initStorageEventListener(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const localStorage = this.getLocalStorage();
    const sessionStorage = this.getSessionStorage();

    if (!localStorage && !sessionStorage) {
      return;
    }

    const handler = (event: StorageEvent): void => {
      const isTrackedStorage =
        (localStorage !== null && event.storageArea === localStorage) ||
        (sessionStorage !== null && event.storageArea === sessionStorage);

      if (!isTrackedStorage) {
        return;
      }

      const prefixWithContext = `${this.buildCompoundPrefix()}--c:`;
      if (event.key === null || !event.key.startsWith(prefixWithContext)) {
        return;
      }

      const contextKey = event.key.slice(prefixWithContext.length);
      const sig = this.contextSignals.get(contextKey);
      if (!sig) {
        return;
      }

      if (event.newValue === null) {
        sig.set(undefined);
      } else {
        try {
          sig.set(JSON.parse(event.newValue));
        } catch {
          sig.set(undefined);
        }
      }
    };

    window.addEventListener('storage', handler);
    this.destroyRef.onDestroy(() => window.removeEventListener('storage', handler));
  }

  private getRegisteredContexts(): WebStorageContext<unknown>[] {
    return this.scopeContexts ?? [];
  }

  private getSessionStorage(): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      return window.sessionStorage ?? null;
    } catch {
      return null;
    }
  }

  private getLocalStorage(): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      return window.localStorage ?? null;
    } catch {
      return null;
    }
  }

  private readFromStorage<T>(storage: Storage | null, key: string): T | undefined {
    if (!storage) {
      return undefined;
    }

    const stringValue = storage.getItem(key);
    if (stringValue === null) {
      return undefined;
    }

    try {
      return JSON.parse(stringValue) as T;
    } catch {
      return undefined;
    }
  }

  private writeToStorage(storage: Storage | null, key: string, value: unknown): void {
    if (!storage) {
      return;
    }

    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      return;
    }
  }

  private removeFromStorage(storage: Storage | null, key: string): void {
    if (!storage) {
      return;
    }

    try {
      storage.removeItem(key);
    } catch {
      return;
    }
  }

  private buildCompoundPrefix(): string {
    const base = this.dataAccessConfig.keyPrefix ?? '';
    const { tenantId, userId } = this.dataAccessConfig;

    if (tenantId && userId) {
      return `${base}--t:${tenantId}--u:${userId}`;
    }
    if (tenantId) {
      return `${base}--t:${tenantId}`;
    }
    if (userId) {
      return `${base}--u:${userId}`;
    }
    return base;
  }

  private buildKey(key: string): string {
    return `${this.buildCompoundPrefix()}--c:${key}`;
  }

}
