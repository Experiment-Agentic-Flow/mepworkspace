/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpRequest, HttpMethod } from '../models/http-request.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpService {
  private baseUrl: string;
  private url: any;
  constructor(private httpClient: HttpClient) {}

  public downloadFile(request: HttpRequest): Observable<any> {
    return this.httpClient.get(request.path, {
      responseType: 'arraybuffer'
    });
  }

  public executeRequest<T>(request: HttpRequest): Observable<T> {
    switch (request.httpMethod) {
      case HttpMethod.GET: {
        return this.httpClient.get<T>(request.path);
      }
      case HttpMethod.POST: {
        return this.httpClient.post<T>(request.path, request.body);
      }
      case HttpMethod.PUT: {
        return this.httpClient.put<T>(request.path, request.body);
      }
      case HttpMethod.DELETE: {
        return this.httpClient.delete<T>(request.path);
      }
    }
  }
}
