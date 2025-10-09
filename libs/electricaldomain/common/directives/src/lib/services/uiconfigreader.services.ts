import { inject, Injectable, DestroyRef } from "@angular/core";
import { LoadedUiConfig, UiConfig, UiLoader } from '../../../../data-access/src/lib/common.models';
import { catchError, from, Observable, of, shareReplay, tap } from "rxjs";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root'
})
export class UiConfigReaderService {
  configs$: Observable<any>;
  private configs = new Map<string, UiConfig>();
  private cache = new Map<string, Observable<LoadedUiConfig>>();
  private destroyRef = inject(DestroyRef);
  private clientCfg: string;
  initialized: boolean = false;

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
    let loadConfig$ = from(loaderClient);
    this.cache.set(client, loadConfig$);
    const load$ = loadConfig$.pipe(
      tap(
        (cfg) => {
          for (const [key, value] of Object.entries(flattenToUiConfig(cfg))) {
            this.configs.set(key, value);
          }
          this.initialized = true;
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

  //Method to get the UiConfig for a given string.
  getUiConfig(key: string | undefined): UiConfig {
    if (key) {
      const val = this.configs.get(key);
      if (val !== undefined) {
        return val;
      }
    }

    //Fallback logic to attempt to load the configs from the Client Cfg if set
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

  //Method to set the client configuration.
  //At this point we are allowing the Component to be in control of setting this. 
  //At a future point we may contemplate using the ActivatedRoute service.
  setClientConfiguration(clientCfg: string) {
    this.clientCfg = clientCfg;
  }

  getClientConfiguration() {
    return this.clientCfg;
  }
}

function isObject(item: unknown): item is Record<string, unknown> {
  return !!item && typeof item === 'object' && !Array.isArray(item);
}

//Function to check if the object is of type UiConfig.
function isInstanceOfUiConfig(object: unknown) : object is UiConfig {
  return !!object && typeof object === 'object' && !Array.isArray(object) && 'visible' in object;
}


//Function to flatten the keys from the config files to a UiConfig object as value.
export function flattenToUiConfig(obj: LoadedUiConfig): LoadedUiConfig {
  const result: Record<string, unknown> = {};

  function recurse(curr: unknown, prop: string) {
    if (curr === null) {
      result[prop] = null;
    } else if (isObject(curr)) {
      for (const [key, value] of Object.entries(curr)) {
        if (isInstanceOfUiConfig(value)) {
          result[prop ? `${prop}.${key}` : key] = value;
        } 
        else {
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