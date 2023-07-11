import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';
import { RelationshipResponse } from '@hcworkspace/sxui/manage-contractors/model';

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root',
})

export class RelationshipManagerService {
  constructor(private httpClient: HttpClient, private config: ContractorsManagerDataAccessConfig) {}

  getRelationships(pageNumber = 1, pageSize = 100): Observable<Paginated<RelationshipResponse>> {

    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString()};
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.relationshipsManagerUrl}/${defaultVersion}/contractors/relationships?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<RelationshipResponse>>(url);

  }
}
