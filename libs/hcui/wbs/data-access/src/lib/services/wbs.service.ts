import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class WbsService {
  constructor(@Inject(WbsConfig) private wbsConfig: WbsConfig, private httpClient: HttpClient) {}

  loadReferenceData(): Observable<WbsReferenceData[]> {
    return this.httpClient.get<WbsReferenceData[]>(this.wbsConfig.dataReferenceURI + '/referencedata');
  }
}
