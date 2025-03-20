import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { ContactUs } from '@hcworkspace/vendorweb3d/support/model';

@Injectable({
  providedIn: 'root',
})
export class ContactUsService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  getChallengeUrl(): string {
    return this.baseUri + '/challenge';
  }

  sendContactUs(contactUs: ContactUs): Observable<HttpResponse<{ status: number }>> {
    const url = `${this.baseUri}/contactus`;
    return this.httpClient.post<{ status: number }>(url, contactUs, { observe: 'response' });
  }
}
