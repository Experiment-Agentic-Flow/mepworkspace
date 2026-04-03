import { inject, Inject, Injectable, Optional } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { filter, map, startWith } from 'rxjs/operators';
import { WebStorageBehavior, WebStorageContext, WEB_STORAGE_SCOPE } from '@hcworkspace/fabui/shared/web-storage/model';
import { WebStorageDataAccessConfig } from '../config/web-storage.config';

@Injectable({
  providedIn: 'root',
})
export class WebStorageService {
  private readonly dataAccessConfig: WebStorageDataAccessConfig = inject(WebStorageDataAccessConfig);
  @Optional() @Inject(WEB_STORAGE_SCOPE) private readonly scopeContexts: WebStorageContext<unknown>[][] | null = null;
  private readonly changes$ = new Subject<{ key: string; value: unknown | undefined }>();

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

    this.changes$.next({ key: context.key, value });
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

    this.changes$.next({ key: context.key, value: undefined });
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

  watch<T>(context: WebStorageContext<T>): Observable<T | undefined> {
    return this.changes$.pipe(
      filter(change => change.key === context.key),
      map(change => change.value as T | undefined),
      startWith(this.get(context))
    );
  }

  private getRegisteredContexts(): WebStorageContext<unknown>[] {
    return (this.scopeContexts ?? []).flat();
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

  private buildKey(key: string): string {
    return `${this.dataAccessConfig.keyPrefix ?? ''}${key}`;
  }

}
