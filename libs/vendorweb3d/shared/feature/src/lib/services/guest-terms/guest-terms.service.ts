import { Inject, Injectable } from '@angular/core';
import { catchError, Observable, of, Subject } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { GuestTerms, IpServiceResponse } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class GuestTermsService {
  guestTermsComplete = new Subject<boolean>();
  guestTermsPopupType = new Subject<string>();

  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  setGuestTerms(guestTerms: GuestTerms): Observable<HttpResponse<any>> {
    const url = `${this.baseUri}/terms`;
    return this.httpClient.post<any>(url, guestTerms, { observe: 'response' });
  }

  setTermsComplete(value: boolean) {
    this.guestTermsComplete.next(value);
  }

  setTermsPopupType(value: string) {
    this.guestTermsPopupType.next(value);
  }
}
