import { DestroyRef, inject, Injectable, Signal, signal, WritableSignal } from '@angular/core';
import { WebStorageBehavior, WebStorageContext, WEB_STORAGE_SCOPE } from '@hcworkspace/fabui/shared/web-storage/models';
import { WebStorageDataAccessConfig } from '../config/web-storage.config';
import { WebStorageIdentityService } from './web-storage-identity.service';

@Injectable({
  providedIn: 'root',
})
export class WebStorageService {
  private readonly dataAccessConfig: WebStorageDataAccessConfig = inject(WebStorageDataAccessConfig);
  private readonly identityService: WebStorageIdentityService = inject(WebStorageIdentityService);
  private readonly scopeContexts: WebStorageContext<unknown>[] | null = inject(WEB_STORAGE_SCOPE, { optional: true });
  private static readonly MAX_VALUE_CHARS = 50_000;

  private readonly contextSignals = new Map<
    string,
    { sig: WritableSignal<unknown>; context: WebStorageContext<unknown> }
  >();
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor() {
    this.initStorageEventListener();
  }

  get<T>(context: WebStorageContext<T>): T | undefined {
    const key = this.buildKey(context);
    if (key === '') {
      return undefined;
    }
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
    const key = this.buildKey(context);
    if (key === '') {
      return;
    }
    let written = false;

    if (context.behavior === WebStorageBehavior.Session) {
      written = this.writeToStorage(this.getSessionStorage(), key, value);
    } else if (context.behavior === WebStorageBehavior.Local) {
      written = this.writeToStorage(this.getLocalStorage(), key, value);
    } else {
      const sessionWritten = this.writeToStorage(this.getSessionStorage(), key, value);
      const localWritten = this.writeToStorage(this.getLocalStorage(), key, value);
      written = sessionWritten || localWritten;
    }

    if (written) {
      (this.contextSignals.get(this.getContextSignalKey(context))?.sig as WritableSignal<T> | undefined)?.set(value);
    }
  }

  remove<T>(context: WebStorageContext<T>): void {
    const key = this.buildKey(context);
    if (key === '') {
      return;
    }
    let removed = false;

    if (context.behavior === WebStorageBehavior.Session) {
      removed = this.removeFromStorage(this.getSessionStorage(), key);
    } else if (context.behavior === WebStorageBehavior.Local) {
      removed = this.removeFromStorage(this.getLocalStorage(), key);
    } else {
      const sessionRemoved = this.removeFromStorage(this.getSessionStorage(), key);
      const localRemoved = this.removeFromStorage(this.getLocalStorage(), key);
      removed = sessionRemoved || localRemoved;
    }

    if (removed) {
      this.contextSignals.get(this.getContextSignalKey(context))?.sig.set(undefined);
    }
  }

  clear(context?: WebStorageContext<unknown>): void {
    if (context) {
      this.remove(context);
      return;
    }

    const clearedKeys = new Set<string>();
    for (const registeredContext of this.getRegisteredContexts()) {
      this.remove(registeredContext);
      clearedKeys.add(this.getContextSignalKey(registeredContext));
    }
    for (const [signalKey, entry] of this.contextSignals) {
      if (!clearedKeys.has(signalKey)) {
        this.remove(entry.context);
      }
    }
  }

  watch<T>(context: WebStorageContext<T>): Signal<T | undefined> {
    const signalKey = this.getContextSignalKey(context);
    const existing = this.contextSignals.get(signalKey);
    if (existing) {
      return existing.sig as Signal<T | undefined>;
    }
    const sig = signal<T | undefined>(this.get(context));
    this.contextSignals.set(signalKey, { sig: sig as WritableSignal<unknown>, context });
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

      if (event.key === null) {
        return;
      }

      for (const entry of this.contextSignals.values()) {
        const entryKey = this.buildKey(entry.context);
        if (entryKey === '' || event.key !== entryKey) {
          continue;
        }

        if (event.newValue === null) {
          entry.sig.set(undefined);
        } else {
          try {
            entry.sig.set(JSON.parse(event.newValue));
          } catch {
            entry.sig.set(undefined);
          }
        }
        return;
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

  private writeToStorage(storage: Storage | null, key: string, value: unknown): boolean {
    if (!storage) {
      return false;
    }

    const serialized = JSON.stringify(value);
    if (serialized.length > WebStorageService.MAX_VALUE_CHARS) {
      // Do not attempt to write to storage if the value is too large, as it would throw an error.
      return false;
    }

    try {
      storage.setItem(key, serialized);
      return true;
    } catch (error) {
      // Ignore quota exceeded errors or any other errors that can occur during writing to storage.
      return false;
    }
  }

  private removeFromStorage(storage: Storage | null, key: string): boolean {
    if (!storage) {
      return false;
    }

    try {
      storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  private buildContextPrefix(context: WebStorageContext<unknown>): string {
    const base = this.dataAccessConfig.keyPrefix ?? '';
    const tenantId = context.includeTenant === true ? this.identityService.tenantId() : null;
    const userId = context.includeUser === true ? this.identityService.userId() : null;

    if (context.includeTenant === true && !tenantId) {
      return '';
    }
    if (context.includeUser === true && !userId) {
      return '';
    }

    if (tenantId && userId) {
      return `${base}--t:${encodeURIComponent(tenantId)}--u:${encodeURIComponent(userId)}`;
    }
    if (tenantId) {
      return `${base}--t:${encodeURIComponent(tenantId)}`;
    }
    if (userId) {
      return `${base}--u:${encodeURIComponent(userId)}`;
    }
    return base;
  }

  private buildKey<T>(context: WebStorageContext<T>): string {
    const prefix = this.buildContextPrefix(context);
    if (prefix === '') {
      return '';
    }
    return `${prefix}--c:${context.key}--b:${context.behavior}`;
  }

  private getContextSignalKey<T>(context: WebStorageContext<T>): string {
    return `${context.key}|${context.behavior}|${context.includeTenant ?? false}|${context.includeUser ?? false}`;
  }
}
