import { from, Observable} from 'rxjs';
import { Injectable } from '@angular/core';
import { OrganizerClient } from './organizer.client';
import * as TC from 'trimble-connect-sdk';
import {
  CreateNodeRequest,
  NodeResponse,
} from 'trimble-connect-sdk';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';

@Injectable({
  providedIn: 'root',
})
export class WbsOrganizerService {
  constructor(
    private organizerClient: OrganizerClient,
  ) {}

  createNode(wbsNode: WbsNode): Observable<TC.ServiceResponse<NodeResponse>> {
    const nodeRequest: CreateNodeRequest = {
      id: wbsNode.id != null ? wbsNode.id : null,
      name: wbsNode.nodeName,
    };
    return from(this.organizerClient.createNode(wbsNode.forestId, wbsNode.treeId, nodeRequest));
  }
}
