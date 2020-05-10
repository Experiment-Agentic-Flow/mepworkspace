import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
import { EstiateItemDeleteRequest } from '../../+state/estimate-items/estimate-items.actions';
import { JsonPatch } from '../../CrudService';

@Injectable({
  providedIn: 'root'
})
export class EstimateItemService {
  constructor(protected client: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // estimateURL may be https://dev-services.trimbleplatform.ninja/estimates/estimate
    this.apiUri = env.takeoffURI;
  }

  getById(id: string): Observable<any> {
    return this.client.get<any>(`${this.apiUri}/records/${id}`, { headers: this.getHeaders });
  }

  add(value: MEPAuditViewEstimateItemDto): Observable<any> {
    return this.client.put<MEPAuditViewEstimateItemDto>(`${this.apiUri}/records`, value, { headers: this.getHeaders });
  }

  // The minimum stuff
  update(id: string, patch: JsonPatch): Observable<MEPAuditViewEstimateItemDto> {
    // Matches server's HttpPatch("records/{id}") PartialUpdate()
    return this.client.patch<MEPAuditViewEstimateItemDto>(`${this.apiUri}/records/${id}`, patch.items, { headers: this.getHeaders });
  }

  delete(request: EstiateItemDeleteRequest): Observable<any> {
    return this.client.delete<any>(`${this.apiUri}/records/${request.estimateId}/${request.itemId}`, { headers: this.getHeaders });
  }
  
  private get getHeaders(): HttpHeaders {
    let languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId? languageId:'en-US');
    return this.headers;
  }

  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'TWINE' });
  private readonly apiUri: string;
}
