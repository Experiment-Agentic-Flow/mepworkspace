import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ESTIMATE_BOM_TRANSFER_BASE_URI } from '@hcworkspace/hcui/takeoff/summary/tokens';
import { Observable } from 'rxjs';
import { PublishItemsForContentProcurementResponse } from '../models/publish-items-for-content-procurement-response.model';
import { CreateBomRequest } from '../models/create-bom-request.model';
@Injectable({
  providedIn: 'root',
})
export class BomTransferService {
  constructor(
    @Inject(ESTIMATE_BOM_TRANSFER_BASE_URI) private bomTransferBaseURI: string,
    private httpClient: HttpClient
  ) {}

  createBom(createBomRequest: CreateBomRequest) : Observable<PublishItemsForContentProcurementResponse> {
    const url = `${this.bomTransferBaseURI}/Boms`;
    return this.httpClient.post<PublishItemsForContentProcurementResponse>(url, createBomRequest);
  }
}
