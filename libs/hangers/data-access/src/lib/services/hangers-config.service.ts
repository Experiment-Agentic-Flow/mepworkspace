/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { mergeMap, map } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { HangersConfigServiceProvider } from './hangers-config-service-provider';

@Injectable({
  providedIn: 'root'
})
export class HangersConfigService extends HangersConfigServiceProvider {
  constructor(private http: HttpClient, private route: ActivatedRoute) {
    super();
  }

  public getParamsFromUrl(key: string) {
    return this.route.snapshot.queryParamMap.get(key);
  }

  public loadConfig() {
    return this.http.get('assets/config.json').toPromise();
  }

  public loadDefaultConfig() {
    return this.http.get('assets/default-config.json').toPromise();
  }

  public getDefaultUrl(platform?: string): Observable<string> {
    if (platform === null) {
      alert("attept to get url");
      return this.getUrl();
    }

    return this.http.get<any>('assets/config.json').pipe(
      map(config => {
        if (!(platform in config)) {
          console.error("Platform: '" + platform + "' cannot be found in the configuration file!");
        }
        return config[platform];
      })
    );
  }

  private getUrl(): Observable<string> {
    return this.http.get<string>('assets/config.json').pipe(
      mergeMap(urls => {
        return this.http.get<any>('assets/default-config.json').pipe(
          map(enviroment => {
            return urls[enviroment.default];
          })
        );
      })
    );
  }
}
