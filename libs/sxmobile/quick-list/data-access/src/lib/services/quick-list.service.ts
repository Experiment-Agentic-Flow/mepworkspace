import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { CreateRequisitionRequest } from '@hcworkspace/sxmobile/projects/model';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';

@Injectable({
  providedIn: 'root',
})
export class SxmobileQuickListService {
  constructor(
    @Inject(MOBILE_PROCUREMENT_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}
  submitRequisition(body: CreateRequisitionRequest) {
    return this.httpClient.post(`${this.baseUri}/requisitions`, body, { observe: 'response' });
  }
}
