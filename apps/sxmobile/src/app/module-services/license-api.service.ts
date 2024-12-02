import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { SyncTSOAccountPayload } from '../+state/orchestration.model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

/**
 * `LicenseApiService`
 * Implements the LicenseApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the LicenseApi. It is not intended to be used directly.
 * Consumers should instead inject the LicenseApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class LicenseApiService {
  constructor(
    private httpClient: HttpClient,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  syncAccountInTSO(payload: SyncTSOAccountPayload, jwt: string): Observable<any> {
    let headers = new HttpHeaders();

    if (headers.has('Authorization')) {
      headers = headers.delete('Authorization');
    }
    headers = headers.set('Authorization', `Bearer ${jwt}`);

    return this.httpClient.post<any>(`${environment.tsoSyncAccountUrl}`, payload, { headers: headers });
  }

  getAccountInTSO(jwt: string): Observable<HttpResponse<any>> {
    let headers = new HttpHeaders();

    if (headers.has('Authorization')) {
      headers = headers.delete('Authorization');
    }
    headers = headers.set('Authorization', `Bearer ${jwt}`);

    return this.httpClient.get<any>(`${environment.tsoGetAccountUrl}`, {
      observe: 'response',
      headers,
    });
  }
}
