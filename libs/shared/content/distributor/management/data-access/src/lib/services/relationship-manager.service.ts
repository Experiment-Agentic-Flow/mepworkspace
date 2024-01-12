import { Inject, Injectable } from "@angular/core";
import { RelationshipManagerConfig } from "../config/relationship-manager.config";
import { HttpClient } from "@angular/common/http";
import { CreateRelationshipRequest, UpdateRelationshipRequest } from "@hcworkspace/shared/content/distributor/management/model";
import { Observable } from "rxjs";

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
}
