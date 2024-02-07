import { Inject, Injectable } from "@angular/core";
import { RelationshipManagerConfig } from "../config/relationship-manager.config";
import { HttpClient } from "@angular/common/http";
import {
  ContactResponse,
  CreateContactRequest,
  CreateRelationshipRequest,
  Paginated,
  RelationshipResponse,
  UpdateRelationshipRequest
} from "@hcworkspace/shared/content/distributor/management/model";
import { Observable, mergeMap, of, retryWhen, throwError, timeout } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class RelationshipManagerService{
  private relationshipManagerURI: string;

  constructor(@Inject(RelationshipManagerConfig) config, private httpClient: HttpClient) {
    this.relationshipManagerURI = config.relationshipManagerURI;
  }

  updateRelationship(relationshipId: string, operations: UpdateRelationshipRequest[]) {
    return this.httpClient.patch(`${this.relationshipManagerURI}/v1/contractors/relationships/${relationshipId}`, operations, { observe: 'response' });
  }

  createRelationship(createRelationshipRequest: CreateRelationshipRequest): Observable<string> {
    return this.httpClient.post<string>(`${this.relationshipManagerURI}/v1/contractors/relationships`, createRelationshipRequest);
  }

  deleteRelationship(relationshipId: string) {
    return this.httpClient.delete(`${this.relationshipManagerURI}/v1/contractors/relationships/${relationshipId}`, { observe: 'response' });
  }

  getRelationships(pageNumber: number, pageSize: number, status: string): Observable<Paginated<RelationshipResponse>> {
    let timeoutRetried = false;
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };

    if(status) {
      paramsObj.Status = status;
    }

    const searchParams = new URLSearchParams(paramsObj);
    const url = `${this.relationshipManagerURI}/v1/contractors/relationships?${searchParams.toString()}`;

    return this.httpClient.get<Paginated<RelationshipResponse>>(url)
      .pipe(
        timeout(15000),
        retryWhen((errors) =>
          errors.pipe(
            mergeMap((error) => {
              if (error.name === 'TimeoutError' && !timeoutRetried) {
                timeoutRetried = true;
                return of(error);
              } else {
                return throwError(error);
            }
          })
        )
      )
    );
  }

  getContacts(pageNumber: number, pageSize: number, distributorId: string): Observable<Paginated<ContactResponse>> {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };

    if(distributorId) {
      paramsObj.DistributorId = distributorId;
    }

    const searchParams = new URLSearchParams(paramsObj);
    const url = `${this.relationshipManagerURI}/v1/contractorContacts?${searchParams.toString()}`;

    return this.httpClient.get<Paginated<ContactResponse>>(url);
  }

  createContact(createContactRequest: CreateContactRequest): Observable<string> {
    return this.httpClient.post<string>(`${this.relationshipManagerURI}/v1/contractorContacts`, createContactRequest);
  }

  deleteContact(contactId: string) {
    return this.httpClient.delete(`${this.relationshipManagerURI}/v1/contractorContacts/${contactId}`, { observe: 'response' });
  }
}
