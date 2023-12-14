import { Injectable } from '@angular/core';
import { DistributorResponse } from '@hcworkspace/sxui/manage-contractors/model';
// https://dev-supply-chain.mepdevelopment.net/distributor/swagger/index.html
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorUserResponseModel } from '../../../../model/src/lib/models/distributor-user-response.model';

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root'
})
export class DistributorService {

  constructor(private httpClient: HttpClient, private config: ContractorsManagerDataAccessConfig) { }

  getBranches(pageNumber = 1, pageSize = 100): Observable<Paginated<DistributorResponse>>{

    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString()};
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.distributorUrl}/${defaultVersion}/distributors/branches?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<DistributorResponse>>(url);
  }

  getContacts(pageNumber = 1, pageSize = 100): Observable<Paginated<DistributorUserResponseModel>>{

    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString()};
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.distributorUrl}/${defaultVersion}/distributorcontacts/distributorusers?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<DistributorUserResponseModel>>(url);
  }
}
