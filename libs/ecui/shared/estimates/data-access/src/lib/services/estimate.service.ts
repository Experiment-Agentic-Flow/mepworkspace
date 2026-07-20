import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { CreateMEPEstimateDto } from '../models/dto/create-mep-estimate-dto';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';

@Injectable({
  providedIn: 'root',
})
export class EstimateService {
  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
    'X-Application': 'EstimationConstruct',
  });
  private readonly apiUri: string;

  constructor(
    protected client: HttpClient,
    @Inject(ESTIMATE_DATA_BASE_URI) private estimateDataURI
  ) {
    this.apiUri = this.estimateDataURI + '/estimate';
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

  update(value: MEPEstimateDto): Observable<MEPEstimateDto> {
    return this.client.put<MEPEstimateDto>(this.apiUri, value, { headers: this.getHeaders });
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId ? languageId : 'en-US');
    return this.headers;
  }
}
