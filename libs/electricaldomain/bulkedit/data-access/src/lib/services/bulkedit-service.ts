import { Inject, Injectable } from "@angular/core";
import { HttpClient } from '@angular/common/http';
import { BulkEditDataAccessConfig } from "../config/bulkedit.config";
import { DeviceOwnershipFilter, DisplayableDeviceCombination } from "../+state/bulkedit.models";
import { TranslocoService } from "@jsverse/transloco";
import { Observable } from 'rxjs';
import { DisplayableViewCable, DisplayableViewLoad, BatchUpdateCablesRequest, BatchUpdateCablesResponse, ApplyResponseForMultipleCables } from "../+state/bulkedit.models";
import { CableEntity, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';import { LoadEntity, ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';import { DeviceCombinationEntity } from "libs/electricaldomain/common/data-access/src/lib/common.models";

const CABLE_ENDPOINT = 'cable';
const LOAD_ENDPOINT = 'load';
const DEVICECOMBINATION_ENDPOINT = 'DeviceCombination';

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
    console.log('%cGetBulkCables URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/getCables/${projectId}`;
    console.log(url);
    return this.httpClient.post<DisplayableViewCable[]>(url, cableIds ?? [], { headers: { 'Accept-Language': this.activeLang } });
  }

  /**
   * Gets cable options for the current state of a cable.
   * Same endpoint as CableService.getCableOptionsWithCurrentState — POSTs the ViewCable body.
   */
  getCableOptionsWithCurrentState(projectId: string, cableId: string, currentState: ViewCable): Observable<CableEntity> {
    console.log('%cGetCableOptionsWithCurrentState URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/${projectId}/${cableId}`;
    console.log(url);
    return this.httpClient.post<CableEntity>(url, currentState, { headers: { 'Accept-Language': this.activeLang } });
  }

  /**
   * Batch-updates multiple cables with a partial patch.
   * PATCH cable/batchupdate/{projectId}
   */
  batchUpdateCables(projectId: string, request: BatchUpdateCablesRequest): Observable<BatchUpdateCablesResponse> {
    console.log('%cBatchUpdateCables URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/batchupdate/${projectId}`;
    console.log(url);
    return this.httpClient.patch<BatchUpdateCablesResponse>(url, request, { headers: { 'Accept-Language': this.activeLang } });
  }

  /**
   * Batch-applies the changes for the cables that were modified in the project.
   * POST cable/batchapply/{projectId}
   */
  batchApplyCables(projectId: string, proposedStates: ViewCable[]): Observable<ApplyResponseForMultipleCables> {
    console.log('%cBatchApplyCables URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/batchapply/${projectId}`;
    console.log(url);
    return this.httpClient.post<ApplyResponseForMultipleCables>(url, proposedStates, { headers: { 'Accept-Language': this.activeLang } });
  }

  /**
   * Gets all protective devices for the given project, with display info.
   * @param projectId The project ID to get protective devices for
   * @param deviceIds Optional list of specific device IDs to filter by. If not provided, returns all devices for the project.
   * @returns An observable of displayable device combinations.
   */
  getBulkProtectiveDevices(projectId: string, filter: DeviceOwnershipFilter[] | null): Observable<DisplayableDeviceCombination[]> {
    console.log('%cGetBulkProtectiveDevices URL:', 'background: black; color: Orange');
    const url = `${this.env.protectiveDeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/getProtectiveDevices/${projectId}`;
    console.log(url);
    return this.httpClient.post<DisplayableDeviceCombination[]>(url, filter ?? [], { headers: { 'Accept-Language': this.activeLang } });
  }

  getCombinationOptionsWithCurrentState(projectId: string, ownerId: string, locationId: string, currentState: DisplayableDeviceCombination) : Observable<DeviceCombinationEntity> {
    const url = `${this.env.protectiveDeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/${projectId}/${ownerId}/${locationId}`;
    console.log('%cGetCombinationOptionsWithCurrentState URL:', 'background: black; color: Orange');
    console.log(url);
    return this.httpClient.post<DeviceCombinationEntity>(url, currentState);
  }

    getBulkLoads(projectId: string, loadIds?: string[]): Observable<DisplayableViewLoad[]> {
      const params = (loadIds ?? []).map(id => `loadIds=${encodeURIComponent(id)}`).join('&');
      const url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/getLoads/${projectId}${params ? '?' + params : ''}`;
      console.log('%cGetBulkLoads URL:', 'background: black; color: Orange');
      console.log(url);
      return this.httpClient.get<DisplayableViewLoad[]>(url, { headers: { 'Accept-Language': this.activeLang } });
  }

  /**
   * Gets load options for the current state of a load.
   * Same endpoint as LoadService.getLoadOptionsWithCurrentState — POSTs the ViewLoad body.
   */
  getLoadOptionsWithCurrentState(projectId: string, loadId: string, currentState: ViewLoad): Observable<LoadEntity> {
    console.log('%cGetLoadOptionsWithCurrentState URL:', 'background: black; color: Orange');
    const url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/${projectId}/${loadId}?loadTypeChanged=false`;
    console.log(url);
    return this.httpClient.post<LoadEntity>(url, currentState, { headers: { 'Accept-Language': this.activeLang } });
  }

    private get activeLang(): string {
     return this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
  }

}