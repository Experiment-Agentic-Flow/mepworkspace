/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IContentProviderService } from '../interfaces/content-provider-interface';
import { UserConfig } from '../user-config/user-config';
import { Entity } from '../util/element-model';

@Injectable({
  providedIn: 'root'
})
export class MsdsService implements IContentProviderService {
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

    return this.client.get(this.msdsApiUrl, httpOptions)
    .pipe(map(response => this.mapEntities(response)));
  }

  mapEntities(response: any): Entity[] {
    const entities: Entity[] = [];
    
    response.forEach(item => {
      const entity = new Entity();
      entity.id = item.id;
      entity.catalogArticleProperties = item.attributeSets.catalogArticle.data;
      entities.push(entity);
    });
    return entities;
  }
}
