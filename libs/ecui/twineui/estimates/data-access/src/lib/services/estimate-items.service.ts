import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MEPAuditViewEstimateItemDto } from '../models/dto/estimate-item';
import { EstimateItemBatchDeleteRequest, EstimateItemDeleteRequest } from '../+state/estimate-items/estimate-items.actions';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { EstimatesConfig } from '../config/estimate.config';

@Injectable({
  providedIn: 'root'
})
export class EstimateItemService {
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'EstimationConstruct' });
  private readonly apiUri: string;
  private readonly apiUriBatch: string;
  private readonly apiUriItem : string;
  constructor(protected client: HttpClient, @Inject(EstimatesConfig) public env: EstimatesConfig) {
    // estimateURL may be https://dev-services.trimbleplatform.ninja/estimates/estimate
    this.apiUri = env.takeoffURI;
      // MEP folks request that this be a separte controller, so instead of "takeoff", it is "batchtakeoff"
    this.apiUriBatch = env.batchTakeoffURI;
    this.apiUriItem = env.estimateItemURI;
  }

  getById(id: string): Observable<any> {
    return this.client.get<any>(`${this.apiUri}/records/${id}`, { headers: this.getHeaders });
  }

  add(value: MEPAuditViewEstimateItemDto): Observable<any> {
    //console.log("Add Item: " + JSON.stringify(value));
    return this.client.put<MEPAuditViewEstimateItemDto>(`${this.apiUri}/records`, value, { headers: this.getHeaders });
  }

  batchaddOldTakeoffService(values: MEPAuditViewEstimateItemDto[]): Observable<any> {
    values.forEach((value, index) => {
      //console.log("BatchAdd Item " + index + ": " + JSON.stringify(value));
    });

    return this.client.post<MEPAuditViewEstimateItemDto[]>(`${this.apiUriBatch}/records/batchsave`, values, { headers: this.getHeaders });
  }

  // The minimum stuff
  update(id: string, patch: JsonPatch): Observable<MEPAuditViewEstimateItemDto> {
    // Matches server's HttpPatch("records/{id}") PartialUpdate()
    return this.client.patch<MEPAuditViewEstimateItemDto>(`${this.apiUri}/records/${id}`, patch.items, { headers: this.getHeaders });
  }

  delete(request: EstimateItemDeleteRequest): Observable<any> {
    return this.client.delete<any>(`${this.apiUri}/records/${request.estimateId}/${request.itemId}`, { headers: this.getHeaders });
  }

  batchdelete(request: EstimateItemBatchDeleteRequest): Observable<any> {
    return this.client.post<any>(`${this.apiUriBatch}/records/batchdelete/${request.estimateId}`, request.itemIds, { headers: this.getHeaders });
  }

  addEstimateItems(value: string[]): Observable<any> {
    return this.client.post<string[]>(`${this.apiUriItem}/History`, value, { headers: this.getHeaders });
  }

  getByEstimateId(estimateId: string):Observable<any>{
    return this.client.get<any>(`${this.apiUriItem}/EstimateItem/EstimateItems/${estimateId}`, { headers: this.getHeaders })
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId? languageId:'en-US');
    return this.headers;
  }
}
