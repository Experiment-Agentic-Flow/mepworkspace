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
  private readonly apiUriItem : string;
  constructor(protected client: HttpClient, @Inject(EstimatesConfig) public env: EstimatesConfig) {
    this.apiUriItem = env.estimateItemURI;
  }

  // This method "addEstimateItems" is terribly named.  It is used to submit trackablechanges
  // to the estimateItem service which will handle updating history for any type of record,
  // but it also parseds the trackable changes for estimateItem records and actually does the work of adding, updating, and deleting them  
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
