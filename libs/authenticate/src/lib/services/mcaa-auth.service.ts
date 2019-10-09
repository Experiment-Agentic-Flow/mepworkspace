import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { AuthConfig } from '../config/auth.config';

@Injectable()
export class McaaAuthService {
  constructor(private authConfig: AuthConfig, private httpClient: HttpClient) { }

  isTokenValid(token: string): Observable<boolean> {
    const encodedToken = encodeURIComponent(token);
    return this.httpClient.post<boolean>(`${this.authConfig.mcaaWebLemURI}/members/member/${encodedToken}`, null);
  }
}