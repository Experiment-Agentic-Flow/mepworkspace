import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { McaaDataAccessConfig } from '../config/mcaa-data-access.config';

@Injectable({ providedIn: 'root' })
export class McaaAuthService {
  constructor(private config: McaaDataAccessConfig, private httpClient: HttpClient) { }

  isTokenValid(token: string): Observable<boolean> {
    const encodedToken = encodeURIComponent(token);
    return this.httpClient.post<boolean>(`${this.config.mcaaWebLemURI}/members/member/${encodedToken}`, null);
  }
}