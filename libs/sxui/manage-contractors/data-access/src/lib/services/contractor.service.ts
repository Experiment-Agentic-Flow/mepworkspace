// https://dev-supply-chain.mepdevelopment.net/contractor/swagger/index.html

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BatchResponse, ContactResponseItem, ContractorResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { Observable } from 'rxjs';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';


const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root'
})
export class ContractorService {

  constructor(private httpClient: HttpClient, private config: ContractorsManagerDataAccessConfig) { }

  getContractorDetails(contractorIds : string[]): Observable<BatchResponse<ContactResponseItem>>{
    const body = { userIds: contractorIds };
    const url = `${this.config.contractorUrl}/${defaultVersion}/contacts`;
    return this.httpClient.post<BatchResponse<ContactResponseItem>>(url, body);
  }
}
