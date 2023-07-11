import { Injectable } from '@angular/core';
import { DistributorResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root'
})
export class DistributorService {

  constructor(private httpClient: HttpClient, private config: ContractorsManagerDataAccessConfig) { }

  getDistributor(uri: string): Observable<DistributorResponse>{
    return this.httpClient.get<DistributorResponse>(uri);
  }
}
