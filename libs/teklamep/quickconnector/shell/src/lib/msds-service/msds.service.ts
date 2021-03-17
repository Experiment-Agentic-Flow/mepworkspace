/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { UserConfig } from '../user-config/user-config';
import { Entity } from '../util/element-model';

@Injectable({
  providedIn: 'root'
})
export class MsdsService {
  constructor(private client: HttpClient, @Inject('msdsApiUrl') private msdsApiUrl: string) {
    this.msdsApiUrl = msdsApiUrl;
  }

  getComponents(ids: string[]): Observable<Entity[]> {
    let params = new HttpParams();

    if (ids.length < 1){
      return;
    }

    ids.forEach(id => {
      params = params.append('ids', id);
    });

    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${UserConfig.GetAccessToken}`
      }),
      params
    };

    return this.client.get<Entity[]>(this.msdsApiUrl, httpOptions);
  }
}
