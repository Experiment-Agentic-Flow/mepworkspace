import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { from, Observable, throwError } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { OrganizerClient } from './organizer.client';
import * as TC from 'trimble-connect-sdk';
import {
  ChangeNodeRequest,
  ChangesetOptions,
  CreateNodeRequest,
  CreateTreeRequest,
  ListNodesOptions,
  ListNodesResponse,
  ListTreesResponse,
  ListTreesOptions,
  NodeResponse,
  OrgChangesetRequest,
  OrgChangesetResponseInline,
  UpdateNodeRequest,
} from 'trimble-connect-sdk';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService } from '@ngneat/transloco';
import { switchMap, catchError, concatMap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { WbsTreeToCreate } from './../models/wbsTreeToCreate';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { CONNECT_ECOM_URI, ORGANIZER_URI } from '@hcworkspace/hcui/wbs/tokens';

@Injectable({
  providedIn: 'root',
})
export class WbsOrganizerService {
  constructor(
    @Inject(ENVIRONMENT_TYPE) private environmentType: string,
    @Inject(ORGANIZER_URI) private organizerURI: string,
    @Inject(CONNECT_ECOM_URI) private connectEcomURI: string,
    private organizerClient: OrganizerClient,
    private logsFacade: LogsFacade,
    private translocoService: TranslocoService,
    private httpClient: HttpClient
  ) {}

  bulkUpdateNodes(
    wbsNodes: WbsNode[],
    forestId: string,
    treeId: string
  ): Observable<TC.ServiceResponse<OrgChangesetResponseInline>> {
    const changeNodeRequestList: ChangeNodeRequest[] = wbsNodes.map((node) => {
      const changeNode: ChangeNodeRequest = <CreateNodeRequest | UpdateNodeRequest>{
        id: node.id,
        deleted: node.deleted,
        name: node.nodeName,
      };

      if (node.isDefaultNodeCopy) {
        changeNode.metadata = { isDefaultNodeCopy: true };
      }

      return changeNode;
    });

    const changesetRequest: OrgChangesetRequest = {
      nodes: changeNodeRequestList,
    };
    const params: ChangesetOptions = {
      fields: 'metadata',
    };

    const changesetResult = this.organizerClient.changeset(forestId, treeId, changesetRequest, params) as Promise<
      TC.ServiceResponse<OrgChangesetResponseInline>
    >;
    return from(changesetResult);
  }

  createCustomerForest(forest: string, treeToCreate: WbsTreeToCreate): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    this.validateConfiguration();
    this.validateWbsReferenceTreeId(treeToCreate.id);

    treeToCreate.forestId = `${forest}_${this.environmentType}`;

    return this.createTreeWithRetry(treeToCreate);
  }

  //creates a tree using the account claim policy set with customer id in order to allow read/write operations only for users who are part of that customer
  createTree(treeToCreate: WbsTreeToCreate): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    this.validateConfiguration();
    this.validateWbsReferenceTreeId(treeToCreate.id);

    const treeRequest: CreateTreeRequest = {
      id: treeToCreate.id,
      type: 'MEP Estimation WBS',
      name: treeToCreate.treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: `account:${treeToCreate.accountPolicyClaim}`,
            action: '*',
            resource: '*',
          },
        ],
      },
    };

    const createTreeResult = this.organizerClient.createTree(treeToCreate.forestId, treeRequest) as Promise<
      TC.ServiceResponse<WbsTreeResponse>
    >;
    return from(createTreeResult);
  }

  createNode(wbsNode: WbsNode): Observable<TC.ServiceResponse<NodeResponse>> {
    const nodeRequest: CreateNodeRequest = {
      id: wbsNode.id != null ? wbsNode.id : null,
      name: wbsNode.nodeName,
    };
    return from(this.organizerClient.createNode(wbsNode.forestId, wbsNode.treeId, nodeRequest));
  }

  listNodes(
    forestId: string,
    treeId: string,
    deletedNodes: boolean
  ): Observable<TC.ServiceResponse<ListNodesResponse>> {
    const params: ListNodesOptions = {
      deleted: deletedNodes,
      fields: 'metadata',
      top: 500
    };
    return from(this.organizerClient.listNodes(forestId, treeId, params));
  }

  listTrees(forestId: string): Observable<TC.ServiceResponse<ListTreesResponse>> {
    const params: ListTreesOptions = {
      top: 500
    };
    return from(this.organizerClient.listTrees(forestId, params));
  }

  //Connect Organizer does not handle the activations and claims refresh when a user first request resources on organizer API and this cause authorization issues
  //A retry mechanism was introduced here to check if the user is unauthorized to perform list nodes operation
  //In case it is a 403 error, the calls to refresh Connect Activations and Claims Cache are done and an error set with 'retry' boolean on true is thrown (which will be handled in effect)
  //If there is another error, that error is thrown
  listNodesWithRetry(
    forestId: string,
    treeId: string,
    deletedNodes: boolean
  ): Observable<TC.ServiceResponse<ListNodesResponse>> {
    return this.listNodes(forestId, treeId, deletedNodes).pipe(
      catchError((error) => {
        if (error.response.status === 403) {
          return this.refreshConnectActivations()
            .pipe(concatMap(() => this.refreshClaimsCache()))
            .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    );
  }

  //Connect Organizer does not handle the activations and claims refresh when a user first request resources on organizer API and this cause authorization issues
  //A retry mechanism was introduced here which checks if the user already contains a tree with the same id (there is the assumption that each forest should contain only unique trees based on the wbs reference data trees)
  //In case it is a 409 error (the tree already exists), it means the user was not authorized to access it on the first login so the calls to refresh Connect Activations and Claims Cache are done and an error set with 'retry' boolean on true is thrown (which will be handled in effect)
  //If there is another error, that error is thrown
  createTreeWithRetry(treeToCreate: WbsTreeToCreate): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    return this.createTree(treeToCreate).pipe(
      catchError((error) => {
        if (error.response.status === 409) {
          return this.refreshConnectActivations()
            .pipe(concatMap(() => this.refreshClaimsCache()))
            .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    );
  }

  refreshClaimsCache() {
    return this.httpClient.get<any>(this.organizerURI + '/me?refresh=true');
  }

  refreshConnectActivations() {
    return this.httpClient.get<any>(this.connectEcomURI + '/activations?refresh=true');
  }

  private validateConfiguration() {
    if (this.organizerClient.config.credentials?.token == null) {
      const errorMessage = this.translocoService.translate(
        'workBreakdownStructure.workBreakdownData.requestAuthenticateWithWorkBreakdownFailed'
      );
      this.logsFacade.saveLog(errorMessage, 'error');
      throw new Error(errorMessage);
    }
  }

  private validateWbsReferenceTreeId(treeId) {
    if (!treeId) {
      throw new Error(
        this.translocoService.translate('workBreakdownStructure.workBreakdownData.referenceDataCategory')
      );
    }
  }
}
