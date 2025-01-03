import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { ConnectApplication } from '@hcworkspace/vendorweb3d/support/model';

@Injectable({
  providedIn: 'root',
})
export class ConnectApplicationService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  getConnectApplications(): Observable<ConnectApplication> {
    const url = `${this.baseUri}/appConnectors`;
    return this.httpClient.get<ConnectApplication>(url);
  }

  getConnectApplicationById(appType: string, appConnectorId: string): Observable<Blob> {
    const url = `${this.baseUri}/AppConnectors/${appType}?FileId=${appConnectorId}`;
    return this.httpClient.get(url, { responseType: 'blob' });
  }
}
