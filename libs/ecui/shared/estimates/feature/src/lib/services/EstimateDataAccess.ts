import { EstimatingEntity } from '../data/TwineRec';
import {
  MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto,
  EstimateItemBatchDeleteRequest,
  EstimateItemService
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { TakeoffServiceEstimateItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TypeId } from '../data/TypeId';
import { EstimateItem, EstimateItemParentFooter } from '../data/EstimateItem';
import { WbsItem } from '../data/WbsItem';
import { MEPEstimateDto, EstimateService, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate } from '../data/Estimate';
import {
  ChangeMethod,
  ChangeType,
  RepositoryById,
  TrackableChange,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  TrackableChangeUpdate,
} from '@hcworkspace/ecui/utils-common';
import { TotalsPageItem } from '../data/totalspageitem';
import { EstimateItemNotifier, WbsItemNotifier, WbsTypeNotifier } from '@hcworkspace/ecui/ui-common';
import { TotalsPageRowItem } from '../data/totalspagerowitem';
import { EstimateChangeHelper } from '../components/estimate/helpers/EstimateChangeHelper';
import * as cloneDeep from 'lodash/cloneDeep';
import { WbsService } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { WbsEstimateIntersectDto } from "libs/ecui/shared/work-breakdown-structures/data-access/src/lib/models/dto/wbs-estimate-intersect";
import { TotalsPageItemDto } from "../data/totalspageitemdto";
import { WbsType } from "../data/WbsType";

class PendingAdd {
  constructor(public typeId: string, public entity: EstimatingEntity, public addMethod: ChangeMethod) {}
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
  constructor(public typeId: string, public entity: EstimatingEntity, public deleteMethod: ChangeMethod) {}
}

export class EstimateDataAccess {
  private _pendingUpdates: PendingUpdate[];
  private _pendingAdds: PendingAdd[];
  private _pendingDeletes: PendingDelete[];
  private _batchUpdateCount = 0; // so we catch nested batch calls
  private _batchDeleteCount = 0; // so we catch nested batch calls
  private _batchAddCount = 0; // so we catch nested batch calls
  public isBusyAdding: boolean;
  public estimateId: string;
  public noUpdatesOnAdd = false;
  
  // Used by WbsChooser to backup field names like wbsItemsByCode.UniFormat_3#UniFormat.code before .code is dropped
  // and Item Explorer for WBS changes
  // TODO: Rename to wbsCodeOrName
  //wbsChangeCodeName: string;

  constructor(
    public mepEstimate: MEPEstimateDto, // not happy about having to pass this in, estimateService needs a patch method
    public estimate: Estimate,
    public estimateService: EstimateService,
    public estimateItemService: EstimateItemService,
    public estimateTotalsService: EstimateTotalsService,
    public wbsService?: WbsService,
    private eiNotifier?: EstimateItemNotifier,
    private wbsItemNotifier?: WbsItemNotifier,
  ) {
    this.estimateId = "";
    if (this.mepEstimate)
      this.estimateId = mepEstimate.estimateid;
    else if (this.estimate)
      this.estimateId = estimate.id;
    
    this._pendingUpdates = undefined;
    this._pendingAdds = undefined;
    this._pendingDeletes = undefined;
  }

  checkEntity(entity: EstimatingEntity, changeType: ChangeType) {
    const breakpoint = 0;
  }

  writeToHistory(trackableChanges: TrackableChange[]) {
    if (this.estimateItemService && trackableChanges.length) {
      const tcPayloads = trackableChanges.map(tc => JSON.stringify(tc));
      
      this.estimateItemService.addEstimateItems(tcPayloads).subscribe(dto => {
          //console.log("updated history", dto);
      },
      error => {
          console.log("error updating history", error);
      });
    }
  }

  updateEstimateModifiedDate() {
    if (this.estimateService && this.mepEstimate && this.estimate) {
      this.mepEstimate.modifiedDate = new Date(Date.now());
      this.estimateService.update(this.mepEstimate).subscribe(
        result => {
          //console.log(`Updated estimate ${result.name}: modifiedDate=${result.modifiedDate}, ${result.estimatorName}`);
          // this.estimate may be Array in some UT (seen in AfterAll)
          if (this.estimate && this.estimate instanceof Estimate) {
            this.estimate.copyModified(result);
          }
        },
        error => {
          console.log("Error updating estimate", error);
        }
      );
    }
  }

  updateEstimate() {
    if (this.estimateService && this.mepEstimate && this.estimate) {
      this.estimate.toDto(this.mepEstimate);
      this.mepEstimate.modifiedDate = new Date(Date.now());
      this.estimateService.update(this.mepEstimate).subscribe(
        result => {
          this.estimate.copyModified(result);
        },
        error => {
          console.log("Error updating estimate", error);
        }
      );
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
        estimateItem.lastModifiedOn = new Date();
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
      estimateItem.lastModifiedOn = new Date();
      TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);

      this.estimateItemService.add(dto).subscribe(
        () => {
          if (trackableChangeUpdate&& (Object.keys(trackableChangeUpdate.fromValues).length !== 0
          || Object.keys(trackableChangeUpdate.toValues).length !== 0)) {
            this.writeToHistory([trackableChangeUpdate]);
          }
          this.updateEstimateModifiedDate();

          this.notifyEntityUpdated(typeId, ChangeType.Update);
        },
        error => console.log("UpdateItem error", error)
      );
    } else if (typeId === TotalsPageItem.typeId || typeId === TotalsPageRowItem.typeId) {
      // facilitate testing
      if (!this.estimateTotalsService) 
        return;

      let totalsPageItem = entity as TotalsPageItem;
      if (entity instanceof TotalsPageRowItem) {
        totalsPageItem = entity.totalsPageItem ?? this.estimate.totalsPageItems.getById(entity.id);
        let totalsPageItemFieldName = changedFieldName;
        if (totalsPageItemFieldName === "percent") {
          totalsPageItemFieldName = "value";
        }
        totalsPageItem[totalsPageItemFieldName] = entity[changedFieldName];
      }

      const dto = TotalsPageItem.toDto(totalsPageItem);
      this.estimateTotalsService.updateEstimateTotalsById(dto).subscribe(
        () => {
          if (trackableChangeUpdate) {
            this.writeToHistory([trackableChangeUpdate]);
          }
          this.updateEstimateModifiedDate();
          this.notifyEntityUpdated(typeId, ChangeType.Update);
        },
        error => console.log("UpdateTotalsPageItem error", error)
      );
    } else if (typeId === WbsItem.typeId) {
      const wbsItem = entity as WbsItem;
      // facilitate testing
      if (!this.wbsService) 
        return;

      const dto = new WbsEstimateIntersectDto();
      wbsItem.copyToWbsEstimateIntersectDto(dto);

      // add also does update for now
      this.wbsService.addWbsEstimateIntersects([dto]).subscribe(result => {
        // Perhaps comment this out until we want to handle WBS item history?
        if (trackableChangeUpdate) {
          this.writeToHistory([trackableChangeUpdate]);
        }
        this.updateEstimateModifiedDate();
        this.notifyWbsItemEntityChanged(wbsItem.wbsTypeId, ChangeType.Update);
      },
      error => console.log("UpdateWbsEstmateIntersect error", error))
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
    this.checkEntity(undefined, ChangeType.Update);

    const pendingUpdates = this._pendingUpdates;
    this._pendingUpdates = undefined;

    if (!pendingUpdates || pendingUpdates.length === 0) {
      this.doneBatch(ChangeType.Delete, 0, completed, "");
      return;
    }

    if (pendingUpdates && pendingUpdates.length) {
      const pendingUpdateEstimateItems = pendingUpdates.filter(pa => pa.entity instanceof EstimateItem)
      const pendingUpdateTotalsPageItems = pendingUpdates.filter(pa => pa.entity instanceof TotalsPageItem || pa.entity instanceof TotalsPageRowItem);
      const pendingUpdateWbsItems = pendingUpdates.filter(pa => pa.entity instanceof WbsItem);

      if (pendingUpdateEstimateItems.length) {
        const typeId = EstimateItem.typeId;
        if ( ! this.estimateItemService) {
          this.doneBatch(ChangeType.Update, -1, completed, typeId);
        } else {
          const dtos: TakeoffServiceEstimateItemDto[] = [];
          const tcus: TrackableChange[] = [];
          const userName = localStorage.getItem('userName');
          const userEmail = localStorage.getItem('userEmail');
  
          pendingUpdateEstimateItems.forEach(pa => {
            const estimateItem = pa.entity as EstimateItem;
            const tcu = pa.trackableChangeUpdate;
            const dto = new TakeoffServiceEstimateItemDto();

            estimateItem.createdBy = EstimateItem.composeCreatedBy(userName, userEmail);  
              
            tcus.push(tcu);
            TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
            dtos.push(dto);
          });

          // update uses batchadd at the moment
          this.estimateItemService.batchaddOldTakeoffService(dtos).subscribe(result => {
            this.updateEstimateModifiedDate();
            this.writeToHistory(tcus);
            this.doneBatch(ChangeType.Update, dtos.length, completed, typeId);
          },
          error => {
            this.doneBatch(ChangeType.Update, -1, completed, typeId);
            console.log("UpdateItem error", error);
          });
        }
      }

      if (pendingUpdateTotalsPageItems.length) {
        const typeId = TotalsPageItem.typeId;
        if ( ! this.estimateTotalsService) {
          this.doneBatch(ChangeType.Update, -1, completed, typeId);
        } else {
          const dtos: TotalsPageItemDto[] = [];

          pendingUpdateTotalsPageItems.forEach(pa => {
            let totalsPageItem = pa.entity as TotalsPageItem;
            const tcu = pa.trackableChangeUpdate;

            if (pa.entity instanceof TotalsPageRowItem) {
              totalsPageItem = pa.entity.totalsPageItem ?? this.estimate.totalsPageItems.getById(pa.entity.id);

              let totalsPageItemFieldName = tcu.baseChangeFieldName;
              if (totalsPageItemFieldName === "percent") {
                totalsPageItemFieldName = "value";
              }
              totalsPageItem[totalsPageItemFieldName] = pa.entity[tcu.baseChangeFieldName];
            }
      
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
              this.updateEstimateModifiedDate();
              this.doneBatch(ChangeType.Update, pendingUpdateTotalsPageItems.length, completed, typeId);
            } else {
              const dto = dtos[0];
              const tcu = pendingUpdateTotalsPageItems.firstOrDefault(pa => pa.entity.id === dto.id).trackableChangeUpdate;

              dtos.remove(dto);
          
              // update uses batchadd at the moment
              this.estimateTotalsService.updateEstimateTotalsById(dto).subscribe(result => {
                this.updateEstimateModifiedDate();
                this.writeToHistory([tcu]);
                this.doneBatch(ChangeType.Update, dtos.length, completed, typeId);
              },
              error => {
                this.doneBatch(ChangeType.Update, -1, completed, typeId);
                console.log("UpdateItem error", error);
              });
            }
          }, millisecondDelay);
        }
      }

      if (pendingUpdateWbsItems.length) {
        const typeId = WbsItem.typeId;
        if ( ! this.wbsService) {
          this.doneBatch(ChangeType.Update, -1, completed, typeId);
        } else {
          const dtos: WbsEstimateIntersectDto[] = [];
          const tcus: TrackableChange[] = [];
          const wbsTypesRepository = new RepositoryById<WbsType>();

          pendingUpdateWbsItems.forEach(pa => {
            const wbsItem = pa.entity as WbsItem;
            const tcu = pa.trackableChangeUpdate;
            const dto = new WbsEstimateIntersectDto();
            
            tcus.push(tcu);
            wbsItem.copyToWbsEstimateIntersectDto(dto);
            dtos.push(dto);
            wbsTypesRepository.add(wbsItem.wbsType);
          });
          // update uses batchadd at the moment
          this.wbsService.updateWbsEstimateIntersects(dtos).subscribe(result => {
            this.updateEstimateModifiedDate();
            this.writeToHistory(tcus);
            wbsTypesRepository.forEach(wt => this.notifyWbsItemEntityChanged(wt.id, ChangeType.Update));
            this.doneBatch(ChangeType.Update, dtos.length, completed, typeId);
          },
          error => {
            this.doneBatch(ChangeType.Update, -1, completed, typeId);
            console.log("UpdateItem error", error);
          });
        }
      }
    }
  }

  // NOTE: we initialize the class with an estimate, if you need to write to two different estimates at once you should
  // instantiate two EstimateDataAccess objects
  // NOTE: if you want to pass in a callback to handle snackbar or other things like that to addItem() then wrap
  // your call to addItem() in a batchAddBegin()/batchAddEnd()

  addItem(typeId: string, entity: EstimatingEntity, addMethod: ChangeMethod): void {
    this.checkEntity(entity, ChangeType.Add);

    if (this._pendingAdds) {
      if (typeId === TypeId.EstimateItem) {
        const estimateItem = entity as EstimateItem;
        if (!estimateItem.createdOn) {
          estimateItem.createdOn = new Date();
          estimateItem.lastModifiedOn = estimateItem.createdOn;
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
      
      if ( ! this.noUpdatesOnAdd) {

        if (!estimateItem.createdOn) {
          estimateItem.createdOn = new Date();
          estimateItem.lastModifiedOn = estimateItem.createdOn;
        }

        estimateItem.createdBy = EstimateItem.composeCreatedBy();
      }

      // send to service
      const dto = new TakeoffServiceEstimateItemDto();
      TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
      // EstimateItemService accepts add as update
      if (this.estimate)
        this.estimate.estimateItems.add(estimateItem);

      this.estimateItemService.add(dto).subscribe(
        result => {
          if (result) {
            const tcus: TrackableChange[] = [];
            if (dto.payload !== null || dto.payload !== '') {
              const trackableChangeAdd = this.trackableChangeAddRecord(dto.payload, addMethod, typeId);
              tcus.push(trackableChangeAdd);
            }
            this.writeToHistory(tcus);
            this.updateEstimateModifiedDate();
          }
        },
        error => {
          console.log("AddItem error", error);
        if (this.estimate)
            this.estimate.estimateItems.removeById(estimateItem.id);
        }
      );
    } else if (typeId === TotalsPageItem.typeId) {
      if (!this.estimateTotalsService)
        return;

      const totalsPageItem = entity as TotalsPageItem;
      // send to service
      const dto = TotalsPageItem.toDto(totalsPageItem);
      // EstimateItemService accepts add as update
      if (this.estimate)
        this.estimate.totalsPageItems.add(totalsPageItem);

      this.estimateTotalsService.createEstimateTotals(dto).subscribe(
        result => {
          if (result) {

            const trackableChanges: TrackableChange[] = [];

            const trackableChangeAdd = this.trackableChangeAddRecord(dto, addMethod, typeId);
            trackableChanges.push(trackableChangeAdd);
            this.writeToHistory(trackableChanges);
            this.updateEstimateModifiedDate();
          }
        },
        error => {
          if (this.estimate)
            this.estimate.totalsPageItems.removeById(totalsPageItem.id);
          console.log("AddItem TotalsPageItem error", error);
        });
    } else if (typeId === WbsItem.typeId) {
      const wbsItem = entity as WbsItem;
      if (this.wbsService) {
        const dto = new WbsEstimateIntersectDto();
        wbsItem.copyToWbsEstimateIntersectDto(dto);
      
        this.wbsService.addWbsEstimateIntersects([dto]).subscribe(result => {
          if (result) {
            const trackableChanges: TrackableChange[] = [];
            const trackableChangeAdd = this.trackableChangeAddRecord(dto, addMethod, typeId);
            trackableChanges.push(trackableChangeAdd);
            this.writeToHistory(trackableChanges);
            this.notifyWbsItemEntityChanged(wbsItem.wbsTypeId, ChangeType.Add);
          }
        },
        error => console.log("AddWbsEstmateIntersect error", error))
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
        this.doDatchAddEnd(completed);
  }

  private doDatchAddEnd(completed?: (count: number, typeId?: string) => void) {
    this.checkEntity(undefined, ChangeType.Add);

    const pendingAdds = this._pendingAdds;
    this._pendingAdds = undefined;

    if (pendingAdds && pendingAdds.length) {
      const pendingAddEstimateItems = pendingAdds.filter(pa => pa.entity instanceof EstimateItem && ! (pa.entity instanceof EstimateItemParentFooter));
      const pendingAddTotalsPageItems = pendingAdds.filter(pa => pa.entity instanceof TotalsPageItem || pa.entity instanceof TotalsPageRowItem);
      const pendingAddWbsItems = pendingAdds.filter(pa => pa.entity instanceof WbsItem);

      this.isBusyAdding = true;

      if (pendingAddEstimateItems.length) {
        const typeId = EstimateItem.typeId;
        if ( ! this.estimateItemService) {
          this.doneBatch(ChangeType.Add, -1, completed, typeId);
        } else {
          if ( ! this.noUpdatesOnAdd) {
            pendingAddEstimateItems.forEach(pa => {
              const estimateItem = pa.entity;
              if (!estimateItem.order && this.estimate) 
                  estimateItem.order = this.estimate.getNextEstimateItemOrder();
            });
          }
          
          const createdBy = EstimateItem.composeCreatedBy();            
          const createdOn = new Date();

          const dtos: TakeoffServiceEstimateItemDto[] = [];
          pendingAddEstimateItems.forEach(pa => {
            const estimateItem = pa.entity as EstimateItem;
            const dto = new TakeoffServiceEstimateItemDto();

            if (! this.noUpdatesOnAdd) {
              estimateItem.createdBy = createdBy;
              
              if ( ! estimateItem.createdOn) {
                  estimateItem.createdOn = createdOn;
                  estimateItem.lastModifiedOn = estimateItem.createdOn;
              }
            }

            if (this.estimate)
                this.estimate.estimateItems.add(estimateItem);

            TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
            dtos.push(dto);
          });

          this.estimateItemService.batchaddOldTakeoffService(dtos).subscribe(result => {
              if (result) {
                this.updateEstimateModifiedDate();

                const trackableChanges: TrackableChange[] = [];
                dtos.forEach((element) => {
                  if (element.payload !== null || element.payload !== '') {
                    const pa = pendingAddEstimateItems.firstOrDefault(pa => pa.entity instanceof EstimateItem && pa.entity.id === element.itemId);
                    const method = pa ? pa.addMethod : ChangeMethod.Unknown;

                    const trackableChangeAdd = this.trackableChangeAddRecord(element.payload, method, typeId);
                    trackableChanges.push(trackableChangeAdd);
                  }
                });
                this.writeToHistory(trackableChanges);
                this.doneBatch(ChangeType.Add, dtos.length, completed, typeId);
              }
            },
              error => {
                if (this.estimate)
                    dtos.forEach(dto => this.estimate.estimateItems.removeById(dto.itemId));
                this.doneBatch(ChangeType.Add, -1, completed, typeId);
                console.log("AddItem error", error);
            }
          );
        }
      }

      if (pendingAddTotalsPageItems.length) {
        const typeId = TotalsPageItem.typeId;
        if ( ! this.estimateTotalsService) {
          this.doneBatch(ChangeType.Add, -1, completed, typeId);
        } else {
          const dtos: TotalsPageItemDto[] = [];
          pendingAddTotalsPageItems.forEach(pa => {
            let totalsPageItem = pa.entity as TotalsPageItem;
            if (totalsPageItem instanceof TotalsPageRowItem)
              totalsPageItem = (pa.entity as TotalsPageRowItem).totalsPageItem;

            if (this.estimate)
              this.estimate.totalsPageItems.add(totalsPageItem);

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
              this.doneBatch(ChangeType.Add, pendingAddTotalsPageItems.length, completed, typeId);
            } else {
              const dto = dtos[0];
              dtos.remove(dto);

              this.estimateTotalsService.createEstimateTotals(dto).subscribe(
                result => {
                  if (result) {
                    const pa = pendingAdds.firstOrDefault(pa => pa.entity.id === dto.id);
                    const method = pa ? pa.addMethod : ChangeMethod.Unknown;

                    const trackableChanges: TrackableChange[] = [];
                    const trackableChangeAdd = this.trackableChangeAddRecord(dto, method, typeId);
                    trackableChanges.push(trackableChangeAdd);
                    this.writeToHistory(trackableChanges);
                  }
                },
                error => {
                  if (this.estimate)
                    dtos.forEach(dto => this.estimate.totalsPageItems.removeById(dto.id));

                  this.doneBatch(ChangeType.Add, -1, completed, typeId);
                  console.log("AddItem TotalsPageItem error", error);
                });
              }
            }, millisecondDelay);
        }
      }

      if (pendingAddWbsItems.length) {
        const typeId = TotalsPageItem.typeId;

        if ( ! this.wbsService) {
          this.doneBatch(ChangeType.Add, -1, completed, typeId);
        } else {
          const dtos: WbsEstimateIntersectDto[] = [];
          const wbsTypesRepository = new RepositoryById<WbsType>();

          pendingAddWbsItems.forEach(pa => {
            const wbsItem = pa.entity as WbsItem;
            const dto = new WbsEstimateIntersectDto();
            wbsItem.copyToWbsEstimateIntersectDto(dto);
            dtos.push(dto);
            wbsTypesRepository.add(wbsItem.wbsType);
          });

          this.wbsService.addWbsEstimateIntersects(dtos).subscribe(result => {
            this.updateEstimateModifiedDate();
            // TODO: we don't write any history records on add (yet).  
            // Add is complicated for WBS items, and it would only make sense to write history for added Estimate Wbs Items
            wbsTypesRepository.forEach(wt => this.notifyWbsItemEntityChanged(wt.id, ChangeType.Add));
            this.doneBatch(ChangeType.Add, pendingAddWbsItems.length, completed, typeId);
          },
          error => {
            this.doneBatch(ChangeType.Add, -1, completed, typeId);
            console.log("UpdateWbsEstmateIntersect error", error)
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

      this.estimateItemService.delete({ estimateId: this.estimateId, itemId: entity.id }).subscribe(
        result => {
          if (result) {

            const trackableChanges: TrackableChange[] = [];
            if (entity !== null) {
              const trackableChangeDelete = this.trackableChangeDeleteRecord(entity, changeMethod, typeId);
              trackableChangeDelete.baseItemId = this.estimateId;
              trackableChanges.push(trackableChangeDelete);
            }
            this.writeToHistory(trackableChanges);
            this.updateEstimateModifiedDate();
            this.notifyEntityUpdated(typeId, ChangeType.Delete);
          }
        },
        error => {
          console.log("DeleteItem error", error);
          if (this.estimate)
            this.estimate.estimateItems.add(entity as EstimateItem);            
        }
      );
    } else if (typeId === TypeId.TotalsPageItem) {
      // facilitate testing
      if (!this.estimateTotalsService) 
        return;
                
      if (this.estimate)
        this.estimate.totalsPageItems.removeById(entity.id);            

      this.estimateTotalsService.deleteEstimateTotalsById(entity.id).subscribe(
        result => {
          if (result) {
            const trackableChangeDelete = this.trackableChangeDeleteRecord(entity, changeMethod, typeId);
            this.writeToHistory([trackableChangeDelete]);
            this.updateEstimateModifiedDate();
            this.notifyEntityUpdated(typeId, ChangeType.Delete);
          }
        },
        error => {
          console.log("DeleteTotalsPageItem error", error);
          if (this.estimate)
            this.estimate.totalsPageItems.add(entity as TotalsPageItem);            
        }
      );
    } else if (typeId === TypeId.WbsItem) {
      const wbsItem = entity as WbsItem;

      // facilitate testing
      if (! this.wbsService) 
        return;

      const dto = new WbsEstimateIntersectDto();
      wbsItem.copyToWbsEstimateIntersectDto(dto);
              
      this.wbsService.deleteWbsEstimateIntersects([dto]).subscribe(
        result => {
          this.updateEstimateModifiedDate();
          this.notifyWbsItemEntityChanged(wbsItem.wbsTypeId, ChangeType.Delete);
          // TODO: we don't write any history records on delete (yet).  
          // Add is complicated for WBS items, and it would only make sense to write history for deleted Estimate Wbs Items
        },
        error => {
          console.log("DeleteWbsEstimateIntersect error", error);
        }
      );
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
    this.checkEntity(undefined, ChangeType.Delete);

    const pendingDeletes = this._pendingDeletes;
    this._pendingDeletes = undefined;

    if (!pendingDeletes || pendingDeletes.length === 0) {
      this.doneBatch(ChangeType.Delete, 0, completed, "");
      return;
    }

    const pendingDeleteEstimateItems = pendingDeletes.filter(pa => pa.entity instanceof EstimateItem && ! (pa.entity instanceof EstimateItemParentFooter));
    const pendingDeleteTotalsPageItems = pendingDeletes.filter(pa => pa.entity instanceof TotalsPageItem || pa.entity instanceof TotalsPageRowItem);
    const pendingDeleteWbsItems = pendingDeletes.filter(pa => pa.entity instanceof WbsItem);

    if (pendingDeleteEstimateItems.length) {
      const typeId = EstimateItem.typeId;
      if ( ! this.estimateItemService)
        this.doneBatch(ChangeType.Delete, -1, completed, typeId);
      else {
        const estimateItems = pendingDeleteEstimateItems.map(pd => pd.entity);
        const ids = estimateItems.map(estimateItem => estimateItem.id);
        const request: EstimateItemBatchDeleteRequest = { estimateId: this.estimateId, itemIds: ids };
        
        this.estimateItemService.batchdelete(request).subscribe(
          result => {
            if (result) {
              const trackableChanges: TrackableChange[] = [];
              estimateItems.forEach(estimateItem => {
                const pd = pendingDeletes.firstOrDefault(pd => pd.entity.id === estimateItem.id);
                const method = pd ? pd.deleteMethod : ChangeMethod.Unknown;
                const trackableChangeDelete = new TrackableChangeDeleteRecord(estimateItem, method);
                trackableChangeDelete.baseItemId = this.estimateId;
                trackableChanges.push(trackableChangeDelete);
              });

              this.writeToHistory(trackableChanges);
              this.updateEstimateModifiedDate();
              this.doneBatch(ChangeType.Delete, ids.length, completed, typeId);
            }
          },
          error => {
            this.doneBatch(ChangeType.Delete, -1, completed, typeId);
            console.log("DeleteItem error", error);
          }
        );
      }
    }
    
    if (pendingDeleteTotalsPageItems.length ) {
      const typeId = TotalsPageItem.typeId; 
      if ( ! this.estimateTotalsService) {
        this.doneBatch(ChangeType.Delete, -1, completed, typeId);
      } else {
        const dtos: TotalsPageItemDto[] = [];
        pendingDeleteTotalsPageItems.forEach(pa => {
          let totalsPageItem = pa.entity as TotalsPageItem;
          if (pa.entity instanceof TotalsPageRowItem)
              totalsPageItem = pa.entity.totalsPageItem;

          const dto = TotalsPageItem.toDto(totalsPageItem);
          if (this.estimate)
            this.estimate.totalsPageItems.removeById(dto.id);
          dtos.push(dto);
        });

        // TODO: need a proper batch method for totals page items.  Pretty rare that a user would 
        // generate more than one at a time, but they could - copy/paste multiple tpitem rows on the grid
        const millisecondDelay = 100;
        const intervalId = window.setInterval(() => {
          if (dtos.length === 0) {
            window.clearInterval(intervalId);
            this.updateEstimateModifiedDate();
            this.doneBatch(ChangeType.Delete, pendingDeleteTotalsPageItems.length, completed, typeId);
          } else {
            const dto = dtos[0];
            dtos.remove(dto);

            this.estimateTotalsService.deleteEstimateTotalsById(dto.id).subscribe(
              result => {
                if (result) {
                  const pa = pendingDeletes.firstOrDefault(pa => pa.entity.id === dto.id);
                  const trackableChangeDelete = this.trackableChangeDeleteRecord(dto, pa.deleteMethod, typeId);
                  this.writeToHistory([trackableChangeDelete]);
                  this.notifyEntityUpdated(typeId, ChangeType.Delete);
                }
              },
              error => {
                this.doneBatch(ChangeType.Delete, -1, completed, typeId);
                console.log("DeleteTotalsPageItem error", error);
              });
            }
          }, millisecondDelay);
      }
    }

    if (pendingDeleteWbsItems.length) {
      const typeId = TypeId.WbsItem;
      //const entities = pendingDeletes.map(pc => pc.entity);
      const dtos: WbsEstimateIntersectDto[] = [];
      const trackableChanges: TrackableChange[] = [];
      const wbsTypesRepository = new RepositoryById<WbsType>();
      pendingDeleteWbsItems.forEach(pa => {
        const wbsItem = pa.entity as WbsItem;
        const dto = new WbsEstimateIntersectDto();
        dto.estimateId = this.estimateId;
        dto.wbsId = wbsItem.id;
        dtos.push(dto);
        const trackableChangeDelete = this.trackableChangeDeleteRecord(wbsItem, pa.deleteMethod, typeId);
        trackableChanges.push(trackableChangeDelete);

        wbsTypesRepository.add(wbsItem.wbsType);
      });

      this.wbsService.deleteWbsEstimateIntersects(dtos).subscribe(
        result => {
          if (result) {
            this.writeToHistory(trackableChanges);
            this.updateEstimateModifiedDate();
            wbsTypesRepository.forEach(wt => this.notifyWbsItemEntityChanged(wt.id, ChangeType.Delete));
            this.doneBatch(ChangeType.Delete, dtos.length, completed, typeId);
          }
        },
        error => {
          this.doneBatch(ChangeType.Delete, -1, completed, typeId);
          console.log("DeleteWbsIntersectItem error: " + JSON.stringify(error));
        });
    }
  }

  private notifyEntityUpdated(typeId: string, changeType: ChangeType) {
    if (this.eiNotifier && typeId === EstimateItem.typeId) {
      this.eiNotifier.itemsUpdated.emit(changeType);
    }
  }

  public notifyWbsItemEntityChanged(wbsTypeId: string, changeType: ChangeType) {
    if (this.wbsItemNotifier) {
      this.wbsItemNotifier.itemsUpdated.emit({wbsTypeId: wbsTypeId, changeType: changeType});
    }
  }

  private doneBatch(changeType: ChangeType, count: number, completed: (count: number, typeid?: string) => void, typeId: string) {    
    if (changeType == ChangeType.Add) 
      this.isBusyAdding = false;
      
    if (completed)
      completed(count, typeId);
    if (count > 0)
      this.notifyEntityUpdated(typeId, changeType);
  }

  // DEV: Sync up w/ ECH.parseStringifiedFields
  // tslint:disable-next-line: member-ordering
  static stringifyFields(trackableChangeUpdate: TrackableChangeUpdate, estimateId: string) {
    trackableChangeUpdate.baseItemId = trackableChangeUpdate.baseItemId
        ? trackableChangeUpdate.baseItemId
        : estimateId;

    EstimateChangeHelper.stringifyFields(trackableChangeUpdate);
  }

  // addedRecord: MEPAuditViewEstimateItemDto.payload | TotalsPageItemDto
  private trackableChangeAddRecord(addedRecord: any, changeMethod: ChangeMethod, typeId: string): TrackableChangeAddRecord {
    const trackableChangeAdd = new TrackableChangeAddRecord(addedRecord, changeMethod);
    trackableChangeAdd.baseItemId = this.estimateId;
    trackableChangeAdd.typeIdOfRecord = typeId;
    return trackableChangeAdd;
  }

  private trackableChangeDeleteRecord(deletedRecord: any, changeMethod: ChangeMethod, typeId: string): TrackableChangeDeleteRecord {
    const trackableChangeDelete = new TrackableChangeDeleteRecord(deletedRecord, changeMethod);
    trackableChangeDelete.baseItemId = this.estimateId;
    trackableChangeDelete.typeIdOfRecord = typeId;
    return trackableChangeDelete;
  }

}
