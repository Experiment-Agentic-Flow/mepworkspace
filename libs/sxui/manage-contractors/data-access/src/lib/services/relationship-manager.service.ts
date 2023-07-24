// https://dev-supply-chain.mepdevelopment.net/relationship-manager/swagger/index.html

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';
import { Relationship } from '@hcworkspace/sxui/manage-contractors/model';

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root',
})

export class RelationshipManagerService {
  constructor(private httpClient: HttpClient, private config: ContractorsManagerDataAccessConfig) {}

  getRelationships(pageNumber = 1, pageSize = 100, distributorIds: string[]): Observable<Paginated<Relationship>> {

    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString()};
    const searchParams = new URLSearchParams(paramsObj);

    const body = { distributorIds: distributorIds };

    const url = `${this.config.relationshipsManagerUrl}/${defaultVersion}/distributors/relationships?${searchParams.toString()}`;
    return this.httpClient.post<Paginated<Relationship>>(url, body);

  }
}
