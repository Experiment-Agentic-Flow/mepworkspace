import { DestroyRef, Inject, inject, Injectable } from '@angular/core';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ConnectFilePsetDefinition,
  ConnectFileVersion,
  MergePropertiesDetail,
  IMergedTakeoffItem,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails, ChangeSetUpdateRequest } from '../models/change-set-details';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ManualTakeoffBatchModificationRequest } from '../models/manual-takeoff-batch-modification-request.interface';
import { DeleteTakeoffEntriesRequest } from '../models/delete-takeoff-entries-request';
import { MergeTakeoffItemsRequest } from '../models/merge-takeoff-items-request';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffService {
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseURI: string,
    private httpClient: HttpClient,
    private estimatesApi: EstimatesApi
  ) {}

  updateTakeoffItem(changeSetRequest: ChangeSetUpdateRequest): Observable<boolean> {
    return this.httpClient.put<boolean>(`${this.quantityTakeoffBaseURI}/Changeset/UpsertChangeset`, changeSetRequest);
  }

  addTakeoffItem(takeoffItem: QuantityTakeoffItem): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`, takeoffItem);
  }

  /**
   * Applies batch modifications to manual takeoff data
   * @param request - Contains items to upsert and/or ID to delete
   */
  applyTakeoffChanges(request: ManualTakeoffBatchModificationRequest): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.quantityTakeoffBaseURI}/ManualTakeoff/ApplyTakeoffChanges`, request);
  }

  getManualTakeoffEntries(estimateId: string): Observable<ConnectFileItem[]> {
    return this.httpClient.get<ConnectFileItem[]>(`${this.quantityTakeoffBaseURI}/ManualTakeoff/${estimateId}`);
  }

  publishTakeoffData(connectFileItems: ConnectFileItem[], estimateId?: string): Observable<boolean> {
    const jobId = estimateId ?? this.estimatesApi.selectedEstimateId();
    const params = new HttpParams().set('jobId', jobId);
    return this.httpClient.post<boolean>(
      `${this.quantityTakeoffBaseURI}/takeoffItems/publishTakeoffData`,
      connectFileItems,
      { params }
    );
  }

  getModel3DIndicesAssociatedWithTakeoffItem(estimateId: string, itemId: string): Observable<number[]> {
    return this.httpClient.get<number[]>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/3DModelElements?estimateId=${estimateId}&itemId=${itemId}`
    );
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

  loadMergedProperties(jobId: string): Observable<MergePropertiesDetail[]> {
    const params = new HttpParams().set('jobId', jobId);
    return this.httpClient.get<MergePropertiesDetail[]>(`${this.quantityTakeoffBaseURI}/mergedProperties`, {
      params,
    });
  }

  saveMergedProperty(mergedProperty: MergePropertiesDetail): Observable<MergePropertiesDetail> {
    return this.httpClient.post<MergePropertiesDetail>(
      `${this.quantityTakeoffBaseURI}/mergedProperties`,
      mergedProperty
    );
  }

  /** Merges two or more 3D takeoff items into one. Synchronous — the backend mints the GUID and returns the created record. */
  mergeTakeoffItems(request: MergeTakeoffItemsRequest): Observable<IMergedTakeoffItem> {
    return this.httpClient.post<IMergedTakeoffItem>(`${this.quantityTakeoffBaseURI}/MergedTakeoffItem/merge`, request);
  }

  /** Retrieves the active merged takeoff items for an estimate. */
  getMergedItems(estimateId: string): Observable<IMergedTakeoffItem[]> {
    return this.httpClient.get<IMergedTakeoffItem[]>(
      `${this.quantityTakeoffBaseURI}/MergedTakeoffItem/${encodeURIComponent(estimateId)}`
    );
  }
}
