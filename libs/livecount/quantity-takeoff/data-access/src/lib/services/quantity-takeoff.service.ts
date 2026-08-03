import { DestroyRef, Inject, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ConnectFilePsetDefinition,
  ConnectFileVersion,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails, ChangeSetUpdateRequest } from '../models/change-set-details';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ManualTakeoffBatchModificationRequest } from '../models/manual-takeoff-batch-modification-request.interface';
import { DeleteTakeoffEntriesRequest } from '../models/delete-takeoff-entries-request';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffService {
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseURI: string,
    private stateService: StateService,
    private httpClient: HttpClient,
    private estimatesApi: EstimatesApi
  ) {}

  updateTakeoffItem(changeSetRequest: ChangeSetUpdateRequest): Observable<boolean> {
    return this.httpClient.put<boolean>(`${this.quantityTakeoffBaseURI}/Changeset/UpsertChangeset`, changeSetRequest, {
      headers: this.getHeaders(),
    });
  }

  addTakeoffItem(takeoffItem: QuantityTakeoffItem): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`, takeoffItem, {
      headers: this.getHeaders(),
    });
  }

  /**
   * Applies batch modifications to manual takeoff data
   * @param request - Contains items to upsert and/or ID to delete
   */
  applyTakeoffChanges(request: ManualTakeoffBatchModificationRequest): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.quantityTakeoffBaseURI}/ManualTakeoff/ApplyTakeoffChanges`, request, {
      headers: this.getHeaders(),
    });
  }

  getManualTakeoffEntries(estimateId: string): Observable<ConnectFileItem[]> {
    return this.httpClient.get<ConnectFileItem[]>(`${this.quantityTakeoffBaseURI}/ManualTakeoff/${estimateId}`, {
      headers: this.getHeaders(),
    });
  }

  publishTakeoffData(connectFileItems: ConnectFileItem[], estimateId?: string): Observable<boolean> {
    const jobId = estimateId ?? this.estimatesApi.selectedEstimateId();
    const params = new HttpParams().set('jobId', jobId);
    return this.httpClient.post<boolean>(
      `${this.quantityTakeoffBaseURI}/takeoffItems/publishTakeoffData`,
      connectFileItems,
      { headers: this.getHeaders(), params }
    );
  }

  getModel3DIndicesAssociatedWithTakeoffItem(estimateId: string, itemId: string): Observable<number[]> {
    return this.httpClient.get<number[]>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/3DModelElements?estimateId=${estimateId}&itemId=${itemId}`
    );
  }

  private getHeaders(): HttpHeaders {
    let header: HttpHeaders;
    this.stateService.accessToken$
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((token) => (header = new HttpHeaders({ Authorization: `Bearer ${token}` })));

    return header;
  }

  /**
   * Retrieves PSet definitions for the specified connect file versions.
   * Sends both connectFileIds and versionIds as paired query parameters for version-specific lookups.
   * @param connectFileVersions Array of ConnectFileVersion pairs
   * @returns Observable of ConnectFilePsetDefinition[] with version-specific PSet definitions
   */
  getPsetDefinitions(connectFileVersions: ConnectFileVersion[]): Observable<ConnectFilePsetDefinition[]> {
    let params = new HttpParams();

    // Add each connectFileId and versionId as paired query parameters
    // Backend receives: connectFileIds=abc&versionIds=v1&connectFileIds=def&versionIds=v2
    // Legacy models without a versionId send an empty string placeholder to maintain positional alignment
    connectFileVersions.forEach(({ connectFileId, versionId }) => {
      params = params.append('connectFileIds', connectFileId);
      params = params.append('versionIds', versionId ?? '');
    });

    return this.httpClient.get<ConnectFilePsetDefinition[]>(
      `${this.quantityTakeoffBaseURI}/connect3DModel/Properties`,
      { params }
    );
  }

  getActiveProperties(estimateId: string): Observable<any> {
    return this.httpClient.get<any>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/ActiveProperties/${estimateId}`
    );
  }

  getChangeSetsForEstimate(estimateId: string): Observable<ChangeSetDetails[]> {
    return this.httpClient.get<ChangeSetDetails[]>(`${this.quantityTakeoffBaseURI}/Changeset/${estimateId}`);
  }

  deleteTakeoffEntries(request: DeleteTakeoffEntriesRequest): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.quantityTakeoffBaseURI}/managetakeoff/deletetakeoffentries`, request);
  }
}
