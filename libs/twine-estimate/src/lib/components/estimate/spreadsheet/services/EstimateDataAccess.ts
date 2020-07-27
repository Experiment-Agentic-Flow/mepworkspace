import { EstimatingEntity } from '../data/TwineRec'
import { EstimateService } from "@hcworkspace/twine-persist";
import { EstimateItemService } from "@hcworkspace/twine-persist";
import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
import { TakeoffServiceEstimateItem } from "../../../../models/viewmodel/takeoffservice-estimateitem";
import { TypeId } from '../data/TypeId';
import { EstimateItem } from '../data/EstimateItem';
import { JsonPatch } from '@hcworkspace/twine-persist';
import { MEPEstimateDto  } from "@hcworkspace/twine-persist";
import { Estimate } from '../data/Estimate';
import { EstimateDataSource } from "../data/EstimateDataSource";

export class EstimateDataAccess {
    private _pendingUpdates: PendingUpdate[];
    private _pendingAdds: PendingAdd[];
    private _pendingDeletes: PendingDelete[];
    private _batchUpdateCount = 0;  // so we catch nested batch calls
    private _batchDeleteCount = 0;  // so we catch nested batch calls
    private _batchAddCount = 0;     // so we catch nested batch calls
    
    constructor(
        public estimateService: EstimateService,
        public estimateItemService: EstimateItemService,
        public mepEstimate: MEPEstimateDto, // not happy about having to pass this in, estimateService needs a patch method
        public estimate: Estimate
        ) {
        this._pendingUpdates = undefined;
        this._pendingAdds = undefined;
        this._pendingDeletes = undefined;
    }

    updateEstimateModifiedDate() {
        if (this.estimateService && this.mepEstimate) {
            this.mepEstimate.modifiedDate = new Date(Date.now());
            this.estimateService.update(this.mepEstimate).subscribe(
                result => {
                    //console.log(`Updated estimate ${result.name}: modifiedDate=${result.modifiedDate}, ${result.estimatorName}`);
                    if (this.estimate)
                        this.estimate.copyModified(result);
                },
                error => {
                    console.log("Error updating estimate", error)
                }
            );
        }
    }

    updateItem(typeId: string, entity: EstimatingEntity, changedFieldName: string, cascadedChanges: object, changeMethod: string): void {

        if (this._pendingUpdates) {
            const pendingUpdate = new PendingUpdate(typeId, entity, changedFieldName, cascadedChanges, changeMethod);
            this._pendingUpdates.push(pendingUpdate);
            return;
        }

        // facilitate testing
        if (!this.estimateItemService)
            return;
        

        const dto = new TakeoffServiceEstimateItemDto()

        // test whether 'add' as an update works.
        if (typeId === TypeId.EstimateItem) {
            const estimateItem = entity as EstimateItem;
            TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
            this.estimateItemService.add(dto).subscribe(result => {
                if (result) {
                    //console.log("UpdateItem Result: " + JSON.stringify(result));
                    this.updateEstimateModifiedDate();
                }
            },
                error => {
                    if (error)
                        console.log("UpdateItem error: " + JSON.stringify(error));
                }
            );
        }
    }

    public batchUpdateBegin() {
        if (this._batchUpdateCount === 0)
            this._pendingUpdates = [];
        
        ++this._batchUpdateCount;
    }

    public batchUpdateEnd() {
        --this._batchUpdateCount;
        if (this._batchUpdateCount !== 0)
            return;

        const pendingUpdates = this._pendingUpdates;
        this._pendingUpdates = undefined;

        if (!this.estimateItemService)
            return;
 
        if (pendingUpdates) {

            // TODO: get this working
            /*
            const estimateItems = pendingUpdates.map(pu => pu.entity as EstimateItem);
            const dto = new TakeoffServiceEstimateItemDto();
            TakeoffServiceEstimateItem.loadFromEstimateItems(dto, estimateItems, estimateItems[0].estimateId);
            this.estimateItemService.add(dto).subscribe(result => {
                if (result) {
                    console.log("UpdateItems Result: " + JSON.stringify(result));
                    this.updateEstimateModifiedDate();
                }
            },
                error => {
                    if (error)
                        console.log("UpdateItems error: " + JSON.stringify(error));
                }
            );
            */
            // for now, we just loop through
            
            this.updateEstimateModifiedDate();
            pendingUpdates.forEach(pu => {
                const estimateItem = pu.entity as EstimateItem;
                const dto = new TakeoffServiceEstimateItemDto();                
                TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
                this.estimateItemService.add(dto).subscribe(result => {
                    if (result) {
                        //console.log("UpdateItem Result: " + JSON.stringify(result));
                    }
                },
                    error => {
                        if (error)
                            console.log("UpdateItem error: " + JSON.stringify(error));
                    }
                );

            });
        }
    }


    // NOTE: we send the estimate separately, to allow us to (someday) save items to a different estimate from whence they came
    addItem(typeId: string, estimate: Estimate, entity: EstimatingEntity, addMethod: string): void {
        if (this._pendingAdds) {
            const pendingAdd = new PendingAdd(typeId, estimate, entity, addMethod);
            this._pendingAdds.push(pendingAdd);
            return;
        }

        const estimateItem = entity as EstimateItem;
    

        // facilitate testing when no service
        if (!this.estimateItemService)
            return;

        // send to service
        const dto = new TakeoffServiceEstimateItemDto();
        TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
        // EstimateItemService accepts add as update
        this.estimateItemService.add(dto).subscribe(result => {
            if (result) {
                //console.log("AddItem Result: " + JSON.stringify(result));
                this.updateEstimateModifiedDate();
            }
        },
            error => {
                if (error)
                    console.log("UpdateItem error: " + JSON.stringify(error));
            }
        );
    }


