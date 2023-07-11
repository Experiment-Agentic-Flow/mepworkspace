import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ContractorResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { Observable } from 'rxjs';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';

@Injectable({
  providedIn: 'root'
})
export class ContractorService {

  constructor(private httpClient: HttpClient, private config: ContractorsManagerDataAccessConfig) { }

  getContractor(uri: string): Observable<ContractorResponse>{
    return this.httpClient.get<ContractorResponse>(uri);
  }
}
