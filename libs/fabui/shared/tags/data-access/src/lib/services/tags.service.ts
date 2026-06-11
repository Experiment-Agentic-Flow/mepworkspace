import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Tag, TagType } from '@hcworkspace/fabui/shared/tags/models';
import { TagsDataAccessConfig } from '../config/tags.config';

@Injectable({
  providedIn: 'root',
})
export class TagsService {
  private readonly httpClient = inject(HttpClient);
  private dataAccessConfig: TagsDataAccessConfig = inject(TagsDataAccessConfig);

  getTags(tagType: TagType, query?: string, pageIndex?: number, pageSize?: number): Observable<Tag[]> {
    let params = new HttpParams();

    params = params.set('type', tagType);

    if (query) {
      params = params.set('query', query);
    }

    if (pageIndex !== undefined && pageIndex !== null) {
      params = params.set('pageIndex', String(pageIndex));
    }

    if (pageSize !== undefined && pageSize !== null) {
      params = params.set('pageSize', String(pageSize));
    }

    return this.httpClient.get<Tag[]>(`${this.dataAccessConfig.corsaApiUrl}/tags`, { params });
  }
}
