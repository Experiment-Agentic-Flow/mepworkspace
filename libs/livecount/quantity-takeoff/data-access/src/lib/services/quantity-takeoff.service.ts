import { Inject, Injectable } from '@angular/core';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  ItemType, 
  QuantityTakeoffItem, 
  ItemTypeGroup,
  ItemTypeCategory,
  ArchitecturalItemTypes,
  ElectricalItemTypes,
  MechanicalItemTypes
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { ChangeSetDetails, ChangeSetUpdateRequest } from '../models/change-set-details';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ManualTakeoffBatchModificationRequest } from '../models/manual-takeoff-batch-modification-request.interface';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffService {
  constructor(
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseURI: string,
    private stateService: StateService,
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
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
    return this.httpClient.post<boolean>(
      `${this.quantityTakeoffBaseURI}/ManualTakeoff/ApplyTakeoffChanges`,
      request,
      { headers: this.getHeaders() }
    );
  }

  getManualTakeoffEntries(estimateId: string): Observable<ConnectFileItem[]> {
    return this.httpClient.get<ConnectFileItem[]>(`${this.quantityTakeoffBaseURI}/ManualTakeoff/${estimateId}`, {
      headers: this.getHeaders(),
    });
  }
  
  publishTakeoffData(connectFileItems: ConnectFileItem[]): Observable<boolean> {
    const jobId = this.estimatesApi.selectedEstimateId();
    const params = new HttpParams().set('jobId', jobId);
    return this.httpClient.post<boolean>(
      `${this.quantityTakeoffBaseURI}/takeoffItems/publishTakeoffData`,
      connectFileItems,
      { headers: this.getHeaders(), params }
    );
  }

  /**
   * Returns only architectural item types (for users without LC_3DQTO_ItemTypesMEP flag)
   * Returns title-cased item type names (first letter capitalized) for dropdown display 
   */
  getItemTypes(): ItemType[] {
    let itemTypeKeys = Object.keys(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    return itemTypeKeys.map((key) => ({
      id: key,
      name: this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${key}`),
    }));
  }

  /**
   * Returns grouped item types for MEP feature (LC_3DQTO_ItemTypesMEP)
   * Groups all item types by category: Architectural, Electrical, Mechanical
   */
  getItemTypesGrouped(): ItemTypeGroup[] {
    return [
      this.createItemTypeGroup(ItemTypeCategory.Architectural, ArchitecturalItemTypes),
      this.createItemTypeGroup(ItemTypeCategory.Electrical, ElectricalItemTypes),
      this.createItemTypeGroup(ItemTypeCategory.Mechanical, MechanicalItemTypes),
    ];
  }

  /**
   * Creates an ItemTypeGroup with keys (component will translate reactively)
   */
  private createItemTypeGroup(
    category: ItemTypeCategory,
    itemTypes: Record<string, string>
  ): ItemTypeGroup {
    const items: ItemType[] = Object.keys(itemTypes).map((key) => ({
      id: key,
      name: key, // Return key, component will translate
    }));

    return {
      category,
      categoryLabel: category, // Return key, component will translate
      items,
      expanded: true,
      selected: true,
    };
  }

  deleteTakeoffItem(id: string) {
    return this.httpClient.delete<string[]>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/${id}`);
  }

  getModel3DIndicesAssociatedWithTakeoffItem(estimateId: string, itemId: string): Observable<number[]> {
    return this.httpClient.get<number[]>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/3DModelElements?estimateId=${estimateId}&itemId=${itemId}`
    );
  }

  private getHeaders(): HttpHeaders {
    let header: HttpHeaders;
    this.stateService.accessToken$
      .pipe(take(1))
      .subscribe((token) => (header = new HttpHeaders({ Authorization: `Bearer ${token}` })));

    return header;
  }

  getPsetDefinitions(connectIds: string[]) {
    let params = new HttpParams();

    // Add each connectId as an indexed parameter (connectIds0, connectIds1, etc.)
    connectIds.forEach((id, index) => {
      params = params.append(`connectIds`, id);
    });

    return this.httpClient.get<any>(`${this.quantityTakeoffBaseURI}/connect3DModel/Properties`, { params });
  }

  getActiveProperties(estimateId: string): Observable<any> {
    return this.httpClient.get<any>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/ActiveProperties/${estimateId}`
    );
  }

  getChangeSetsForEstimate(estimateId: string): Observable<ChangeSetDetails[]> {
    return this.httpClient.get<ChangeSetDetails[]>(
      `${this.quantityTakeoffBaseURI}/Changeset/${estimateId}`
    );
  }
}