    public batchAddBegin() {
        if (this._batchAddCount === 0)
            this._pendingAdds = [];
        
        ++this._batchAddCount;
    }

    public batchAddEnd() {
        --this._batchAddCount;
        if (this._batchAddCount !== 0) {
            return;
        }

        const pendingAdds = this._pendingAdds;
        this._pendingAdds = undefined;

        if (!this.estimateItemService) {
            return;
        }

        if (pendingAdds) {
            let estimateItems = [];

            pendingAdds.forEach(pc => {
                const estimateItem = pc.entity as EstimateItem;

                if ( ! estimateItem.order)
                  estimateItem.order = pc.estimate.getNextEstimateItemOrder();
            });

            if (pendingAdds.length) {
               // TODO: get this working
               /*
               const estimate = estimateItems[0].estimate;

                EstimateDataSource.addEstimateItemsToEstimate(estimate, estimateItems);

                const dto = new TakeoffServiceEstimateItemDto()
                TakeoffServiceEstimateItem.loadFromEstimateItems(dto, estimateItems, estimate.id);
                this.estimateItemService.add(dto).subscribe(result => {
                    if (result) {
                        console.log("AddItem Result: " + JSON.stringify(result));
                        this.updateEstimateModifiedDate();
                    }
                },
                    error => {
                        if (error)
                            console.log("AddItem error: " + JSON.stringify(error));
                    }
                );
                */
                estimateItems = pendingAdds.map(pa => pa.entity as EstimateItem);
                
                this.updateEstimateModifiedDate();
                pendingAdds.forEach(pa => {
                    const estimateItem = pa.entity as EstimateItem;
                    const dto = new TakeoffServiceEstimateItemDto();                
                    TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
                    this.estimateItemService.add(dto).subscribe(result => {
                        if (result) {
                            //    console.log("UpdateItem Result: " + JSON.stringify(result));
                            //added spinner on copy-pasting records, So removing them once it is done
                            // NOT the right place to do it
                            // TODO: Fix it.
                            let spinner = document.getElementsByClassName('spinner-container')[0];
                            if(spinner) spinner.classList.remove('spinner-container');
                            spinner = document.getElementsByClassName('spinner')[0];
                            if(spinner) spinner.classList.remove('spinner');
                        }
                    },
                        error => {
                            if (error)
                                console.log("UpdateItem error: " + JSON.stringify(error));
                        }
                    );
                });
            }
        }
 
    }

    deleteItem(typeId: string, entity: EstimatingEntity, changeMethod: string): void {
        if (this._pendingDeletes) {
            const pendingDelete = new PendingDelete(typeId, entity, changeMethod);
            this._pendingDeletes.push(pendingDelete);
            return;
        }
        
        // facilitate testing
        if (!this.estimateItemService)
            return;
        
        if (typeId == TypeId.EstimateItem) {
            const estimateItem = entity as EstimateItem;
            const request = { estimateId: estimateItem.estimate.id, itemId: estimateItem.id };
            this.estimateItemService.delete(request).subscribe(result => {
                if (result) {
                    //console.log("DeleteItem Result: " + JSON.stringify(result));
                    this.updateEstimateModifiedDate();
                }
            },
                error => {
                    if (error)
                        console.log("DeleteItem error: " + JSON.stringify(error));
                }
            );
        }
    }

    public batchDeleteBegin() {
        if (this._batchDeleteCount === 0)
            this._pendingDeletes = [];
        
        ++this._batchDeleteCount;
    }

    public batchDeleteEnd() {
        --this._batchDeleteCount;
        if (this._batchDeleteCount !== 0)
            return;

        const pendingDeletes = this._pendingDeletes;
        this._pendingDeletes = undefined;
        
        if (!this.estimateItemService)
            return;
 
        if (pendingDeletes) {
            
            // TODO: if and when we have a batch delete available, change this code
            
            this.updateEstimateModifiedDate();
            pendingDeletes.forEach(pc => {
                const estimateItem = pc.entity as EstimateItem;
                const request = { estimateId: estimateItem.estimate.id, itemId: estimateItem.id };
                this.estimateItemService.delete(request).subscribe(result => {
                    if (result) {
                        //added spinner on deleting records, So removing them once it is done
                        let spinner= document.getElementsByClassName('spinner-container')[0];
                        if(spinner) spinner.classList.remove('spinner-container');
                        spinner = document.getElementsByClassName('spinner')[0];
                        if(spinner) spinner.classList.remove('spinner');
                     }
                },
                    error => {
                        if (error)
                            console.log("DeleteItem error: " + JSON.stringify(error));
                    }
                );
            });
        }
 

    }
}

class PendingAdd {
    constructor(public typeId: string, public estimate: Estimate, public entity: EstimatingEntity, public addMethod: string) {
    }
}    


class PendingUpdate {
    constructor(public typeId: string, public entity: EstimatingEntity, public changedFieldName: string, public cascadedChanges: object, public changeMethod: string) {
    }
}


class PendingDelete {
    constructor(public typeId: string, public entity: EstimatingEntity, public deleteMethod: string) {
    }
}
