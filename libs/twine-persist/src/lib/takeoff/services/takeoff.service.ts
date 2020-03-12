import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { TakeoffDto } from "apps/twineui/src/app/dto/takeoff-dto";

@Injectable({
  providedIn: 'root'
})
export class TakeoffService {
  constructor(protected client: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // estimateURL may be https://dev-services.trimbleplatform.ninja/estimates/estimate
    this.apiUri = env.takeoffURI.endsWith('/') ? env.takeoffURI : env.takeoffURI + '/';
  }

  getById(id: string): Observable<any> {
    return this.client.get<any>(`${this.apiUri}records/${id}`, { headers: this.getHeaders });
  }

  add(value: TakeoffDto): Observable<TakeoffDto> {
    return this.client.put<TakeoffDto>(`${this.apiUri}records`, value, { headers: this.getHeaders });
  }

  private get getHeaders(): HttpHeaders {
    this.headers = this.headers.set('Accept-Language', localStorage.getItem('languageId'));
    return this.headers;
  }

  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'TWINE' });
  private readonly apiUri: string;
}
