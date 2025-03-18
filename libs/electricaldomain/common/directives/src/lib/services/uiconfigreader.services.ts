import { inject, Injectable, DestroyRef } from "@angular/core";
import { LoadedUiConfig, UiConfig, UiLoader } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { catchError, from, Observable, of, shareReplay, tap, withLatestFrom } from "rxjs";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { customerConfigRoute } from "libs/electricaldomain/common/data-access/src/lib/common.constants";

@Injectable({
  providedIn: 'root'
})
export class UiConfigReaderService {
  configs$: Observable<any>;
  private configs = new Map<string, UiConfig>();
  private cache = new Map<string, Observable<LoadedUiConfig>>();
  private destroyRef = inject(DestroyRef);
  private clientCfg: string;

  constructor() {
    this.configs$ = of(this.configs);
    this.clientCfg = '';

    this.destroyRef.onDestroy(() => {
      // As a root provider, this service is destroyed with when the application is destroyed.
      // Cached values retain `this`, causing circular references that block garbage collection,
      // leading to memory leaks during server-side rendering.
      this.cache.clear();
    });
  }

  // Method to load the client configuration mentioned in the provided loader
  load(client: string, inlineLoader: UiLoader): Observable<LoadedUiConfig> {
    if (!client || client.length <= 0) {
      return of({});
    }

    const cached = this.cache.get(client);
    if (cached) {
      return cached;
    }
    let loaderClient = inlineLoader;
    var loadConfig$ = from(loaderClient);
    this.cache.set(client, loadConfig$);
    const load$ = loadConfig$.pipe(
      tap(
        (cfg) => {
          for (const [key, value] of Object.entries(flattenToUiConfig(cfg))) {
            this.configs.set(key, value);
          }
        }
      ),
      catchError((error) => {
        console.log(`Error while trying to load "${client}"`, error);
        return of({});
      }),
      shareReplay(1),
      takeUntilDestroyed(this.destroyRef),
    );
    return load$;
  }

  async reinitialize(client: string, inlineLoader: UiLoader) {
    if (!client || client.length <= 0) {
      return of({});
    }

    const cached = this.cache.get(client);
    if (cached) {
      return cached;
    }
    let loaderClient = inlineLoader;
    var loadConfig$ = from(loaderClient);
    this.cache.set(client, loadConfig$);
    const load$ = await loadConfig$.pipe(
      tap(
        (cfg) => {
          for (const [key, value] of Object.entries(flattenToUiConfig(cfg))) {
            this.configs.set(key, value);
          }
        }
      ),
      catchError((error) => {
        console.log(`Error while trying to load "${client}"`, error);
        return of({});
      }),
      shareReplay(1),
      takeUntilDestroyed(this.destroyRef),
    );
    return load$;
  }

  getUiConfig(key: string | undefined ): UiConfig {

    if (key) {
      const val = this.configs.get(key);
      if (val !== undefined) {
        return val;
      }
    }

    if (this.clientCfg.length > 0) {
      const configsForClient$ = this.cache.get(this.clientCfg);
      if (configsForClient$) {
        const subs$ = configsForClient$.pipe(
          tap(
            (cfg) => {
              for (const [key, value] of Object.entries(flattenToUiConfig(cfg))) {
                this.configs.set(key, value);
              }
            }
          ),
          catchError((error) => {
            console.log(`Error while trying to load "${this.clientCfg}"`, error);
            return of({});
          }),
          shareReplay(1),
          takeUntilDestroyed(this.destroyRef),
        ).subscribe(() => {
          if (key) {
            const val = this.configs.get(key);
            if (val !== undefined) {
              return val;
            }
          }
          return {
            visible: true
          };
        });
      }
    }
      return {
        visible: true
      };
    }

    setClientConfiguration(clientCfg: string){
      this.clientCfg = clientCfg;
    }


  }

export function unflatten(obj: LoadedUiConfig): LoadedUiConfig {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const keys = key.split('.');
    let current = result;

    keys.forEach((key, i) => {
      if (i === keys.length - 1) {
        current[key] = value;
      } else {
        current[key] ??= {};
        current = current[key] as Record<string, unknown>;
      }
    });
  }

  return result;
}

export function isObject(item: unknown): item is Record<string, unknown> {
  return !!item && typeof item === 'object' && !Array.isArray(item);
}

export function flatten(obj: LoadedUiConfig, clientKey: string): LoadedUiConfig {
  const result: Record<string, unknown> = {};

  function recurse(curr: unknown, prop: string, clientKey: string) {
    if (curr === null) {
      result[prop] = null;
    } else if (isObject(curr)) {
      for (const [key, value] of Object.entries(curr)) {
        let recKey = prop ? `${prop}.${key}` : key;
        if (clientKey.length > 0) {
          recKey = `${clientKey}.${recKey}`;
        }
        recurse(value, recKey, '');
      }
    } else {
      result[prop] = curr;
    }
  }
  recurse(obj, '', clientKey);
  return result;
}

export function flattenToUiConfig(obj: LoadedUiConfig): LoadedUiConfig {
  const result: Record<string, unknown> = {};

  function recurse(curr: unknown, prop: string) {
    if (curr === null) {
      result[prop] = null;
    } else if (isObject(curr)) {
      for (const [key, value] of Object.entries(curr)) {
        let uiCfg = value as UiConfig;
        if ((uiCfg !== null && uiCfg !== undefined && Object.keys(uiCfg).length > 0 && uiCfg.visible !== undefined)) {
          result[prop ? `${prop}.${key}` : key] = uiCfg;
        } else {
          recurse(value, prop ? `${prop}.${key}` : key);
        }
      }
    } else {
      result[prop] = curr;
    }
  }
  recurse(obj, '');
  return result;
}

function getCustomerCfgFromLocalStorage(): string | null {
  const custcfg = localStorage.getItem(customerConfigRoute);
  if (custcfg && custcfg.length > 0) {
    return custcfg;
  }
  return null;
}

function setCustomerCfgToLocalStorage(custCfg: string | null) {
  if (custCfg && custCfg.length > 0) {
    localStorage.setItem(customerConfigRoute, custCfg);
  }
}
