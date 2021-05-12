import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ContractsDataAccessConfig } from '../config/contracts.config';
import { Contract } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class ContractsService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(private contractsConfig: ContractsDataAccessConfig, private httpClient: HttpClient) {
  }

  getContracts(): Observable<Contract[]> {
    return this.httpClient.get<Contract[]>(`${this.contractsConfig.contractsURI}/contracts`, this.headers);
  }

  createContract(contract: Contract): Observable<Contract> {
    return this.httpClient.post<Contract>(`${this.contractsConfig.contractsURI}/contracts`, contract, this.headers);
  }
}
