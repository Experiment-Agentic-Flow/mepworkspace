import { Inject, Injectable } from '@angular/core';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { HttpClient } from '@angular/common/http';
import { RequestLicense } from '@hcworkspace/vendorweb3d/request-license/model';

@Injectable({
  providedIn: 'root',
})
export class RequestLicenseService {
  constructor(
    private readonly httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private readonly baseUri: string
  ) {}

  requestLicense(payload: RequestLicense) {
    const url = `${this.baseUri}/licenserequests`;
    return this.httpClient.post<{ status: number }>(url, payload);
  }
}
