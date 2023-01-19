import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MEPAuditViewEstimateItemDto } from '../models/dto/estimate-item';
import { EstimateItemBatchDeleteRequest, EstimateItemDeleteRequest } from '../+state/estimate-items/estimate-items.actions';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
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

  add(value: MEPAuditViewEstimateItemDto): Observable<any> {
    //console.log("Add Item: " + JSON.stringify(value));
    return this.client.put<MEPAuditViewEstimateItemDto>(`${this.apiUri}/records`, value, { headers: this.getHeaders });
  }


  // The minimum stuff
  update(id: string, patch: JsonPatch): Observable<MEPAuditViewEstimateItemDto> {
    // Matches server's HttpPatch("records/{id}") PartialUpdate()
    return this.client.patch<MEPAuditViewEstimateItemDto>(`${this.apiUri}/records/${id}`, patch.items, { headers: this.getHeaders });
  }

  delete(request: EstimateItemDeleteRequest): Observable<any> {
    return this.client.delete<any>(`${this.apiUri}/records/${request.estimateId}/${request.itemId}`, { headers: this.getHeaders });
  }

  addEstimateItems(value: string[]): Observable<any> {
    return this.client.post<string[]>(`${this.apiUriItem}/History`, value, { headers: this.getHeaders });
  }

  getByEstimateId(estimateId: string):Observable<any>{
    return this.client.get<any>(`${this.apiUriItem}/EstimateItem/EstimateItems/${estimateId}`, { headers: this.getHeaders })
  }

  canUnlinkAnnotation(estimateId: string, annotationId: string):Observable<boolean>{
    return this.client.get<boolean>(`${this.apiUriItem}/EstimateItem/EstimateItems/${estimateId}/${annotationId}`, { headers: this.getHeaders })
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId? languageId:'en-US');
    return this.headers;
  }
}
