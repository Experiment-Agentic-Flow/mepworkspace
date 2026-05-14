import { Inject, Injectable } from "@angular/core";
import { HttpClient } from '@angular/common/http';
import { BulkEditDataAccessConfig } from "../config/bulkedit.config";
import { BatchUpdateDeviceCombinationRequest, BatchUpdateDeviceCombinationResponse, DeviceOwnershipFilter, DisplayableDeviceCombination } from "../+state/bulkedit.models";
import { TranslocoService } from "@jsverse/transloco";
import { Observable } from 'rxjs';
import { DisplayableViewCable, BatchUpdateCablesRequest, BatchUpdateCablesResponse, ApplyResponseForMultipleCables } from "../+state/bulkedit.models";
import { CableEntity, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';

const CABLE_ENDPOINT = 'cable';
const DEVICECOMBINATION_ENDPOINT = 'devicecombination';

@Injectable({
    providedIn: 'root'
})
export class BulkEditService{

  constructor(
    private httpClient: HttpClient,
    @Inject(BulkEditDataAccessConfig) private env: BulkEditDataAccessConfig,
    private translocoService: TranslocoService
  ) {}

  getBulkCables(projectId: string, cableIds?: string[]): Observable<DisplayableViewCable[]> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetBulkCables URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/getCables/${projectId}`;
    console.log(url);
    return this.httpClient.post<DisplayableViewCable[]>(url, cableIds ?? [], { headers: { 'Accept-Language': lang } });
  }

  /**
   * Gets cable options for the current state of a cable.
   * Same endpoint as CableService.getCableOptionsWithCurrentState — POSTs the ViewCable body.
   */
  getCableOptionsWithCurrentState(projectId: string, cableId: string, currentState: ViewCable): Observable<CableEntity> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetCableOptionsWithCurrentState URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/${projectId}/${cableId}`;
    console.log(url);
    return this.httpClient.post<CableEntity>(url, currentState, { headers: { 'Accept-Language': lang } });
  }

  /**
   * Batch-updates multiple cables with a partial patch.
   * PATCH cable/batchupdate/{projectId}
   */
  batchUpdateCables(projectId: string, request: BatchUpdateCablesRequest): Observable<BatchUpdateCablesResponse> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cBatchUpdateCables URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/batchupdate/${projectId}`;
    console.log(url);
    return this.httpClient.patch<BatchUpdateCablesResponse>(url, request, { headers: { 'Accept-Language': lang } });
  }

    /**
   * Batch-updates multiple protective devices with a partial patch.
   * PATCH devicecombination/batchupdate/{projectId}
   */
  batchUpdateDeviceCombinations(projectId: string, request: BatchUpdateDeviceCombinationRequest): Observable<BatchUpdateDeviceCombinationResponse> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cBatchUpdateDeviceCombinations URL:', 'background: black; color: Orange');
    const url = `${this.env.protectiveDeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/batchUpdate/${projectId}`;
    console.log(url);
    return this.httpClient.patch<BatchUpdateDeviceCombinationResponse>(url, request, { headers: { 'Accept-Language': lang } });
  }

  /**
   * Batch-applies the changes for the cables that were modified in the project.
   * POST cable/batchapply/{projectId}
   */
  batchApplyCables(projectId: string, proposedStates: ViewCable[]): Observable<ApplyResponseForMultipleCables> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cBatchApplyCables URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/batchapply/${projectId}`;
    console.log(url);
    return this.httpClient.post<ApplyResponseForMultipleCables>(url, proposedStates, { headers: { 'Accept-Language': lang } });
  }

  /**
   * Gets all protective devices for the given project, with display info.
   * @param projectId The project ID to get protective devices for
   * @param deviceIds Optional list of specific device IDs to filter by. If not provided, returns all devices for the project.
   * @returns An observable of displayable device combinations.
   */
  getBulkProtectiveDevices(projectId: string, filter: DeviceOwnershipFilter[] | null): Observable<DisplayableDeviceCombination[]> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetBulkProtectiveDevices URL:', 'background: black; color: Orange');
    const url = `${this.env.protectiveDeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/getProtectiveDevices/${projectId}`;
    console.log(url);
    return this.httpClient.post<DisplayableDeviceCombination[]>(url, filter ?? [], { headers: { 'Accept-Language': lang } });
  }
}