import { Inject, Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { HttpClient } from '@angular/common/http';
import {
  ChangeNodeRequest,
  ChangesetOptions,
  CreateNodeRequest,
  CreateTreeRequest,
  ListNodesOptions,
  ListNodesResponse,
  ListTreesResponse,
  NodeResponse,
  OrgChangesetRequest,
  OrgChangesetResponseInline,
  UpdateNodeRequest,
} from 'trimble-connect-sdk';
import * as TC from 'trimble-connect-sdk';
import { switchMap, catchError, concatMap } from 'rxjs/operators';
import { OrganizerClient } from './organizer.client';
import { LayersConfig } from '../config/layersConfig';
import { LayerTreeToCreate } from '../models/layerTreeToCreate';
import { from, Observable, throwError } from 'rxjs';
import { LayerTreeResponse } from '../models/layerTreeResponse';
import { LayerNode } from '../models/layerNode';

@Injectable({
  providedIn: 'root',
})
export class LayersOrganizerService {
  constructor(
    @Inject(LayersConfig) private layersConfig: LayersConfig,
    private organizerClient: OrganizerClient,
    private logsFacade: LogsFacade,
    private httpClient: HttpClient
  ) {}

  //creates a tree using the account claim policy set with customer id in order to allow read/write operations only for users who are part of that customer
  createTree(treeToCreate: LayerTreeToCreate): Observable<TC.ServiceResponse<LayerTreeResponse>> {
    this.validateConfiguration();

    const aclPrincipal =
      this.layersConfig.applicationName === 'livecount-next' ? '*' : `account:${treeToCreate.accountPolicyClaim}`;

    const treeRequest: TC.CreateTreeRequest = {
      id: treeToCreate.id,
      type: 'MEP Estimation Layers',
      name: treeToCreate.treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: aclPrincipal,
            action: '*',
            resource: '*',
          },
        ],
      },
    };

    const createTreeResult = this.organizerClient.createTree(treeToCreate.forestId, treeRequest) as Promise<
      TC.ServiceResponse<LayerTreeResponse>
    >;
    return from(createTreeResult);
  }

  listNodes(
    forestId: string,
    treeId: string,
    deletedNodes: boolean
  ): Observable<TC.ServiceResponse<TC.ListNodesResponse>> {
    const params: TC.ListNodesOptions = {
      deleted: deletedNodes,
      fields: 'metadata',
      top: 500, // number of returned nodes
    };
    return from(this.organizerClient.listNodes(forestId, treeId, params));
  }

  getTree(forestId: string, treeId: string): Observable<TC.ServiceResponse<LayerTreeResponse>> {
    const getTreeResult = this.organizerClient.getTree(forestId, treeId) as Promise<
      TC.ServiceResponse<LayerTreeResponse>
    >;
    return from(getTreeResult);
  }

  createNode(layerNode: LayerNode): Observable<TC.ServiceResponse<TC.NodeResponse>> {
    const nodeRequest: TC.CreateNodeRequest = {
      id: null,
      name: layerNode.nodeName,
      metadata: layerNode.metadata,
    };
    return from(this.organizerClient.createNode(layerNode.forestId, layerNode.treeId, nodeRequest));
  }

  editNode(layerNode: LayerNode): Observable<TC.ServiceResponse<TC.NodeResponse>> {
    const nodeRequest: TC.UpdateNodeRequest = {
      name: layerNode.nodeName,
      metadata: layerNode.metadata,
    };
    return from(this.organizerClient.updateNode(layerNode.forestId, layerNode.treeId, layerNode.id, nodeRequest));
  }

  //Connect Organizer does not handle the activations and claims refresh when a user first request resources on organizer API and this cause authorization issues
  //A retry mechanism was introduced here which checks if the user already contains a tree with the same id (there is the assumption that each forest should contain only unique trees based on the wbs reference data trees)
  //In case it is a 409 error (the tree already exists), it means the user was not authorized to access it on the first login so the calls to refresh Connect Activations and Claims Cache are done and an error set with 'retry' boolean on true is thrown (which will be handled in effect)
  //If there is another error, that error is thrown
  createTreeWithRetry(treeToCreate: LayerTreeToCreate): Observable<TC.ServiceResponse<LayerTreeResponse>> {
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

  deleteNode(forestId: string, treeId: string, nodeId: string): Observable<TC.ServiceResponse<NodeResponse>> {
    return from(this.organizerClient.deleteNode(forestId, treeId, nodeId));
  }

  refreshClaimsCache() {
    return this.httpClient.get<any>(this.layersConfig.organizerURI + 'me?refresh=true&all=true&wait=true');
  }

  refreshConnectActivations() {
    return this.httpClient.get<any>(this.layersConfig.connectEcomURI + 'activations?refresh=true');
  }

  private validateConfiguration() {
    if (this.organizerClient.config.credentials?.token == null) {
      const errorMessage = 'requestAuthenticateWithLayersFailed';
      this.logsFacade.saveLog(errorMessage, 'error');
      throw new Error(errorMessage);
    }
  }
}
