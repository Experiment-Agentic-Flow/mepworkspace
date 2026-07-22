import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { CableEntity, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { LoadEntity, ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';
import { ViewDistributionBoard } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { DeviceCombination } from '@hcworkspace/electricaldomain/common/data-access';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import {
  ApplyResponseForMultipleCables,
  ApplyResponseForMultipleDistributionBoards,
  ApplyResponseForMultipleLoads,
  ApplyResponseForMultipleProtectiveDevices,
  BatchCalculateCurrentRequest,
  BatchCalculateCurrentResponse,
  BatchUpdateCablesRequest,
  BatchUpdateCablesResponse,
  BatchUpdateDeviceCombinationRequest,
  BatchUpdateDeviceCombinationResponse,
  BatchUpdateDistributionBoardsRequest,
  BatchUpdateDistributionBoardsResponse,
  BatchUpdateLoadsRequest,
  BatchUpdateLoadsResponse,
  DeviceOwnershipFilter,
  DisplayableDeviceCombination,
  DisplayableViewCable,
  DisplayableViewLoad,
  ProtectiveDeviceCombinationBulkResponse,
} from '../+state/bulkedit.models';
import { BulkEditDataAccessConfig } from '../config/bulkedit.config';
import {
  DisplayableDistributionBoard,
  DistributionBoardEntity,
} from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

const CABLE_ENDPOINT = 'cable';
const LOAD_ENDPOINT = 'load';
const CALC_ENDPOINT = 'calculation';
const DEVICECOMBINATION_ENDPOINT = 'DeviceCombination';
const DISTRIBUTIONBOARD_ENDPOINT = 'distributionboard';

//To DELETE ONCE THERE IS A BACKEND ENDPOINT FOR GETTING ALL DISTRIBUTION BOARDS IN A PROJECT
interface IProjectComponentSummary {
  Id?: string;
  Discriminator?: string;
}

interface IProjectSummaryResponse {
  components?: Record<string, IProjectComponentSummary>;
}

@Injectable({
  providedIn: 'root',
})
export class BulkEditService {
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
  getCableOptionsWithCurrentState(
    projectId: string,
    cableId: string,
    currentState: ViewCable
  ): Observable<CableEntity> {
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
  batchUpdateDeviceCombinations(
    projectId: string,
    request: BatchUpdateDeviceCombinationRequest
  ): Observable<BatchUpdateDeviceCombinationResponse> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cBatchUpdateDeviceCombinations URL:', 'background: black; color: Orange');
    const url = `${this.env.protectiveDeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/batchUpdate/${projectId}`;
    console.log(url);
    return this.httpClient.patch<BatchUpdateDeviceCombinationResponse>(url, request, {
      headers: { 'Accept-Language': lang },
    });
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
    return this.httpClient.post<ApplyResponseForMultipleCables>(url, proposedStates, {
      headers: { 'Accept-Language': lang },
    });
  }

  /**
   * Gets all protective devices for the given project, with display info.
   * @param projectId The project ID to get protective devices for
   * @param deviceIds Optional list of specific device IDs to filter by. If not provided, returns all devices for the project.
   * @returns An observable of displayable device combinations.
   */
  getBulkProtectiveDevices(
    projectId: string,
    filter: DeviceOwnershipFilter[] | null
  ): Observable<ProtectiveDeviceCombinationBulkResponse> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetBulkProtectiveDevices URL:', 'background: black; color: Orange');
    const url = `${this.env.protectiveDeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/getProtectiveDevices/${projectId}`;
    console.log(url);
    return this.httpClient.post<ProtectiveDeviceCombinationBulkResponse>(url, filter ?? [], {
      headers: { 'Accept-Language': lang },
    });
  }
  /**
   * Sends a batch-apply request for protective devices with the proposed changes.
   * @param projectId The project ID for which to apply the changes.
   * @param proposedStates The list of proposed DisplayableDeviceCombination states to apply.
   * @returns An observable of the apply response for multiple protective devices.
   */
  batchApplyProtectiveDevices(
    projectId: string,
    proposedStates: DisplayableDeviceCombination[]
  ): Observable<ApplyResponseForMultipleProtectiveDevices> {
    const url = `${this.env.protectiveDeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/batchapply/${projectId}`;
    const payload = proposedStates.map((state) => this.toBatchApplyDeviceCombination(state));
    console.log('%cBatchApplyProtectiveDevices URL:', 'background: black; color: Orange');
    console.log(url);
    console.log('%cBatchApplyProtectiveDevices Payload:', 'background: black; color: Orange');
    return this.httpClient.post<ApplyResponseForMultipleProtectiveDevices>(url, payload);
  }

  //#region Private methods

  getBulkLoads(projectId: string, loadIds?: string[]): Observable<DisplayableViewLoad[]> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetBulkLoads URL:', 'background: black; color: Orange');
    const url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/getLoads/${projectId}`;
    console.log(url);
    return this.httpClient.post<DisplayableViewLoad[]>(url, loadIds ?? [], { headers: { 'Accept-Language': lang } });
  }

  /**
   * Gets load options for the current state of a load.
   * Same endpoint as LoadService.getLoadOptionsWithCurrentState — POSTs the ViewLoad body.
   */
  getLoadOptionsWithCurrentState(projectId: string, loadId: string, currentState: ViewLoad): Observable<LoadEntity> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    //getLoadOptionsWithCurrentState will only be called when the user clicks a row/cell, and will never be called
    //after a Load Type is changed so it is same to call the endpoint with `loadTypeChanged=false``
    console.log('%cGetLoadOptionsWithCurrentState URL:', 'background: black; color: Orange');
    const url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/${projectId}/${loadId}?loadTypeChanged=false`;
    console.log(url);
    return this.httpClient.post<LoadEntity>(url, currentState, { headers: { 'Accept-Language': lang } });
  }

  /**
   * Batch-applies the changes for the loads that were modified in the project.
   * POST load/batchapply/{projectId}
   */
  batchApplyLoads(projectId: string, proposedStates: ViewLoad[]): Observable<ApplyResponseForMultipleLoads> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cBatchApplyLoads URL:', 'background: black; color: Orange');
    const url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/batchapply/${projectId}`;
    console.log(url);
    return this.httpClient.post<ApplyResponseForMultipleLoads>(url, proposedStates, {
      headers: { 'Accept-Language': lang },
    });
  }

  /**
   * Batch-updates multiple loads with a partial patch.
   * PATCH load/batchupdate/{projectId}
   */
  batchUpdateLoads(projectId: string, request: BatchUpdateLoadsRequest): Observable<BatchUpdateLoadsResponse> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cBatchUpdateLoads URL:', 'background: black; color: Orange');
    const url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/batchupdate/${projectId}`;
    console.log(url);
    return this.httpClient.patch<BatchUpdateLoadsResponse>(url, request, { headers: { 'Accept-Language': lang } });
  }

  /**
   * Calculates the Current value for multiple loads in a batch.
   * POST load/batchCalculateCurrent
   */
  batchCalculateCurrent(request: BatchCalculateCurrentRequest): Observable<BatchCalculateCurrentResponse> {
    const url = `${this.env.loadLogic_URI}/${CALC_ENDPOINT}/batchCalculateCurrent`;
    console.log('%cBatchCalculateCurrent URL:', 'background: black; color: Orange');
    console.log(url);
    return this.httpClient.post<BatchCalculateCurrentResponse>(url, request);
  }

  getBulkDistributionBoards(projectId: string, boardIds?: string[]): Observable<DisplayableDistributionBoard[]> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    const headers = { 'Accept-Language': lang };
    const requestedBoardIds$ =
      boardIds && boardIds.length > 0
        ? of(boardIds)
        : this.httpClient
            .get<IProjectSummaryResponse>(`${this.env.viewProject_URI}/ViewCreatedProjects/${projectId}`, { headers })
            .pipe(
              map((project) =>
                Object.values(project.components ?? {})
                  .filter((component) => component?.Discriminator === 'DistributionBoard' && !!component.Id)
                  .map((component) => component.Id as string)
              )
            );

    return requestedBoardIds$.pipe(
      switchMap((resolvedBoardIds) => {
        if (resolvedBoardIds.length === 0) {
          return of([]);
        }

        const boardRequests = resolvedBoardIds.map((boardId) => {
          const boardUrl = `${this.env.distributionBoardLogic_URI}/${DISTRIBUTIONBOARD_ENDPOINT}/${projectId}/${boardId}`;
          return this.httpClient.get<DistributionBoardEntity>(boardUrl, { headers });
        });

        return forkJoin(boardRequests).pipe(
          map((boards) => boards.map((board) => this.toDisplayableDistributionBoard(board)))
        );
      })
    );
  }

  getDistributionBoardOptionsWithCurrentState(
    projectId: string,
    distributionBoardId: string,
    currentState: ViewDistributionBoard
  ): Observable<DistributionBoardEntity> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    const url = `${this.env.distributionBoardLogic_URI}/${DISTRIBUTIONBOARD_ENDPOINT}/${projectId}/${distributionBoardId}`;

    return this.httpClient.post<DistributionBoardEntity>(url, currentState, { headers: { 'Accept-Language': lang } });
  }

  batchUpdateDistributionBoards(
    projectId: string,
    request: BatchUpdateDistributionBoardsRequest
  ): Observable<BatchUpdateDistributionBoardsResponse> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    const url = `${this.env.distributionBoardLogic_URI}/${DISTRIBUTIONBOARD_ENDPOINT}/batchupdate/${projectId}`;

    return this.httpClient.patch<BatchUpdateDistributionBoardsResponse>(url, request, {
      headers: { 'Accept-Language': lang },
    });
  }

  batchApplyDistributionBoards(
    projectId: string,
    proposedStates: ViewDistributionBoard[]
  ): Observable<ApplyResponseForMultipleDistributionBoards> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    const url = `${this.env.distributionBoardLogic_URI}/${DISTRIBUTIONBOARD_ENDPOINT}/batchapply/${projectId}`;

    return this.httpClient.post<ApplyResponseForMultipleDistributionBoards>(url, proposedStates, {
      headers: { 'Accept-Language': lang },
    });
  }

  //#region Private methods

  private toDisplayableDistributionBoard(board: DistributionBoardEntity): DisplayableDistributionBoard {
    const currentState = board.currentState ?? {};
    return {
      ...currentState,
      connectionTypeDisplayName:
        this.resolveSelectionDisplayValue(board.options?.connectionType, currentState.connectionType) ?? undefined,
      diversityModeDisplayName:
        this.resolveSelectionDisplayValue(
          board.options?.diversity?.diversityMode,
          currentState.diversity?.diversityMode
        ) ?? undefined,
    };
  }

  private resolveSelectionDisplayValue<T>(
    options: SelectionOptions<T> | undefined,
    selectedValue: T | undefined
  ): string | null {
    if (!options || selectedValue === undefined || selectedValue === null) {
      return null;
    }

    const selectedOption = options.availableOptions?.find((option) => option.value === selectedValue);
    return selectedOption?.displayValue ?? null;
  }

  /**
   * Transforms a DisplayableDeviceCombination into the format expected by the batch-apply endpoint.
   * @param state The DisplayableDeviceCombination to transform.
   * @returns The transformed DeviceCombination with optional ownerId and locationId.
   */
  private toBatchApplyDeviceCombination(
    state: DisplayableDeviceCombination
  ): DeviceCombination & { ownerId?: string; locationId?: string } {
    return {
      ownerId: state.ownerId,
      locationId: state.locationId,
      ocpd: state.ocpd ?? null,
      rcd: state.rcd ?? null,
      afdd: state.afdd ?? null,
    };
  }

  //#endregion
}
