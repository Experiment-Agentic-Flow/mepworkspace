import { EstimatingEntity } from '../data/TwineRec';
import {
  MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto,
  EstimateItemBatchDeleteRequest,
  EstimateItemService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { TakeoffServiceEstimateItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TypeId } from '../data/TypeId';
import { EstimateItem, EstimateItemParentFooter } from '../data/EstimateItem';
import { WbsItem } from '../data/WbsItem';
import { EstimateService, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate, EstimateInfo } from '../data/Estimate';
import {
  FieldPath,
  TrackableChange,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  TrackableChangeUpdate,
} from '@hcworkspace/ecui/utils-common';
import {
  ChangeMethod,
  ChangeType,
} from '@hcworkspace/ecui/utils-common-model';
import { TotalsPageItem } from '../data/totalspageitem';
import { TotalsPageRowItem } from '../data/totalspagerowitem';
import { EstimateChangeHelper } from '../components/estimate/helpers/EstimateChangeHelper';
import { cloneDeep } from 'lodash';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsEstimateIntersectDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { TotalsPageItemDto } from '../data/totalspageitemdto';
import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

class PendingAdd {
  constructor(
    public typeId: string,
    public entity: EstimatingEntity,
    public addMethod: ChangeMethod
  ) {}
}

class PendingUpdate {
  constructor(
    public typeId: string,
    public entity: EstimatingEntity,
    public changedFieldName: string,
    public trackableChangeUpdate: TrackableChangeUpdate,
    public changeMethod: ChangeMethod
  ) {}
}

class PendingDelete {
  constructor(
    public typeId: string,
    public entity: EstimatingEntity,
    public deleteMethod: ChangeMethod
  ) {}
}

export class EstimateDataAccess {
  private _pendingUpdates: PendingUpdate[] | undefined;
  private _pendingAdds: PendingAdd[] | undefined;
  private _pendingDeletes: PendingDelete[] | undefined;
  private _batchUpdateCount = 0; // so we catch nested batch calls
  private _batchDeleteCount = 0; // so we catch nested batch calls
  private _batchAddCount = 0; // so we catch nested batch calls
  public userName: string;
  public userEmail: string;
  public isBusyAdding: boolean;
  public estimateId: string;
  public noUpdatesOnAdd = false;

  constructor(
    public estimate: Estimate,
    public estimateService: EstimateService,
    public estimateItemService: EstimateItemService,
    public estimateTotalsService: EstimateTotalsService,
    public wbsLoadSave: WbsLoadSaveService,
    public ecNotifier: EstimateChangeNotifier,
  ) {
    this.userName = localStorage.getItem('userName') ?? "";
    this.userEmail = localStorage.getItem('userEmail') ?? "";    
    this.estimateId = this.estimate?.id ?? "";

    this._pendingUpdates = undefined;
    this._pendingAdds = undefined;
    this._pendingDeletes = undefined;

    if (wbsLoadSave) {
      this.wbsLoadSave.wbsItemIntersectsUpdated$.subscribe(result => {
        if (result)
          this.wbsLoadSave.clearUpdatedWbsItemIntersects();
      });

      this.wbsLoadSave.wbsItemIntersectsDeleted$.subscribe(result => {
        if (result)
          this.wbsLoadSave.clearDeletedWbsItemIntersects();
      });      
    }
  }

  checkEntity(entity: EstimatingEntity, changeType: ChangeType) {
    const breakpoint = 0;
  }

  // this is for writing 
  writeToHistory(trackableChanges: TrackableChange[], completed?: (error?: HttpErrorResponse) => void) {
    if (this.estimateItemService && trackableChanges.length) {
      const tcPayloads = trackableChanges.map((tc) => JSON.stringify(tc));
      
      // this method "addEstimateItems" is terribly named.  It is used to submit trackablechanges
      // to the estimateItem service which will handle updating history for multiple types of records,
      // but it also parses the trackable changes for estimateItem records and actually does the work of adding, updating, and deleting them
      this.estimateItemService.addEstimateItems(tcPayloads).subscribe({
        next: () => {
          if (completed)
            completed();
        },
        error: (error: HttpErrorResponse) => {
          if (completed)
            completed(error);
        
          this.estimateChangeHistoryWriteFailed(trackableChanges, error);
        }
      });
    }
  }

  updateEstimateModifiedDate(date?: Date) {
    if (this.estimateService && this.estimate) {
      this.setEstimateModifiedOnBy(date);
      this.estimateService.update(this.estimate.mepEstimate.mepEstimateDto).subscribe({
        next: (result) => {
          this.estimate.copyMepEstimateDates(result);
        },
        error: (error) => {
          this.estimateWriteFailed([], error);
        }
      });
    }
  }

  updateEstimate() {
    if (this.estimateService && this.estimate?.mepEstimate) {
      this.setEstimateModifiedOnBy();
      this.estimateService.update(this.estimate.mepEstimate.mepEstimateDto).subscribe({
        next: (result) => {
          console.log('Success updating estimate');
        },
        error: (error) => {
          this.estimateWriteFailed([], error);
        }
      });
    }
  }

  applyEstimateItemChanges(trackableChanges: TrackableChange[], date: Date, doneSuccess?: () => void, doneFailed?: (error: HttpErrorResponse) => void) {
    if (this.estimateItemService && trackableChanges.length) {
      const adds = trackableChanges.filter((tc) => tc.changeType === ChangeType.Add) as TrackableChangeAddRecord[];
      const updates = trackableChanges.filter((tc) => tc.changeType === ChangeType.Update) as TrackableChangeUpdate[];
      const deletes = trackableChanges.filter((tc) => tc.changeType === ChangeType.Delete) as TrackableChangeDeleteRecord[];

      const tcPayloads = trackableChanges.map((tc) => JSON.stringify(tc));

      this.estimateItemService.addEstimateItems(tcPayloads).subscribe({
        next: () => {
          if (adds.length)
            this.estimateChangeNotifyAdded(adds);
          if (updates.length)
            this.estimateChangeNotifyUpdated(updates);
          if (deletes.length)
            this.estimateChangeNotifyDeleted(deletes);

          this.updateEstimateModifiedDate(date);
          if (doneSuccess)
            doneSuccess();
        },
        error: (error: HttpErrorResponse) => {
          if (adds.length)
            this.estimateChangeNotifyAddFailed(adds, error);
          if (updates.length)
            this.estimateChangeNotifyUpdateFailed(updates, error);
          if (deletes.length)
            this.estimateChangeNotifyDeleteFailed(deletes, error);

          if (doneFailed)
            doneFailed(error);          
        }
      });
    }
  }

  setEstimateModifiedOnBy(date?: Date) {
    if (this.estimate?.mepEstimate) {
      this.estimate.lastModifiedOn = date ?? new Date(Date.now())
      this.estimate.lastModifiedBy = this.userName;
      this.estimate.lastModifiedById = this.userEmail;
      this.estimate.mepEstimate.lastModifiedOn = this.estimate.lastModifiedOn;
      this.estimate.mepEstimate.lastModifiedBy = this.estimate.lastModifiedBy;
      this.estimate.mepEstimate.lastModifiedById = this.estimate.lastModifiedById;
    }
  }

  // NOTE: we initialize the class with an estimate, if you need to write to two different estimates at once you should
  // instantiate two EstimateDataAccess objects
  // NOTE: if you want to pass in a callback to handle snackbar or other things like that to updateItem() then wrap
  // your call to updateItem() in a batchUpdateBegin()/batchUpdateEnd()
  updateItem(
    typeId: string,
    entity: EstimatingEntity,
    changedFieldName: string,
    trackableChangeUpdate: TrackableChangeUpdate,
    changeMethod: ChangeMethod
  ): void {
    const lastModifiedOn = new Date(Date.now());
    const lastModifiedBy = this.userName;
    const lastModifiedById = this.userEmail;

    this.checkEntity(entity, ChangeType.Update);

    if (trackableChangeUpdate) {
      trackableChangeUpdate = cloneDeep(trackableChangeUpdate);
      if (typeId === EstimateItem.typeId) {
        EstimateChangeHelper.beforeUpdateItem(trackableChangeUpdate, entity as EstimateItem);
      }
      EstimateDataAccess.stringifyFields(trackableChangeUpdate, this.estimateId);
    }

    if (this._pendingUpdates) {
      if (typeId === EstimateItem.typeId) {
        const estimateItem = entity as EstimateItem;
        estimateItem.lastModifiedOn = lastModifiedOn;
        estimateItem.lastModifiedBy = lastModifiedBy;
        estimateItem.lastModifiedById = lastModifiedById;        
      } else if (typeId === TotalsPageItem.typeId || typeId === TotalsPageRowItem.typeId) {
        let totalsPageItem = entity as TotalsPageItem;
        if (entity instanceof TotalsPageRowItem) {
          totalsPageItem = entity.totalsPageItem ?? this.estimate.totalsPageItems.getById(entity.id);
        }

        totalsPageItem.lastModifiedOn = lastModifiedOn;
        totalsPageItem.lastModifiedBy = lastModifiedBy;
        totalsPageItem.lastModifiedById = lastModifiedById;        
      }

      const pendingUpdate = new PendingUpdate(typeId, entity, changedFieldName, trackableChangeUpdate, changeMethod);
      this._pendingUpdates.push(pendingUpdate);
      return;
    }

    if (typeId === EstimateItem.typeId) {
      // facilitate testing
      if (!this.estimateItemService) 
        return;

      const dto = new TakeoffServiceEstimateItemDto();
      const estimateItem = entity as EstimateItem;
      estimateItem.lastModifiedOn = lastModifiedOn;
      estimateItem.lastModifiedBy = lastModifiedBy;
      estimateItem.lastModifiedById = lastModifiedById;
      TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);

      if (
        trackableChangeUpdate &&
        (Object.keys(trackableChangeUpdate.fromValues).length !== 0 ||
          Object.keys(trackableChangeUpdate.toValues).length !== 0)
      ) {
        this.applyEstimateItemChanges([trackableChangeUpdate], lastModifiedOn);
      }
    } else if (typeId === TotalsPageItem.typeId || typeId === TotalsPageRowItem.typeId) {
      // facilitate testing
      if (!this.estimateTotalsService) 
        return;

      let totalsPageItem = entity as TotalsPageItem;
      if (entity instanceof TotalsPageRowItem) {
        totalsPageItem = entity.totalsPageItem ?? this.estimate.totalsPageItems.getById(entity.id);
        let totalsPageItemFieldName = changedFieldName;
        if (totalsPageItemFieldName === 'percent') {
          totalsPageItemFieldName = 'value';
        }
        totalsPageItem[totalsPageItemFieldName] = entity[changedFieldName];
      }

      totalsPageItem.lastModifiedOn = lastModifiedOn;
      totalsPageItem.lastModifiedBy = lastModifiedBy;
      totalsPageItem.lastModifiedById = lastModifiedById;

      const dto = TotalsPageItem.toDto(totalsPageItem);
      this.estimateTotalsService.updateEstimateTotalsById(dto).subscribe({
        next: () => {
          if (trackableChangeUpdate) {
            this.writeToHistory([trackableChangeUpdate]);
          }
          this.updateEstimateModifiedDate(lastModifiedOn);
          this.estimateChangeNotifyUpdated([trackableChangeUpdate]);
        },
        error: (error) => {
          this.estimateChangeNotifyUpdateFailed([trackableChangeUpdate], error);
        }
      });
    } else if (typeId === WbsItem.typeId) {
      const wbsItem = entity as WbsItem;
      // facilitate testing
      if (!this.wbsLoadSave) 
        return;

      const dto = new WbsEstimateIntersectDto();
      wbsItem.copyToWbsEstimateIntersectDto(dto);

      // add also does update for now
      this.wbsLoadSave.addOrUpdateWbsEstimateIntersects([dto]).subscribe({
        next: (result) => {
          // Perhaps comment this out until we want to handle WBS item history?
          if (trackableChangeUpdate) {
            this.writeToHistory([trackableChangeUpdate]);
          }
          this.updateEstimateModifiedDate(lastModifiedOn);
          this.estimateChangeNotifyUpdated([trackableChangeUpdate]);
        },
        error: (error) => {
          this.estimateChangeNotifyUpdateFailed([trackableChangeUpdate], error);
        }
      });
    } else if (typeId === TypeId.EstimateInfo) {
      const estInfo = entity as EstimateInfo;
      // facilitate testing
      if (!this.estimateService) 
        return;
      
      if (this.estimate?.mepEstimate) {
        const value = FieldPath.getValueFromPropertyPath(trackableChangeUpdate.toValues, trackableChangeUpdate.baseChangeFieldName);
        this.estimate.mepEstimate.setFieldValue(FieldPath.nameof<Estimate>("estimateInfo") + "." + trackableChangeUpdate.baseChangeFieldName, value);
        this.setEstimateModifiedOnBy();

        this.estimateService.update(this.estimate.mepEstimate.mepEstimateDto).subscribe({
          next: (result) => {
            this.estimate.copyMepEstimateDates(result);
            this.estimateChangeNotifyUpdated([trackableChangeUpdate]);
          },
          error: (error) => {
            this.estimateChangeNotifyUpdateFailed([trackableChangeUpdate], error);
          }
        });        
      }
    }
  }

  batchUpdateBegin() {
    if (this._batchUpdateCount === 0) {
      this._pendingUpdates = [];
    }
    ++this._batchUpdateCount;
  }

  batchUpdateEnd(completed?: (count: number, typeId?: string) => void) {
    --this._batchUpdateCount;
    if (this._batchUpdateCount === 0) 
        this.doBatchUpdateEnd(completed);
  }

  private doBatchUpdateEnd(completed?: (count: number, typeId?: string) => void) {
    const lastModifiedOn = new Date(Date.now());    
    this.checkEntity(undefined, ChangeType.Update);

    const pendingUpdates = this._pendingUpdates;
    this._pendingUpdates = undefined;

    if (!pendingUpdates || pendingUpdates.length === 0) {
      this.doneBatch(ChangeType.Delete, [], completed, '');
      return;
    }

    if (pendingUpdates && pendingUpdates.length) {
      const pendingUpdateEstimateItems = pendingUpdates.filter((pa) => pa.entity instanceof EstimateItem);
      const pendingUpdateTotalsPageItems = pendingUpdates.filter(
        (pa) => pa.entity instanceof TotalsPageItem || pa.entity instanceof TotalsPageRowItem
      );
      const pendingUpdateWbsItems = pendingUpdates.filter((pa) => pa.entity instanceof WbsItem);

      if (pendingUpdateEstimateItems.length) {
        this.updateEstimateItems(pendingUpdateEstimateItems, lastModifiedOn, completed);
      }
      
      if (pendingUpdateTotalsPageItems.length) {
        this.updateTotalsPageItems(pendingUpdateTotalsPageItems, lastModifiedOn, completed);
      }      

      if (pendingUpdateWbsItems.length) {
        this.updateWbsItems(pendingUpdateWbsItems, completed);
      }      
    }
  }

  updateEstimateItems(pendingUpdateEstimateItems: PendingUpdate[], lastModifiedOn: Date, completed?: (count: number, typeId?: string) => void) {
    if (pendingUpdateEstimateItems.length) {
      const typeId = EstimateItem.typeId;
      if (!this.estimateItemService) {
        this.doneBatch(ChangeType.Update, undefined, completed, typeId);
      } else {
        const dtos: TakeoffServiceEstimateItemDto[] = [];
        const tcus: TrackableChange[] = [];

        pendingUpdateEstimateItems.forEach((pa) => {
          const estimateItem = pa.entity as EstimateItem;
          const tcu = pa.trackableChangeUpdate;
          const dto = new TakeoffServiceEstimateItemDto();

          estimateItem.lastModifiedOn = lastModifiedOn;
          estimateItem.lastModifiedBy = this.userName;
          estimateItem.lastModifiedById = this.userEmail;

          tcus.push(tcu);
          TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
          dtos.push(dto);
        });

        this.applyEstimateItemChanges(tcus, 
          lastModifiedOn,
          () => this.doneBatch(ChangeType.Update, pendingUpdateEstimateItems.map((elem) => elem.entity), completed, typeId),
          () => this.doneBatch(ChangeType.Update, undefined, completed, typeId)
        );
      }
    }
  }

  updateTotalsPageItems(pendingUpdateTotalsPageItems: PendingUpdate[], lastModifiedOn: Date, completed?: (count: number, typeId?: string) => void) {
    if (pendingUpdateTotalsPageItems.length) {
      const typeId = TotalsPageItem.typeId;
      if (!this.estimateTotalsService) {
        this.doneBatch(ChangeType.Update, undefined, completed, typeId);
      } else {
        const dtos: TotalsPageItemDto[] = [];

        pendingUpdateTotalsPageItems.forEach((pa) => {
          let totalsPageItem = pa.entity as TotalsPageItem;
          const tcu = pa.trackableChangeUpdate;

          if (pa.entity instanceof TotalsPageRowItem) {
            totalsPageItem = pa.entity.totalsPageItem ?? this.estimate.totalsPageItems.getById(pa.entity.id);

            let totalsPageItemFieldName = tcu.baseChangeFieldName;
            if (totalsPageItemFieldName === 'percent') {
              totalsPageItemFieldName = 'value';
            }
            totalsPageItem[totalsPageItemFieldName] = pa.entity[tcu.baseChangeFieldName];
          }

          totalsPageItem.lastModifiedOn = lastModifiedOn;
          totalsPageItem.lastModifiedBy = this.userName;
          totalsPageItem.lastModifiedById = this.userEmail;

          //const tcu = pa.trackableChangeUpdate;
          const dto = TotalsPageItem.toDto(totalsPageItem);
          dtos.push(dto);
        });

        // TODO: need a proper batch method for totals page items.  Pretty rare that a user would
        // generate more than one at a time, but they could - copy/paste multiple tpitem rows on the grid
        const millisecondDelay = 100;
        const intervalId = window.setInterval(() => {
          if (dtos.length === 0) {
            window.clearInterval(intervalId);
            this.updateEstimateModifiedDate(lastModifiedOn);
            this.doneBatch(ChangeType.Update, [], completed, typeId);
          } else {
            const dto = dtos[0];
            const tcu = pendingUpdateTotalsPageItems.firstOrDefault(
              (pa) => pa.entity.id === dto.id
            ).trackableChangeUpdate;

            dtos.remove(dto);

            // update uses batchadd at the moment
            this.estimateTotalsService.updateEstimateTotalsById(dto).subscribe(
              (result) => {
                this.updateEstimateModifiedDate(lastModifiedOn);
                this.writeToHistory([tcu]);
                this.doneBatch(
                  ChangeType.Update,
                  pendingUpdateTotalsPageItems.map((elem) => elem.entity),
                  completed,
                  typeId
                );
                this.estimateChangeNotifyUpdated([tcu]);
              },
              (error) => {
                this.doneBatch(ChangeType.Update, undefined, completed, typeId);
                this.estimateChangeNotifyUpdateFailed([tcu], error);
              }
            );
          }
        }, millisecondDelay);
      }
    }
  }

  updateWbsItems(pendingUpdateWbsItems: PendingUpdate[], completed?: (count: number, typeId?: string) => void) {
    if (pendingUpdateWbsItems.length) {
      const typeId = WbsItem.typeId;
      if ( ! this.wbsLoadSave) {
        this.doneBatch(ChangeType.Update, undefined, completed, typeId);
      } else {
        const dtos: WbsEstimateIntersectDto[] = [];
        const tcus: TrackableChangeUpdate[] = [];

        pendingUpdateWbsItems.forEach((pa) => {
          const wbsItem = pa.entity as WbsItem;
          const tcu = pa.trackableChangeUpdate;
          const dto = new WbsEstimateIntersectDto();

          tcus.push(tcu);
          wbsItem.copyToWbsEstimateIntersectDto(dto);
          dtos.push(dto);
        });
        // update uses batchadd at the moment
        this.wbsLoadSave.addOrUpdateWbsEstimateIntersects(dtos).subscribe({
          next: (result) => {
            this.updateEstimateModifiedDate();
            this.writeToHistory(tcus);
            this.doneBatch(ChangeType.Update, pendingUpdateWbsItems.map((elem) => elem.entity), completed, typeId);
            this.estimateChangeNotifyUpdated(tcus);
          },
          error: (error) => {
            this.doneBatch(ChangeType.Update, undefined, completed, typeId);
            this.estimateChangeNotifyUpdateFailed(tcus, error);
          }
        });
      }
    }
  }


  // NOTE: we initialize the class with an estimate, if you need to write to two different estimates at once you should
  // instantiate two EstimateDataAccess objects
  // NOTE: if you want to pass in a callback to handle snackbar or other things like that to addItem() then wrap
  // your call to addItem() in a batchAddBegin()/batchAddEnd()

  addItem(typeId: string, entity: EstimatingEntity, addMethod: ChangeMethod): void {
    const createdOn = new Date(Date.now());
    const createdBy = this.userName;
    const createdById = this.userEmail;

    this.checkEntity(entity, ChangeType.Add);

    if (this._pendingAdds) {
      if (typeId === TypeId.EstimateItem) {
        const estimateItem = entity as EstimateItem;
        if (!estimateItem.createdOn) {
          estimateItem.createdOn = createdOn;
          estimateItem.lastModifiedOn = estimateItem.createdOn;
        }
      } else if (typeId === TypeId.TotalsPageItem) {
        const totalsPageItem = entity as TotalsPageItem;
        if (!totalsPageItem.createdOn) {
          totalsPageItem.createdOn = createdOn;
          totalsPageItem.lastModifiedOn = totalsPageItem.createdOn;
        }
      }

      const pendingAdd = new PendingAdd(typeId, entity, addMethod);
      this._pendingAdds.push(pendingAdd);
      return;
    }

    if (typeId === TypeId.EstimateItem) {
      const estimateItem = entity as EstimateItem;

      // facilitate testing when no service
      if (!this.estimateItemService) {
        return;
      }

      if (estimateItem instanceof EstimateItemParentFooter) {
        // we don't actually save these to the service
        return;
      } 

      if (!this.noUpdatesOnAdd) {
        if (!estimateItem.createdOn) {
          estimateItem.createdOn = createdOn;
          estimateItem.lastModifiedOn = estimateItem.createdOn;
        }

        estimateItem.createdBy = createdBy;
        estimateItem.createdById = createdById;
      }

      // send to service
      const dto = new TakeoffServiceEstimateItemDto();
      TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
      // EstimateItemService accepts add as update
      if (this.estimate)
        this.estimate.estimateItems.add(estimateItem);


      const tcus: TrackableChange[] = [];
      if (dto.payload !== null || dto.payload !== '') {
        const trackableChangeAdd = this.trackableChangeAddRecord(dto.payload, addMethod, typeId);
        tcus.push(trackableChangeAdd);
      }

      this.applyEstimateItemChanges(tcus, createdOn);
    } else if (typeId === TotalsPageItem.typeId) {
      if (!this.estimateTotalsService)
        return;

      const totalsPageItem = entity as TotalsPageItem;

      if (!totalsPageItem.createdOn) {
        totalsPageItem.createdOn = createdOn;
        totalsPageItem.lastModifiedOn = totalsPageItem.createdOn;
      }      

      totalsPageItem.createdBy = createdBy;
      totalsPageItem.createdById = createdById;

      // send to service
      const dto = TotalsPageItem.toDto(totalsPageItem);
      // EstimateItemService accepts add as update
      if (this.estimate)
        this.estimate.totalsPageItems.add(totalsPageItem);

      const trackableChanges: TrackableChangeAddRecord[] = [];
      const trackableChangeAdd = this.trackableChangeAddRecord(dto, addMethod, typeId);
      trackableChanges.push(trackableChangeAdd);

      this.estimateTotalsService.createEstimateTotals(dto).subscribe({
        next: (result) => {
          if (result) {
            this.writeToHistory(trackableChanges);
            if (addMethod !== ChangeMethod.Initialize)
              this.updateEstimateModifiedDate();
            this.estimateChangeNotifyAdded(trackableChanges);            
          }
        },
        error: (error) => {
          if (this.estimate) 
            this.estimate.totalsPageItems.removeById(totalsPageItem.id);

          this.estimateChangeNotifyAddFailed(trackableChanges, error);                 
        }
      });
    } else if (typeId === WbsItem.typeId) {
      const wbsItem = entity as WbsItem;
      if (this.wbsLoadSave) {
        const dto = new WbsEstimateIntersectDto();
        wbsItem.copyToWbsEstimateIntersectDto(dto);

        const trackableChanges: TrackableChangeAddRecord[] = [];
        const trackableChangeAdd = this.trackableChangeAddRecord(dto, addMethod, typeId);
        trackableChanges.push(trackableChangeAdd);

        this.wbsLoadSave.addOrUpdateWbsEstimateIntersects([dto]).subscribe({
          next: (result) => {
            if (result) {
              this.writeToHistory(trackableChanges);
              this.updateEstimateModifiedDate();              
              this.estimateChangeNotifyAdded(trackableChanges);
            }
          },
          error: (error) => {
            this.estimateChangeNotifyAddFailed(trackableChanges, error);            
          }
        });
      }
    }
  }

  batchAddBegin() {
    if (this._batchAddCount === 0) {
      this._pendingAdds = [];
    }
    ++this._batchAddCount;
  }

  batchAddEnd(completed?: (count: number, typeId?: string) => void) {
    --this._batchAddCount;
    if (this._batchAddCount === 0) 
        this.doBatchAddEnd(completed);
  }

  private doBatchAddEnd(completed?: (count: number, typeId?: string) => void) {
    const createdBy = this.userName;
    const createdById = this.userEmail;
    const createdOn = new Date();

    this.checkEntity(undefined, ChangeType.Add);

    const pendingAdds = this._pendingAdds;
    this._pendingAdds = undefined;

    if (pendingAdds && pendingAdds.length) {
      const pendingAddEstimateItems = pendingAdds.filter(
        (pa) => pa.entity instanceof EstimateItem && !(pa.entity instanceof EstimateItemParentFooter)
      );
      const pendingAddTotalsPageItems = pendingAdds.filter(
        (pa) => pa.entity instanceof TotalsPageItem || pa.entity instanceof TotalsPageRowItem
      );
      const pendingAddWbsItems = pendingAdds.filter((pa) => pa.entity instanceof WbsItem);

      this.isBusyAdding = true;

      if (pendingAddEstimateItems.length) {
        const typeId = EstimateItem.typeId;
        if (!this.estimateItemService) {
          this.doneBatch(ChangeType.Add, undefined, completed, typeId);
        } else {
          if (!this.noUpdatesOnAdd) {
            pendingAddEstimateItems.forEach((pa) => {
              const estimateItem = pa.entity;
              if (!estimateItem.order && this.estimate) estimateItem.order = this.estimate.getNextEstimateItemOrder();
            });
          }

          const dtos: TakeoffServiceEstimateItemDto[] = [];
          pendingAddEstimateItems.forEach((pa) => {
            const estimateItem = pa.entity as EstimateItem;
            const dto = new TakeoffServiceEstimateItemDto();

            if (!this.noUpdatesOnAdd) {
              estimateItem.createdBy = createdBy;
              estimateItem.createdById = createdById;

              if (!estimateItem.createdOn) {
                estimateItem.createdOn = createdOn;
                estimateItem.lastModifiedOn = estimateItem.createdOn;
              }
            }

            if (this.estimate)
                this.estimate.estimateItems.add(estimateItem);

            TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
            dtos.push(dto);
          });

          const trackableChanges: TrackableChange[] = [];
          dtos.forEach((element) => {
            if (element.payload !== null || element.payload !== '') {
              const pa = pendingAddEstimateItems.firstOrDefault(
                (pa) => pa.entity instanceof EstimateItem && pa.entity.id === element.itemId
              );
              const method = pa ? pa.addMethod : ChangeMethod.Unknown;

              const trackableChangeAdd = this.trackableChangeAddRecord(element.payload, method, typeId);
              trackableChanges.push(trackableChangeAdd);
            }
          });

          this.applyEstimateItemChanges(trackableChanges, 
            createdOn,
            () => this.doneBatch(ChangeType.Add, pendingAddEstimateItems.map((elem) => elem.entity), completed, typeId),
            () => this.doneBatch(ChangeType.Add, undefined, completed, typeId)
          );
        }
      }

      if (pendingAddTotalsPageItems.length) {
        const typeId = TotalsPageItem.typeId;
        if (!this.estimateTotalsService) {
          this.doneBatch(ChangeType.Add, undefined, completed, typeId);
        } else {
          const dtos: TotalsPageItemDto[] = [];
          pendingAddTotalsPageItems.forEach((pa) => {
            let totalsPageItem = pa.entity as TotalsPageItem;
            if (totalsPageItem instanceof TotalsPageRowItem)
              totalsPageItem = (pa.entity as TotalsPageRowItem).totalsPageItem;

            if (this.estimate)
              this.estimate.totalsPageItems.add(totalsPageItem);

            totalsPageItem.createdBy = createdBy;
            totalsPageItem.createdById = createdById;

            const dto = TotalsPageItem.toDto(totalsPageItem);
            dtos.push(dto);
          });

          // TODO: need a proper batch method for totals page items.  Pretty rare that a user would
          // generate more than one at a time, but they could - copy/paste multiple tpitem rows on the grid
          const millisecondDelay = 100;
          const intervalId = window.setInterval(() => {
            if (dtos.length === 0) {
              window.clearInterval(intervalId);
              this.updateEstimateModifiedDate();
              this.doneBatch(
                ChangeType.Add,
                pendingAddTotalsPageItems.map((elem) => elem.entity),
                completed,
                typeId
              );
            } else {
              const dto = dtos[0];
              dtos.remove(dto);

              const pa = pendingAdds.firstOrDefault((pa) => pa.entity.id === dto.id);
              const method = pa ? pa.addMethod : ChangeMethod.Unknown;
              const trackableChanges: TrackableChangeAddRecord[] = [];
              const trackableChangeAdd = this.trackableChangeAddRecord(dto, method, typeId);
              trackableChanges.push(trackableChangeAdd);

              this.estimateTotalsService.createEstimateTotals(dto).subscribe(
                (result) => {
                  if (result) {
                    this.writeToHistory(trackableChanges);
                    this.estimateChangeNotifyAdded(trackableChanges);
                  }
                },
                (error) => {
                  if (this.estimate) 
                    dtos.forEach((dto) => this.estimate.totalsPageItems.removeById(dto.id));

                  this.doneBatch(ChangeType.Add, undefined, completed, typeId);
                  this.estimateChangeNotifyAddFailed(trackableChanges, error);
                }
              );
            }
          }, millisecondDelay);
        }
      }

      if (pendingAddWbsItems.length) {
        const typeId = WbsItem.typeId;

        if ( ! this.wbsLoadSave) {
          this.doneBatch(ChangeType.Add, undefined, completed, typeId);
        } else {
          const dtos: WbsEstimateIntersectDto[] = [];
          const trackableChanges: TrackableChangeAddRecord[] = [];

          pendingAddWbsItems.forEach((pa) => {
            const wbsItem = pa.entity as WbsItem;
            const dto = new WbsEstimateIntersectDto();
            wbsItem.copyToWbsEstimateIntersectDto(dto);
            dtos.push(dto);
            const changeMethod = pa ? pa.addMethod : ChangeMethod.Unknown;
            const entity = dto as unknown as { id: string, typeId: string};
            const tcd = new TrackableChangeAddRecord(entity, changeMethod);
            trackableChanges.push(tcd);
          });

          this.wbsLoadSave.addOrUpdateWbsEstimateIntersects(dtos).subscribe({
            next: (result) => {
              this.updateEstimateModifiedDate();
              // TODO: we don't write any history records on add (yet).
              // Add is complicated for WBS items, and it would only make sense to write history for added Estimate Wbs Items
              this.doneBatch(ChangeType.Add, pendingAddWbsItems.map((elem) => elem.entity), completed, typeId);
              this.estimateChangeNotifyAdded(trackableChanges);
            },
            error: (error) => {
              this.doneBatch(ChangeType.Add, undefined, completed, typeId);
              this.estimateChangeNotifyAddFailed(trackableChanges, error);
            }
          });
        }
      }
    }
  }

  // NOTE: we initialize the class with an estimate, if you need to write to two different estimates at once you should
  // instantiate two EstimateDataAccess objects
  // NOTE: if you want to pass in a callback to handle snackbar or other things like that to deleteItem() then wrap
  // your call to deleteItem() in a batchdeleteBegin()/batchdeleteEnd()
  deleteItem(typeId: string, entity: EstimatingEntity, changeMethod: ChangeMethod): void {
    const lastModifiedBy = this.userName;
    const lastModifiedById = this.userEmail;
    const lastModifiedOn = new Date();

    this.checkEntity(entity, ChangeType.Delete);

    if (this._pendingDeletes) {
      this._pendingDeletes.push(new PendingDelete(typeId, entity, changeMethod));
      return;
    }

    if (typeId === TypeId.EstimateItem) {
      // facilitate testing
      if (!this.estimateItemService) 
        return;

      if (entity instanceof EstimateItemParentFooter) {
        // we don't actually save these to the service
        return;
      }

      if (this.estimate)
        this.estimate.estimateItems.removeById(entity.id);            
      const trackableChanges: TrackableChange[] = [];
      if (entity !== null) {
        const trackableChangeDelete = this.trackableChangeDeleteRecord(entity, changeMethod, typeId);
        trackableChangeDelete.baseItemId = this.estimateId;
        trackableChanges.push(trackableChangeDelete);
      }

      this.applyEstimateItemChanges(trackableChanges, lastModifiedOn);
    } else if (typeId === TypeId.TotalsPageItem) {
      // facilitate testing
      if (!this.estimateTotalsService) 
        return;

      if (this.estimate)
        this.estimate.totalsPageItems.removeById(entity.id);            

      this.estimateTotalsService.deleteEstimateTotalsById(entity.id).subscribe(
        (result) => {
          if (result) {
            const trackableChangeDelete = this.trackableChangeDeleteRecord(entity, changeMethod, typeId);
            this.writeToHistory([trackableChangeDelete]);
            this.updateEstimateModifiedDate();
            this.estimateChangeNotifyDeleted([trackableChangeDelete]);
          }
        },
        (error) => {
          const trackableChangeDelete = this.trackableChangeDeleteRecord(entity, changeMethod, typeId);
          this.estimateChangeNotifyDeleteFailed([trackableChangeDelete], error);
          if (this.estimate) 
            this.estimate.totalsPageItems.add(entity as TotalsPageItem);
        }
      );
    } else if (typeId === TypeId.WbsItem) {
      const wbsItem = entity as WbsItem;

      // facilitate testing
      if (! this.wbsLoadSave) 
        return;

      const dto = new WbsEstimateIntersectDto();
      wbsItem.copyToWbsEstimateIntersectDto(dto);

      const trackableChangeDelete = this.trackableChangeDeleteRecord(entity, changeMethod, typeId);
      this.wbsLoadSave.deleteWbsEstimateIntersects([dto]).subscribe({
        next: (result) => {
          this.updateEstimateModifiedDate();
          this.estimateChangeNotifyDeleted([trackableChangeDelete]);

          // TODO: we don't write any history records on delete (yet).
          // Add is complicated for WBS items, and it would only make sense to write history for deleted Estimate Wbs Items
        },
        error: (error) => {
          this.estimateChangeNotifyDeleteFailed([trackableChangeDelete], error);
        }
      });
    }
  }

  batchDeleteBegin() {
    if (this._batchDeleteCount === 0) {
      this._pendingDeletes = [];
    }
    ++this._batchDeleteCount;
  }

  batchDeleteEnd(completed?: (count: number, typeId?: string) => void) {
    --this._batchDeleteCount;
    if (this._batchDeleteCount === 0) 
        this.doBatchDeleteEnd(completed);
  }

  private doBatchDeleteEnd(completed?: (count: number, typeId?: string) => void) {
    const lastModifiedOn = new Date();

    this.checkEntity(undefined, ChangeType.Delete);

    const pendingDeletes = this._pendingDeletes;
    this._pendingDeletes = undefined;

    if (!pendingDeletes || pendingDeletes.length === 0) {
      this.doneBatch(ChangeType.Delete, [], completed, '');
      return;
    }

    const pendingDeleteEstimateItems = pendingDeletes.filter(
      (pa) => pa.entity instanceof EstimateItem && !(pa.entity instanceof EstimateItemParentFooter)
    );
    const pendingDeleteTotalsPageItems = pendingDeletes.filter(
      (pa) => pa.entity instanceof TotalsPageItem || pa.entity instanceof TotalsPageRowItem
    );
    const pendingDeleteWbsItems = pendingDeletes.filter((pa) => pa.entity instanceof WbsItem);

    if (pendingDeleteEstimateItems.length) {
      const typeId = EstimateItem.typeId;
      if (!this.estimateItemService) 
        this.doneBatch(ChangeType.Delete, undefined, completed, typeId);
      else {
        const estimateItems = pendingDeleteEstimateItems.map((pd) => pd.entity);
        const ids = estimateItems.map((estimateItem) => estimateItem.id);
        const request: EstimateItemBatchDeleteRequest = { estimateId: this.estimateId, itemIds: ids };

        const trackableChanges: TrackableChange[] = [];
        estimateItems.forEach((estimateItem) => {
          const pd = pendingDeletes.firstOrDefault((pd) => pd.entity.id === estimateItem.id);
          const method = pd ? pd.deleteMethod : ChangeMethod.Unknown;
          const trackableChangeDelete = new TrackableChangeDeleteRecord(estimateItem, method);
          trackableChangeDelete.baseItemId = this.estimateId;
          trackableChanges.push(trackableChangeDelete);
        });

        this.applyEstimateItemChanges(trackableChanges,
          lastModifiedOn,
          () => this.doneBatch(ChangeType.Delete, estimateItems, completed, typeId),
          () => this.doneBatch(ChangeType.Delete, undefined, completed, typeId),
        );
      }
    }

    if (pendingDeleteTotalsPageItems.length) {
      const typeId = TotalsPageItem.typeId;
      if (!this.estimateTotalsService) {
        this.doneBatch(ChangeType.Delete, undefined, completed, typeId);
      } else {
        const totalsPageItems: TotalsPageItem[] = [];
        //const dtos: TotalsPageItemDto[] = [];
        pendingDeleteTotalsPageItems.forEach((pa) => {
          let totalsPageItem = pa.entity as TotalsPageItem;
          if (pa.entity instanceof TotalsPageRowItem)
              totalsPageItem = pa.entity.totalsPageItem;

          if (this.estimate)
            this.estimate.totalsPageItems.removeById(totalsPageItem.id);

          totalsPageItems.push(totalsPageItem);
        });

        // TODO: need a proper batch method for totals page items.  Pretty rare that a user would
        // generate more than one at a time, but they could - copy/paste multiple tpitem rows on the grid
        const millisecondDelay = 100;
        const intervalId = window.setInterval(() => {
          if (totalsPageItems.length === 0) {
            window.clearInterval(intervalId);
            this.updateEstimateModifiedDate();
            this.doneBatch(ChangeType.Delete, pendingDeleteTotalsPageItems.map((elem) => elem.entity), completed, typeId);
          } else {
            const totalsPageItem = totalsPageItems[0];
            totalsPageItems.remove(totalsPageItem);

            const dto = TotalsPageItem.toDto(totalsPageItem);
            const pa = pendingDeletes.firstOrDefault((pa) => pa.entity.id === dto.id);
            const trackableChangeDelete = this.trackableChangeDeleteRecord(dto, pa.deleteMethod, typeId);

            this.estimateTotalsService.deleteEstimateTotalsById(totalsPageItem.id).subscribe(
              (result) => {
                if (result) {
                  this.writeToHistory([trackableChangeDelete]);
                  this.estimateChangeNotifyDeleted([trackableChangeDelete]);
                }
              },
              (error) => {
                this.doneBatch(ChangeType.Delete, undefined, completed, typeId);
                this.estimateChangeNotifyDeleteFailed([trackableChangeDelete], error);
              }
            );
          }
        }, millisecondDelay);
      }
    }

    if (pendingDeleteWbsItems.length) {
      const typeId = TypeId.WbsItem;
      //const entities = pendingDeletes.map(pc => pc.entity);
      const dtos: WbsEstimateIntersectDto[] = [];
      const trackableChanges: TrackableChangeDeleteRecord[] = [];
      pendingDeleteWbsItems.forEach((pa) => {
        const wbsItem = pa.entity as WbsItem;
        const dto = new WbsEstimateIntersectDto();
        dto.estimateId = this.estimateId;
        dto.wbsId = wbsItem.id;
        dtos.push(dto);
        const trackableChangeDelete = this.trackableChangeDeleteRecord(wbsItem, pa.deleteMethod, typeId);
        trackableChanges.push(trackableChangeDelete);

      });

      this.wbsLoadSave.deleteWbsEstimateIntersects(dtos).subscribe(
        result => {
          if (result) {
            this.writeToHistory(trackableChanges);
            this.doneBatch(ChangeType.Delete, dtos, completed, typeId);
            this.estimateChangeNotifyDeleted(trackableChanges);
          }
        },
        (error) => {
          this.doneBatch(ChangeType.Delete, undefined, completed, typeId);
          this.estimateChangeNotifyDeleteFailed(trackableChanges, error);
        }
      );
    }
  }

  estimateChangeHistoryWriteFailed(trackableChanges: TrackableChange[], error: HttpErrorResponse) {
    if (this.ecNotifier)
      this.ecNotifier.historyWriteFailed$.next({estimateId: this.estimate.id, trackableChanges: trackableChanges, error: error});      
  }

  estimateWriteFailed(trackableChanges: TrackableChange[], error: HttpErrorResponse) {
    if (this.ecNotifier)
      this.ecNotifier.estimateWriteFailed$.next({estimateId: this.estimate.id, trackableChanges: trackableChanges, error: error});      
  }

  estimateChangeNotifyAdded(trackableChanges: TrackableChangeAddRecord[]) {
    if (this.ecNotifier)
      this.ecNotifier.itemsAdded$.next({estimateId: this.estimate.id, trackableChanges});      
  }

  estimateChangeNotifyAddFailed(trackableChanges: TrackableChangeAddRecord[], error: HttpErrorResponse) {
    if (this.ecNotifier)
      this.ecNotifier.itemsAddFailed$.next({estimateId: this.estimate.id, trackableChanges: trackableChanges, error: error});      
  }

  estimateChangeNotifyUpdated(trackableChanges: TrackableChangeUpdate[]) {
    if (this.ecNotifier)
      this.ecNotifier.itemsUpdated$.next({estimateId: this.estimate.id, trackableChanges});      
  }

  estimateChangeNotifyUpdateFailed(trackableChanges: TrackableChangeUpdate[], error: HttpErrorResponse) {
    if (this.ecNotifier)
      this.ecNotifier.itemsUpdateFailed$.next({estimateId: this.estimate.id, trackableChanges: trackableChanges, error: error});      
  }

  estimateChangeNotifyDeleted(trackableChanges: TrackableChangeDeleteRecord[]) {
    if (this.ecNotifier)
      this.ecNotifier.itemsDeleted$.next({estimateId: this.estimate.id, trackableChanges});      
  }

  estimateChangeNotifyDeleteFailed(trackableChanges: TrackableChangeDeleteRecord[], error: HttpErrorResponse) {
    if (this.ecNotifier)
      this.ecNotifier.itemsDeleteFailed$.next({estimateId: this.estimate.id, trackableChanges: trackableChanges, error: error});      
  }

  private doneBatch(
    changeType: ChangeType,
    entities: { id: string }[],
    completed: (count: number, typeid?: string) => void,
    typeId: string
  ) {
    if (changeType == ChangeType.Add) 
      this.isBusyAdding = false;

    const count = entities ? entities.length : -1;
    if (completed)
      completed(count, typeId);
  }

  // DEV: Sync up w/ ECH.parseStringifiedFields
  static stringifyFields(trackableChangeUpdate: TrackableChangeUpdate, estimateId: string) {
    trackableChangeUpdate.baseItemId = trackableChangeUpdate.baseItemId ? trackableChangeUpdate.baseItemId : estimateId;

    EstimateChangeHelper.stringifyFields(trackableChangeUpdate);
  }

  // addedRecord: MEPAuditViewEstimateItemDto.payload | TotalsPageItemDto
  private trackableChangeAddRecord(
    addedRecord: any,
    changeMethod: ChangeMethod,
    typeId: string
  ): TrackableChangeAddRecord {
    const trackableChangeAdd = new TrackableChangeAddRecord(addedRecord, changeMethod);
    trackableChangeAdd.baseItemId = this.estimateId;
    trackableChangeAdd.typeIdOfRecord = typeId;
    return trackableChangeAdd;
  }

  private trackableChangeDeleteRecord(
    deletedRecord: any,
    changeMethod: ChangeMethod,
    typeId: string
  ): TrackableChangeDeleteRecord {
    const trackableChangeDelete = new TrackableChangeDeleteRecord(deletedRecord, changeMethod);
    trackableChangeDelete.baseItemId = this.estimateId;
    trackableChangeDelete.typeIdOfRecord = typeId;
    return trackableChangeDelete;
  }
}


@Injectable({ providedIn: "root" })
export class EstimateChangeNotifier {
  public readonly itemsAdded$ = new Subject<{estimateId: string, trackableChanges:TrackableChangeAddRecord[]}>();
  public readonly itemsAddFailed$ = new Subject<{estimateId: string, trackableChanges: TrackableChangeAddRecord[], error: HttpErrorResponse}>();
  public readonly itemsUpdated$ = new Subject<{estimateId: string, trackableChanges:TrackableChangeUpdate[]}>();
  public readonly itemsUpdateFailed$ = new Subject<{estimateId: string, trackableChanges: TrackableChangeUpdate[], error: HttpErrorResponse}>();
  public readonly itemsDeleted$ = new Subject<{estimateId: string, trackableChanges: TrackableChangeDeleteRecord[]}>();
  public readonly itemsDeleteFailed$ = new Subject<{estimateId: string, trackableChanges: TrackableChangeDeleteRecord[], error: HttpErrorResponse}>();

  public readonly historyWriteFailed$ = new Subject<{estimateId: string, trackableChanges: TrackableChange[], error: HttpErrorResponse}>();
  public readonly estimateWriteFailed$ = new Subject<{estimateId: string, trackableChanges: TrackableChange[], error: HttpErrorResponse}>();
}