import { Inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { GuestTerms } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class GuestTermsService {
  guestTermsComplete = new Subject<boolean>();
  guestTermsPopupType = new Subject<string>();

  constructor(
    private readonly httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private readonly baseUri: string
  ) {}

  setGuestTerms(guestTerms: GuestTerms): Observable<HttpResponse<{ status: number }>> {
    const url = `${this.baseUri}/terms`;
    return this.httpClient.post<{ status: number }>(url, guestTerms, { observe: 'response' });
  }

  setTermsComplete(value: boolean) {
    this.guestTermsComplete.next(value);
  }

  setTermsPopupType(value: string) {
    this.guestTermsPopupType.next(value);
  }
}
