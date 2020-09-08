import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Guid } from 'guid-typescript';
import { take, switchMap } from 'rxjs/operators';
import {
  TakeoffView,
  AuditTrailRecord,
  TakeoffViewModel,
  RunIncludes,
  UniqueTakeoffs
} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { TakeoffConfig } from '../config/takeoff.config';

@Injectable({
  providedIn: 'root'
})
export class TakeoffService {
  constructor(
    @Inject(TakeoffConfig) private env: TakeoffConfig,
    private httpClient: HttpClient,
    private stateService: StateService
  ) {}

  getAllTakeoffRecordsByDrawingId(drawingId): Observable<TakeoffView> {
    return this.httpClient.get<TakeoffView>(this.env.takeoffV2_URI + '/takeoff/records/' + drawingId);
  }

  saveTakeoffRecords(takeoff): Observable<TakeoffView> {
    return this.httpClient.put<TakeoffView>(this.env.takeoffV2_URI + '/takeoff/records', takeoff);
  }

  deleteTakeoffByGroupId(drawingId, groupId): Observable<TakeoffView> {
    return this.httpClient.delete<TakeoffView>(
      this.env.takeoffV2_URI + '/takeoff/records/' + drawingId + '/' + groupId
    );
  }

  changeTakeoffScaleByDrawingId(drawingId, scale): Observable<any> {
    scale.screenLength = parseFloat(scale.screenLength);
    scale.drawingLength = parseFloat(scale.drawingLength);
    return this.httpClient.post(this.env.takeoffV2_URI + '/takeoff/recordsscale/' + drawingId, scale);
  }

  getUniqueTakeoffForUkEstimate(estimateId: string): Observable<UniqueTakeoffs[]> {
    return this.stateService.isEUContent$.pipe(
      take(1),
      switchMap(isEUContent => {
        if (isEUContent) {
          return this.httpClient.get<UniqueTakeoffs[]>(
            this.env.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId
          );
        }
      })
    );
  }

  createNewRun(drawingId: string, estimateId: string, options?: AuditTrailRecord): TakeoffViewModel {
    const itemId = Guid.create().toString();
    let auditTrail: AuditTrailRecord = {
      takeoffId: Guid.create().toString(),
      id: itemId, //matches groupId in canvasObject
      quantity: 0,
      isValid: false,
      systemColor: null,
      systemId: null,
      systemName: null,
      picklistId: options.picklistId,
      picklistName: null,
      jobItem: false,
      itemId: null,
      flatId: null,
      fittingEntryId: null,
      type: null,
      customItem: false,
      sizeId: null,
      unitPrice: null,
      unitLabor: 0,
      itemName: null,
      materialName: null,
      itemType: null,
      manufacturerName: null,
      userQuantityEdit: false,
      drawingName: '',
      estimateId: estimateId,
      priceTotal: 0,
      laborTotal: 0,
      sortOrder: new Date(1970, 5, 1, 0, 0, 0, 0),
      version: 0,
      discountMultiplier: 1,
      netPrice: 0,
      discountMultiplierManuallyChanged: false,
      unitLaborManuallyChanged: false,
      netPriceManuallyChanged: false,
      catalog: null,
      catalogueNumber: null
    };

    this.stateService.isEUContent$.pipe(take(1)).subscribe(isEUContent => {
      if (isEUContent) {
        // for EU items, run object is invalid if unitPrice is null or undefined
        auditTrail.unitPrice = null;
      }
    });

    if (options) {
      auditTrail = { ...auditTrail, ...options };
    }

    const newRun: TakeoffViewModel = {
      groupId: drawingId,
      itemId: itemId,
      auditType: 'composite',
      primaryPayload: null,
      secondaryPayload: auditTrail
    };
    return newRun;
  }

  createNewRunOptionsFromLastRun(lastRun: AuditTrailRecord, includes: RunIncludes) {
    const options: AuditTrailRecord = {
      //system
      systemColor: includes && includes.system ? lastRun.systemColor : null,
      systemId: includes && includes.system ? lastRun.systemId : null,
      systemName: includes && includes.system ? lastRun.systemName : null,
      picklistId: includes && includes.system ? lastRun.picklistId : null,
      picklistName: includes && includes.system ? lastRun.picklistName : null,
      flatId: includes && includes.system ? lastRun.flatId : null,
      //item
      jobItem: includes && includes.item ? lastRun.jobItem : null,
      itemId: includes && includes.item ? lastRun.itemId : null,
      fittingEntryId: includes && includes.item ? lastRun.fittingEntryId : null,
      type: includes && includes.item ? lastRun.type : null,
      customItem: includes && includes.item ? lastRun.customItem : null,
      itemName: includes && includes.item ? lastRun.itemName : null,
      materialName: includes && includes.item ? lastRun.materialName : null,
      itemType: includes && includes.item ? lastRun.itemType : null,
      manufacturerName: includes && includes.item ? lastRun.manufacturerName : null,
      catalogueNumber: includes && includes.item ? lastRun.catalogueNumber : null,
      //size
      sizeId: includes && includes.size ? lastRun.sizeId : null,
      unitPrice: includes && includes.size ? lastRun.unitPrice : null,
      unitLabor: includes && includes.size ? lastRun.unitLabor : 0,

      drawingName: lastRun.drawingName,
      estimateId: lastRun.estimateId,
      catalog: lastRun.catalog
    };

    return this.createNewRun(includes.drawingId, lastRun.estimateId, options);
  }
}
