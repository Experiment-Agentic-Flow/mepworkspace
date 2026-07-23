import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MCAA_WEBLEM_BASE_URI } from '@hcworkspace/hcui/mcaa/tokens';

@Injectable({ providedIn: 'root' })
export class McaaAuthService {
  constructor(
    @Inject(MCAA_WEBLEM_BASE_URI) private mcaaWeblemUri,
    private httpClient: HttpClient
  ) {}

  isTokenValid(token: string): Observable<boolean> {
    const encodedToken = encodeURIComponent(token);
    return this.httpClient.post<boolean>(`${this.mcaaWeblemUri}/members/member/${encodedToken}`, null);
  }
}
