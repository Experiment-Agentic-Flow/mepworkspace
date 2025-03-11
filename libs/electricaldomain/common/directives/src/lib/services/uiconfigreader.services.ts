import { HttpClient, provideHttpClient } from '@angular/common/http';
import { inject, Inject, Injectable, DestroyRef } from "@angular/core";
import { ActivatedRoute, ActivatedRouteSnapshot } from '@angular/router';
import { TranslocoService } from "@ngneat/transloco";
import { ApplyResponse, UiConfig } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { from, Observable, of, shareReplay, tap } from "rxjs";
import { customerConfigRoute } from "libs/electricaldomain/common/data-access/src/lib/common.constants";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


let service: UiConfigReaderService;

/**
   * Gets the config of a key
   *
*/
export function getConfig(key: string): UiConfig {
  return service.getUiConfig(key);
}

export type LoadedUiConfig<T = any> = Record<string, T>;

@Injectable({
  providedIn: 'root'
})
export class UiConfigReaderService {
  configs$: Observable<any>;
  private configs = new Map<string, UiConfig>();
  // private cache = new Map<string, Observable<UiConfig>>();
  private cache = new Map<string, Observable<LoadedUiConfig>>();
  private configKey: string | null;
  private loadedUiConfig: Record<string, any> = {};
  private destroyRef = inject(DestroyRef);

  constructor(route: ActivatedRoute, private httpClient: HttpClient) {
    service = this;
    this.configKey = route.snapshot.queryParamMap.get(customerConfigRoute);
    this.configs$ = of(this.configs);

    this.destroyRef.onDestroy(() => {
      // As a root provider, this service is destroyed with when the application is destroyed.
      // Cached values retain `this`, causing circular references that block garbage collection,
      // leading to memory leaks during server-side rendering.
      this.cache.clear();
    });
  }

  // load(): Observable<Record<string, any>> {
  //     let path = `./../../assets/i18n/${this.configKey}.json`;

  //     const cached = this.cache.get(this.configKey!);
  //     if (cached) {
  //       return cached;
  //     }

  //     this.httpClient.get(path).subscribe(console.log);

  //     //let loadConfig$ = this.httpClient.get(path) as Observable<any>;

  //     var loadConfig$ = from(import(path).then((res) => res.default ? res.default : res));

  //     this.cache.set(this.configKey!, loadConfig$);

  //     return loadConfig$;

  // }

  load(path: string, inlineLoader: Promise<LoadedUiConfig>): Observable<LoadedUiConfig> {

    const cached = this.cache.get(path);
    if (cached) {
      return cached;
    }

    //this.httpClient.get(path).subscribe(console.log);

    //let loadConfig$ = this.httpClient.get(path) as Observable<any>;

    var loadConfig$ = from(inlineLoader);

    this.cache.set(this.configKey!, loadConfig$);

    const load$ = loadConfig$.pipe(
      tap(
        (cfg) => {
          // console.log("config", cfg)
          // console.log("unflatten", this.unflatten1(cfg))
          console.log("flatten", flatten1(cfg))
          for(const [key, value] of Object.entries(flatten1(cfg))){
            console.log("key:value", key, value);
            this.configs.set(key, value);
          }
        }
      ),
      shareReplay(1),
      takeUntilDestroyed(this.destroyRef),
    )
    //.subscribe(() => console.log("Test123"));

    //return loadConfig$;
    return load$;

  }

  // getVisibility(key: string | undefined): boolean {
  //   // const load$ = this.load().pipe(
  //   //     tap(() => {
  //   //         console.log;
  //   //     })
  //   // )
  //   if(key){
  //     const val = this.configs.get(key);
  //     if(val !== undefined){
  //       return val;
  //     }
  
  //   }
  //   return true;
  // }


  getUiConfig(key: string | undefined): UiConfig {
    // const load$ = this.load().pipe(
    //     tap(() => {
    //         console.log;
    //     })
    // )
    if(key){
      const val = this.configs.get(key);
      if(val !== undefined){
        console.log("UiConfig:", val);
        return val;
      }
  
    }
    return {
      visible: true
    };
  }

  unflatten(obj: Record<string, unknown>): Record<string, unknown> {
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

  unflatten1(obj: LoadedUiConfig): LoadedUiConfig {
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

  
}

export function isObject(item: unknown): item is Record<string, unknown> {
  return !!item && typeof item === 'object' && !Array.isArray(item);
}

export function flatten(obj: LoadedUiConfig): LoadedUiConfig {
  const result: Record<string, unknown> = {};

  function recurse(curr: unknown, prop: string) {
    if (curr === null) {
      result[prop] = null;
    } else if (isObject(curr)) {
      for (const [key, value] of Object.entries(curr)) {
        recurse(value, prop ? `${prop}.${key}` : key);
      }
    } else {
      result[prop] = curr;
    }
  }

  recurse(obj, '');
  return result;
}

export function flatten1(obj: LoadedUiConfig): LoadedUiConfig {
  const result: Record<string, unknown> = {};

  function recurse(curr: unknown, prop: string) {
    if (curr === null) {
      result[prop] = null;
    } else if (isObject(curr)) {
      for (const [key, value] of Object.entries(curr)) {
        console.log("kvp", key, value);
        let uiCfg = value as UiConfig;
        if ((uiCfg !== null && uiCfg !== undefined && Object.keys(uiCfg).length > 0 && uiCfg.visible !== undefined)) {
          result[prop ? `${prop}.${key}` : key] = uiCfg;
        } else {
          recurse(value, prop ? `${prop}.${key}` : key);
        }
        //console.log("JSON Parse", JSON.parse(value as string))

      }
    } else {
      result[prop] = curr;
    }
  }

  recurse(obj, '');
  return result;
}