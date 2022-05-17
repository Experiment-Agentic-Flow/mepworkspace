import { EstimatingEntity } from '../data/TwineRec';
import {
  MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto,
  EstimateItemBatchDeleteRequest,
  EstimateItemService
} from '@hcworkspace/ecui/estimates/data-access';
import { TakeoffServiceEstimateItem } from '@hcworkspace/ecui/estimates/data-access';
import { TypeId } from '../data/TypeId';
import { EstimateItem, EstimateItemParentFooter } from '../data/EstimateItem';
import { MEPEstimateDto, EstimateService, EstimateTotalsService } from '@hcworkspace/ecui/estimates/data-access';
import { Estimate } from '../data/Estimate';
import {
  ChangeMethod,
  ChangeType,
  RepositoryById,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  TrackableChangeUpdate,
} from '@hcworkspace/ecui/utils-common';
import { TotalsPageItem } from '../data/totalspageitem';
import { EstimateItemNotifier } from '@hcworkspace/ecui/ui-common';
import { TotalsPageRowItem } from '../data/totalspagerowitem';
import { EstimateChangeHelper } from '../components/estimate/helpers/EstimateChangeHelper';
import * as cloneDeep from 'lodash/cloneDeep';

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

  // Used by WbsChooser to backup field names like wbsItemsByCode.UniFormat_3#UniFormat.code before .code is dropped
  // and Item Explorer for WBS changes
  // TODO: Rename to wbsCodeOrName
  //wbsChangeCodeName: string;

  constructor(
    public estimateService: EstimateService,
    public estimateItemService: EstimateItemService,
    public mepEstimate: MEPEstimateDto, // not happy about having to pass this in, estimateService needs a patch method
    public estimate: Estimate,
    public estimateTotalsService: EstimateTotalsService,
    private eiNotifier?: EstimateItemNotifier
  ) {
    this._pendingUpdates = undefined;
    this._pendingAdds = undefined;
    this._pendingDeletes = undefined;
  }

  writeToHistory(payloads: string[]) {
    this.estimateItemService.addEstimateItem(payloads).subscribe(dto => {
        console.log("updated history", dto);
    },
    error => {
        console.log("error updating history", error);
    });
  }

  updateEstimateModifiedDate() {
    if (this.estimateService && this.mepEstimate) {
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
    if (this.estimateService && this.mepEstimate) {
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
    
    if (trackableChangeUpdate) {
        trackableChangeUpdate = cloneDeep(trackableChangeUpdate);
        if (typeId === TypeId.EstimateItem) {
          EstimateChangeHelper.beforeUpdateItem(trackableChangeUpdate, entity as EstimateItem);
        }
        EstimateDataAccess.stringifyFields(trackableChangeUpdate, this.estimate ? this.estimate.id : "");
    }

    if (this._pendingUpdates) {
      if (typeId === TypeId.EstimateItem) {
        const estimateItem = entity as EstimateItem;
        estimateItem.lastModifiedOn = new Date();
      }
      const pendingUpdate = new PendingUpdate(typeId, entity, changedFieldName, trackableChangeUpdate, changeMethod);
      this._pendingUpdates.push(pendingUpdate);
      return;
    }
    
    if (typeId === TypeId.EstimateItem) {
      // facilitate testing
      if (!this.estimateItemService) 
        return;

      const dto = new TakeoffServiceEstimateItemDto();
      const estimateItem = entity as EstimateItem;
      estimateItem.lastModifiedOn = new Date();
      TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);

    //   if (this.wbsChangeCodeName) {
    //     // Store in TCU for UI to use later before clearing it
    //     trackableChangeUpdate.toValues[EstimateChangeHelper.keyWbsChangeCodeName] = this.wbsChangeCodeName;
    //     this.wbsChangeCodeName = undefined;
    //   }

      this.estimateItemService.add(dto).subscribe(
        () => {
          if (trackableChangeUpdate) {
            this.writeToHistory([JSON.stringify(trackableChangeUpdate)]);
          }
          this.updateEstimateModifiedDate();
          //Spinner.removeSpinner();
          this.notifyItemsUpdated(ChangeType.Update);
        },
        error => console.log("UpdateItem error", error)
      );
    } else if (typeId === TypeId.TotalsPageItem || typeId === TypeId.TotalsPageRowItem) {
      let totalsPageItem: TotalsPageItem;
      if (typeId === TypeId.TotalsPageItem) {
        totalsPageItem = entity as TotalsPageItem;
      } else {
        totalsPageItem = entity.estimate.totalsPageItems
          .getAll()
          .find((item) => item.id === entity.id) as TotalsPageItem;
        let totalsPageItemFieldName = changedFieldName;
        if (totalsPageItemFieldName == "percent") {
          totalsPageItemFieldName = "value";
        }
        totalsPageItem[totalsPageItemFieldName] = entity[changedFieldName];
      }
      // facilitate testing
      if (!this.estimateTotalsService || !this.estimateItemService) 
        return;

      const dto = TotalsPageItem.toDto(totalsPageItem);
      this.estimateTotalsService.updateEstimateTotalsById(dto).subscribe(
        () => {
          if (trackableChangeUpdate) {
            this.writeToHistory([JSON.stringify(trackableChangeUpdate)]);
          }
          this.updateEstimateModifiedDate();
          this.notifyItemsUpdated(ChangeType.Update);
        },
        error => console.log("UpdateTotalsPageItem error", error)
      );
    }
  }

  batchUpdateBegin() {
    if (this._batchUpdateCount === 0) {
      this._pendingUpdates = [];
    }
    ++this._batchUpdateCount;
  }

  batchUpdateEnd(completed?: (count: number) => void) {
    --this._batchUpdateCount;
    if (this._batchUpdateCount === 0) 
        this.doBatchUpdateEnd(completed);
  }

  private doBatchUpdateEnd(completed?: (count: number) => void) {
    const pendingUpdates = this._pendingUpdates;
    this._pendingUpdates = undefined;

    if (!this.estimateItemService || (pendingUpdates.length && pendingUpdates[0].entity instanceof TotalsPageRowItem)) {
      this.doneBatch(ChangeType.Update, -1, completed);
      return;
    }

    if (pendingUpdates && pendingUpdates.length) {
      // this.isBusy = true;

      const estimateItems = pendingUpdates.map(pa => pa.entity as EstimateItem);
      const estimateItemsToUpdate = new RepositoryById<EstimateItem>(undefined, undefined);

      // because we are actually using the estTakeoff service's add to do updates, we
      // should get a unique set of items to update.  A RepositoryById is a great way to solve this problem.
      // In the future, batchUpdateEnd() will be rewritten once the estTakeoff service truly implements field level changes.
      estimateItems.forEach(ei => {
        estimateItemsToUpdate.add(ei);
      });

      const dtos: TakeoffServiceEstimateItemDto[] = [];
      estimateItemsToUpdate.forEach(estimateItem => {
        const dto = new TakeoffServiceEstimateItemDto();
        TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
        dtos.push(dto);
      });

      const trackableChangeUpdatePayloads: string[] = pendingUpdates.map(pa => JSON.stringify(pa.trackableChangeUpdate));

      // update uses batchadd at the moment
      this.estimateItemService.batchadd(dtos).subscribe(
        result => {
          if (result) {
            this.writeToHistory(trackableChangeUpdatePayloads);
            this.updateEstimateModifiedDate();
            this.doneBatch(ChangeType.Update, dtos.length, completed);
          }
        },
        error => {
          this.doneBatch(ChangeType.Update, -1, completed);
          console.log("UpdateItem error", error);
        }
      );
    } else {
      this.doneBatch(ChangeType.Update, 0, completed);
    }
  }

  // NOTE: we initialize the class with an estimate, if you need to write to two different estimates at once you should
  // instantiate two EstimateDataAccess objects
  // NOTE: if you want to pass in a callback to handle snackbar or other things like that to addItem() then wrap
  // your call to addItem() in a batchAddBegin()/batchAddEnd()

  addItem(typeId: string, entity: EstimatingEntity, addMethod: ChangeMethod): void {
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
      
      if (!estimateItem.createdOn) {
        estimateItem.createdOn = new Date();
        estimateItem.lastModifiedOn = estimateItem.createdOn;
      }

      //if (!estimateItem.createdBy) {
      const userName = localStorage.getItem('userName');
      const userEmail = localStorage.getItem('userEmail');
      if (userName && userEmail) 
          estimateItem.createdBy = userName + " <" + userEmail + ">";
      else if (userName) 
          estimateItem.createdBy = userName;
      else if (userEmail) 
          estimateItem.createdBy = userEmail;
      //}

      // send to service
      const dto = new TakeoffServiceEstimateItemDto();
      TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
      // EstimateItemService accepts add as update
      this.estimateItemService.add(dto).subscribe(
        result => {
          if (result) {
            const itemPayloads: string[] = [];
            if (dto.payload !== null || dto.payload !== '') {
              const trackableChangeAdd = this.trackableChangeAddRecord(dto.payload, addMethod, typeId);
              itemPayloads.push(JSON.stringify(trackableChangeAdd));
            }
            this.writeToHistory(itemPayloads);
            this.updateEstimateModifiedDate();
          }
        },
        error => {
          console.log("AddItem error", error);
        }
      );
    } else if (typeId === TypeId.TotalsPageItem) {
      const totalsPageItem = entity as TotalsPageItem;
      // facilitate testing when no service
      if (!this.estimateTotalsService || !this.estimateItemService) 
        return;
      // send to service
      const dto = TotalsPageItem.toDto(totalsPageItem);
      // EstimateItemService accepts add as update
      this.estimateTotalsService.createEstimateTotals(dto).subscribe(
        result => {
          if (result) {
            const itemPayloads: string[] = [];
            // TODO: Double check if TotalsPageItemDto is the right type
            const trackableChangeAdd = this.trackableChangeAddRecord(dto, addMethod, typeId);
            itemPayloads.push(JSON.stringify(trackableChangeAdd));
            this.writeToHistory(itemPayloads);
            this.updateEstimateModifiedDate();
          }
        },
        error => {
          console.log("AddItem TotalsPageItem error", error);
        }
      );
    }
  }

  batchAddBegin() {
    if (this._batchAddCount === 0) {
      this._pendingAdds = [];
    }
    ++this._batchAddCount;
  }

  batchAddEnd(completed?: (count: number) => void) {
    --this._batchAddCount;
    if (this._batchAddCount === 0) 
        this.doDatchAddEnd(completed);
  }

  private doDatchAddEnd(completed?: (count: number) => void) {
    const pendingAdds = this._pendingAdds;
    this._pendingAdds = undefined;

    if (!this.estimateItemService) {
      this.doneBatch(ChangeType.Add, -1, completed);
      return;
    }

    if (pendingAdds && pendingAdds.length) {
      this.isBusyAdding = true;
      pendingAdds.forEach(pc => {
        const estimateItem = pc.entity as EstimateItem;
        if (!estimateItem.order) 
            estimateItem.order = this.estimate.getNextEstimateItemOrder();
      });

      const userName = localStorage.getItem('userName');
      const userEmail = localStorage.getItem('userEmail');
      const createdOn = new Date();

      let createdBy ="";
      if (userName && userEmail)
          createdBy = userName + " <" + userEmail + ">";
      else if (userName)
          createdBy = userName;
      else if (userEmail)
          createdBy = userEmail;

      const dtos: TakeoffServiceEstimateItemDto[] = [];
      pendingAdds.forEach(pa => {
        const estimateItem = pa.entity as EstimateItem;
        if (estimateItem instanceof EstimateItemParentFooter) {
            // we don't actually save these to the service
        } else {
          const dto = new TakeoffServiceEstimateItemDto();
          estimateItem.createdBy = createdBy;
          
          if ( ! estimateItem.createdOn) {
              estimateItem.createdOn = createdOn;
              estimateItem.lastModifiedOn = estimateItem.createdOn;
          }

          TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
          dtos.push(dto);
        }
      });

      this.estimateItemService.batchadd(dtos).subscribe(
        (result) => {
          if (result) {
            const itemPayloads: string[] = [];
            dtos.forEach((element) => {
              if (element.payload !== null || element.payload !== '') {
                const trackableChangeAdd = this.trackableChangeAddRecord(element.payload, ChangeMethod.AddItemFromBrowser, TypeId.EstimateItem);
                itemPayloads.push(JSON.stringify(trackableChangeAdd));
              }
            });
            this.writeToHistory(itemPayloads);
            this.updateEstimateModifiedDate();
            this.doneBatch(ChangeType.Add, dtos.length, completed);
          }
        },
          error => {
          this.doneBatch(ChangeType.Add, -1, completed);
            console.log("AddItem error", error);
        }
      );
    } else {
      this.doneBatch(ChangeType.Add, 0, completed);
    }
  }

  // NOTE: we initialize the class with an estimate, if you need to write to two different estimates at once you should
  // instantiate two EstimateDataAccess objects
  // NOTE: if you want to pass in a callback to handle snackbar or other things like that to deleteItem() then wrap
  // your call to deleteItem() in a batchdeleteBegin()/batchdeleteEnd()
  deleteItem(typeId: string, entity: EstimatingEntity, changeMethod: ChangeMethod): void {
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
  
      this.estimateItemService.delete({ estimateId: this.estimate.id, itemId: entity.id }).subscribe(
        result => {
          if (result) {
            const payloads: string[] = [];
            if (entity !== null) {
              const trackableChangeDelete = new TrackableChangeDeleteRecord(entity, changeMethod);
              trackableChangeDelete.baseItemId = this.estimate.id;
              payloads.push(JSON.stringify(trackableChangeDelete));
            }
            this.writeToHistory(payloads);
            this.updateEstimateModifiedDate();
          }
        },
        error => {
          console.log("DeleteItem error", error);
        }
      );
    } else if (typeId === TypeId.TotalsPageItem) {
      // facilitate testing
      if (!this.estimateTotalsService || !this.estimateItemService) 
        return;
                
      this.estimateTotalsService.deleteEstimateTotalsById(entity.id).subscribe(
        result => {
          if (result) {
            const trackableChangeDelete = new TrackableChangeDeleteRecord(entity, ChangeMethod.RowDelete);
            trackableChangeDelete.baseItemId = this.estimate.id;
            this.writeToHistory([JSON.stringify(trackableChangeDelete)]);
            this.updateEstimateModifiedDate();
            this.notifyItemsUpdated(ChangeType.Delete);
          }
        },
        error => {
          console.log("DeleteItem error", error);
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

  batchDeleteEnd(completed?: (count: number) => void) {
    --this._batchDeleteCount;
    if (this._batchDeleteCount === 0) 
        this.doBatchDeleteEnd(completed);
  }

  private doBatchDeleteEnd(completed?: (count: number) => void) {
    const pendingDeletes = this._pendingDeletes;
    this._pendingDeletes = undefined;

    if (!pendingDeletes || pendingDeletes.length === 0) {
      this.doneBatch(ChangeType.Delete, 0, completed);
      return;
    }

    // What are we deleting?
    const what = pendingDeletes[0];

    // Must have the right service for the type
    if (
      (what.typeId == TypeId.EstimateItem && !this.estimateItemService) ||
      (what.typeId == TypeId.TotalsPageItem && !this.estimateTotalsService)
    ) {
      this.doneBatch(ChangeType.Delete, -1, completed);
      return;
    }

    if (what.typeId == TypeId.EstimateItem) {
     // this.isBusy = true;
      const ids = pendingDeletes.filter(pc => ! (pc.entity instanceof EstimateItemParentFooter)).map(pc => pc.entity.id);
      const entities = pendingDeletes.filter(pc => ! (pc.entity instanceof EstimateItemParentFooter)).map((pc) => pc.entity);
      const request: EstimateItemBatchDeleteRequest = { estimateId: this.estimate.id, itemIds: ids };
      this.estimateItemService.batchdelete(request).subscribe(
        result => {
          if (result) {
            const itemPayloads: string[] = [];
            entities.forEach((element) => {
              if (element !== null) {
                const trackableChangeDelete = new TrackableChangeDeleteRecord(element, ChangeMethod.RowDelete);
                trackableChangeDelete.baseItemId = this.estimate.id;
                itemPayloads.push(JSON.stringify(trackableChangeDelete));
              }
            });

            this.writeToHistory(itemPayloads);
            this.updateEstimateModifiedDate();
            this.doneBatch(ChangeType.Delete, ids.length, completed);
          }
        },
        error => {
          console.log("DeleteItem error", error);
          this.doneBatch(ChangeType.Delete, -1, completed);
        }
      );
    } else if (what.typeId == TypeId.TotalsPageItem) {
      const ids = pendingDeletes.map(pc => pc.entity.id);
      ids.forEach(id => {
        this.estimateTotalsService.deleteEstimateTotalsById(id).subscribe(
          result => {
            if (result) {
              this.updateEstimateModifiedDate();
              this.doneBatch(ChangeType.Delete, ids.length, completed);
              this.estimate.totalsPageItems.removeById(id);
              this.notifyItemsUpdated(ChangeType.Delete);
            }
          },
          error => {
              console.log("DeleteItem error: " + JSON.stringify(error));
          }
        );
      });
    }
  }

  private notifyItemsUpdated(changeType: ChangeType) {
    if (this.eiNotifier) {
      this.eiNotifier.itemsUpdated.emit(changeType);
    }
  }

  private doneBatch(changeType: ChangeType, count: number, completed: (count: number) => void) {    
    if (count !== 0) 
      this.isBusyAdding = false;
    if (completed)
      completed(count);
    if (count > 0)
      this.notifyItemsUpdated(changeType);
  }

  // DEV: Sync up w/ ECH.parseStringifiedFields
  static stringifyFields(trackableChangeUpdate: TrackableChangeUpdate, estimateId: string) {
    trackableChangeUpdate.baseItemId = trackableChangeUpdate.baseItemId
        ? trackableChangeUpdate.baseItemId
        : estimateId;

    EstimateChangeHelper.stringifyFields(trackableChangeUpdate);
  }

  // addedRecord: MEPAuditViewEstimateItemDto.payload | TotalsPageItemDto
  private trackableChangeAddRecord(addedRecord: any, changeMethod: ChangeMethod, typeId: string): TrackableChangeAddRecord {
    const trackableChangeAdd = new TrackableChangeAddRecord(addedRecord, changeMethod);
    trackableChangeAdd.baseItemId = this.estimate.id;
    trackableChangeAdd.typeIdOfRecord = typeId;
    return trackableChangeAdd;
  }
}
