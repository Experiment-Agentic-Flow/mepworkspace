import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

@Injectable()
export class McaaAuthService {
  private webLemUrl = 'https://dev-services.trimbleplatform.ninja/mcaaweblem/v1/';  // TODO!!!: URL & endpoints TBC, then move into environment.ts

  constructor(private httpClient: HttpClient) { }

  isTokenValid(token: string): Observable<boolean> {
    return this.httpClient.post<boolean>(this.webLemUrl + 'members/member/' + token, null);
  }
}