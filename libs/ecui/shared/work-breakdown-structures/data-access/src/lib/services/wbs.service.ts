import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { WbsItemDto } from '../models/dto/wbsitem';
import { Observable, of } from 'rxjs';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { CrudService, PaginatedRequestHandler } from '@hcworkspace/ecui/utils-common';
import { WbsEstimateIntersectDto } from '../models/dto/wbs-estimate-intersect';
import { PageResponseTrimbleApiStandards } from '@hcworkspace/ecui/utils-common-model';

// DEV: If you change any signature of the CRUD methods, please sync it up with WbsServiceStub (in spec)
@Injectable({
  providedIn: 'root',
})
export class WbsService extends CrudService {
  public concurrencyLimit: number = 5; // Define how many HTTP requests to run concurrently

  constructor(
    http: HttpClient,
    @Inject(WorkBreakdownStructuresConfig) public env: WorkBreakdownStructuresConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbs is from the prefix of controller name, WorkBreakDownsController
    super(env.wbsURI, 'workbreakdowns', http);
  }

  getWbsItems(): Observable<WbsItemDto[]> {
    return PaginatedRequestHandler.fetchAllPagesWbs({
      fetchPage: (pageIndex, pageSize) => this.getWbsItemsPage(pageIndex, pageSize),
      concurrencyLimit: this.concurrencyLimit,
    });
  }

  private getWbsItemsPage(
    pageIndex: number,
    pageSize: number
  ): Observable<PageResponseTrimbleApiStandards<WbsItemDto>> {
    return this.getRequest<PageResponseTrimbleApiStandards<WbsItemDto>>(
      `paginated?pageIndex=${pageIndex}&pageSize=${pageSize}`
    );
  }

  // Gets intersects of given estimate and optional WBS type
  getWbsEstimateIntersects(estimateId: string, wbsTypeId: string): Observable<WbsEstimateIntersectDto[]> {
    return this.getRequest<WbsEstimateIntersectDto[]>(`getweis/${estimateId}/${wbsTypeId}`);
  }

  getAllWbsEstimateIntersects(estimateId: string): Observable<WbsEstimateIntersectDto[]> {
    return this.getRequest<WbsEstimateIntersectDto[]>(`getweis/${estimateId}`);
  }

  // // Adds given intersects or update if existence
  // addWbsEstimateIntersects(records: WbsEstimateIntersectDto[]): Observable<WbsEstimateIntersectDto[]> {
  //   return this.postRequest<WbsEstimateIntersectDto[]>('addweis', records);
  // }

  // // NOTE: updateWbsEstimateIntersects needs to be able to handle intersect records that don't exist.  So if
  // // there is no intersect record yet for a given estimateId+wbsItemID, the service should add instead of update
  // updateWbsEstimateIntersects(records: WbsEstimateIntersectDto[]): Observable<WbsEstimateIntersectDto[]> {
  //   return this.postRequest<WbsEstimateIntersectDto[]>('addweis', records);
  // }

  batchAdd(wbsItems: WbsItemDto[]): Observable<WbsItemDto[]> {
    return this.postRequest<WbsItemDto[]>('batchadd', wbsItems);
  }

  addOrUpdateWbsEstimateIntersects(records: WbsEstimateIntersectDto[]): Observable<WbsEstimateIntersectDto[]> {
    return this.postRequest<WbsEstimateIntersectDto[]>('addweis', records);
  }

  deleteWbsEstimateIntersects(records: WbsEstimateIntersectDto[]): Observable<boolean> {
    return this.postRequest<boolean>('deleteweis', records);
  }

  // Delete an estimate's intersects, incl. those of estimate WBSes
  deleteIntersectsByEstimate(estimateId: string): Observable<boolean> {
    return this.getRequest<boolean>(`deleteweis_estimate/${estimateId}`);
  }

  // Restore an estimate's deleted intersects upon undo
  restoreIntersectsByEstimate(estimateId: string): Observable<WbsEstimateIntersectDto[]> {
    return this.getRequest<WbsEstimateIntersectDto[]>(`restoreweis_estimate/${estimateId}`);
  }
}
