import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders  } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { MEPEstimateDto, CreateMEPEstimateDto } from '../../models/dto/estimate';

@Injectable({
  providedIn: 'root'
})
export class EstimateService {
  constructor(protected client: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    this.apiUri = env.estimateURI;
  }
  
  get(): Observable<MEPEstimateDto[]> {
    return this.client.get<MEPEstimateDto[]>(`${this.apiUri}/list`, { headers: this.getHeaders });
  }

  getById(id: string): Observable<MEPEstimateDto> {
    return this.client.get<MEPEstimateDto>(`${this.apiUri}/${id}`, { headers: this.getHeaders });
  }

  add(value: CreateMEPEstimateDto): Observable<MEPEstimateDto> {
    return this.client.post<MEPEstimateDto>(this.apiUri, value, { headers: this.getHeaders });
  }

  delete(id: string): Observable<boolean> {
    return this.client.delete<boolean>(`${this.apiUri}/${id}`, { headers: this.getHeaders });
  }

  // EstimateProcessor uses add for update!
  update(value: MEPEstimateDto): Observable<MEPEstimateDto> {
    return this.client.post<MEPEstimateDto>(this.apiUri, value, { headers: this.getHeaders });
  }

  private get getHeaders(): HttpHeaders {
    let languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId? languageId:'en-US');
    return this.headers;
  }

  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'TWINE' });
  private readonly apiUri: string;
}
