import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders  } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";

@Injectable({
  providedIn: 'root'
})
export class EstimateService {
  constructor(protected client: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // estimateURL may be https://dev-services.trimbleplatform.ninja/estimates/estimate
    this.apiUri = env.estimateURI.endsWith('/')? env.estimateURI : env.estimateURI + '/';
  }
  
  get(): Observable<EstimateDto[]> {
    return this.client.get<EstimateDto[]>(this.apiUri + 'list', { headers: this.getHeaders });
  }

  getById(id: string): Observable<EstimateDto> {
    return this.client.get<EstimateDto>(this.apiUri + id, { headers: this.getHeaders });
  }

  add(value: CreateEstimateDto): Observable<EstimateDto> {
    return this.client.post<EstimateDto>(this.apiUri, value, { headers: this.getHeaders });
  }

  delete(id: string): Observable<boolean> {
    return this.client.delete<boolean>(this.apiUri + id, { headers: this.getHeaders });
  }

  // Seems estimate controller doesn't have update/put, hence no restore
  /*update(dto: EstimateDto): Observable<EstimateDto> {
    return this.client.put<EstimateDto>(this.apiUri + dto.id, dto);
  }

  saveEstimates(estimates: EstimateDto[]): Observable<EstimateDto[]> {
    return this.client.put<EstimateDto[]>(this.apiUri, estimates);
  }*/

  private get getHeaders(): HttpHeaders {
    this.headers = this.headers.set('Accept-Language', localStorage.getItem('languageId'));
    return this.headers;
  }

  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'TWINE' });
  private readonly apiUri: string;
}
