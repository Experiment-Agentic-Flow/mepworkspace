// https://dev-supply-chain.mepdevelopment.net/relationship-manager/swagger/index.html

import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import {
  DistributorContactModel,
  DistributorContactOperationsModel,
  DistributorUserModel,
  DistributorUserResponseModel,
  Relationship,
  UpdateRelationshipDetailsRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { RELATIONSHIP_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root',
})
export class RelationshipManagerService {
  constructor(
    @Inject(RELATIONSHIP_MANAGER_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getRelationships(pageNumber = 1, pageSize = 100, distributorIds: string[]): Observable<Paginated<Relationship>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };

    const searchParams = new URLSearchParams(paramsObj);

    const body = { distributorIds: distributorIds };

    const url = `${this.baseUri}/${defaultVersion}/distributors/relationships?${searchParams.toString()}`;
    return this.httpClient.post<Paginated<Relationship>>(url, body);
  }

  updateRelationship(relationshipId: string, operations: UpdateRelationshipDetailsRequest[]) {
    const url = `${this.baseUri}/${defaultVersion}/distributors/relationships/${relationshipId}`;

    return this.httpClient.patch(url, operations, { observe: 'response' });
  }

  getDistributorUsers(
    pageNumber = 1,
    pageSize = 100
  ): Observable<HttpResponse<Paginated<DistributorUserResponseModel>>> {
    const paramsObj = {
      PageNumber: pageNumber.toString(),
      PageSize: pageSize.toString(),
    };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/${defaultVersion}/distributorcontacts/distributorusers?${searchParams.toString()}`;

    return this.httpClient.get<Paginated<DistributorUserResponseModel>>(url, { observe: 'response' });
  }

  getDistributorContacts(
    pageNumber = 1,
    pageSize = 100,
    relationshipId: string
  ): Observable<HttpResponse<Paginated<DistributorContactModel>>> {
    const paramsObj = {
      PageNumber: pageNumber.toString(),
      PageSize: pageSize.toString(),
      RelationshipId: relationshipId,
    };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/${defaultVersion}/distributorcontacts?${searchParams.toString()}`;

    return this.httpClient.get<Paginated<DistributorContactModel>>(url, { observe: 'response' });
  }

  updateDistributorContacts(user: DistributorUserModel, relationshipId: string) {
    const url = `${this.baseUri}/${defaultVersion}/distributorContacts`;

    const contactPayload = {
      RelationshipId: relationshipId,
      DistributorUserId: user.id,
      NotifyOfRequests: user.notificationFlag,
      AttachAnalysisToNotification: user.attachmentFlag,
    };

    return this.httpClient.post(url, contactPayload);
  }

  updateDistributorContact(distributorContactId: string, operation: DistributorContactOperationsModel) {
    const url = `${this.baseUri}/${defaultVersion}/distributorcontacts/${distributorContactId}`;

    return this.httpClient.patch(url, [operation]);
  }

  deleteDistributorContact(distributorContactId: string) {
    const url = `${this.baseUri}/${defaultVersion}/distributorcontacts/${distributorContactId}`;

    return this.httpClient.delete(url);
  }
}
