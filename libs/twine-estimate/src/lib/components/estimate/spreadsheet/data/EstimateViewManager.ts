import { Estimate } from './Estimate'
import { EstimateItem, EstimateItemGroupRow, CostTypeAndFieldName } from './EstimateItem'
import { EstimatingEntity, TwineRec } from './TwineRec'

import { ViewRecManager, BatchChangeType } from '../view/ViewRecManager';
import { ViewRec, ViewRecParent, ViewGroupRec } from '../view/ViewRec'
import { ViewInfo } from '../view/ViewInfo'
import { FieldPath } from '../field/FieldPath'
import { DataType } from '../field/DataType'
import { ViewTable } from '../view/ViewTable'

//OTM import { MessageService } from 'common/messaging/MessageService';
import { ViewRow } from '../view/ViewRow'
//import { UpdateToEstimate } from '../services/UpdateToEstimate';
//import { DeleteFromEstimate } from '../services/DeleteFromEstimate';
//import { AddItemToEstimate } from '../services/AddItemToEstimate';
import { EstimateDataAccess } from '../services/EstimateDataAccess';

import { TwineException } from "../services/TwineException";
import { RepositoryById } from '../util/RepositoryById';

export class EstimateViewManager implements ViewRecManager {

    public fieldValueGetter: (dataItem: object, fieldName: string) => any;
    public fieldValueSetter: (dataItem: object, fieldName: string, value: any) => any;
    public fieldValueCopier: (dataItemDst: object, dataItemSrc: object, fieldName: string) => any;
    public fieldValueFormatter: (dataItem: object, value: any, fieldName: string, dataType: DataType, format: string) => string;
    public fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
    public fieldChangeCheckerAllowed: (dataItem: object, fieldName: string) => boolean;
    public recordTypeIdGetter: (dataItem: object) => string;
    public recordDeleteCheckerAllowed: (dataItem: object) => boolean;
    public orderOverride: (dataItem: object, fieldNme: string, value: any) => number;
    public viewGroupRecFactory: (params: any, optTemplateRec?: ViewRec) => ViewGroupRec; 
    public batchChangeBegin: (type: BatchChangeType) => void;    
    public batchChangeEnd: (type: BatchChangeType) => void;
    public viewGroupRecTotalsComplete: (dataItem: object) => void;

    public estimateDataAccess: EstimateDataAccess;
    public viewGroupRecFactoryParams: any;
    public totalingFieldNames: string[];
    public totalsBarAdditionalFieldNames: string[];    
    public descriptionOrNameFieldName: string; 
    public estimate: Estimate;
    public viewRecParent: ViewRecParent | undefined;
    public viewRecTypeId: string;
    
    constructor() {
        //public addItemToEstimate: AddItemToEstimate,
        //public deleteFromEstimate: DeleteFromEstimate,
        //    public updateToEstimate: UpdateToEstimate) {

        this.viewRecTypeId = EstimateItem.typeId;
    }

    public get orderFieldName(): string {
        // all the Twine records that can end up in a grid have an order field 
        return FieldPath.nameof<EstimatingEntity>("order");
    }

    public fieldWasChanged(entity: EstimatingEntity, fieldName: string, newValue: any, changeMethod: string): boolean {
        let oldValue = entity.getFieldValue(fieldName);
        entity.setFieldValue(fieldName, newValue);
        
        let changes = entity.recalcOnFieldChange(fieldName, oldValue, newValue);

        //let resolved = FieldPath.resolveRecordAndPropertyPath(entity, fieldName);

        //if (resolved) {
            //entity = resolved.record;
            //fieldName = resolved.fieldName;
            if (this.estimateDataAccess)
                this.estimateDataAccess.updateItem(entity.typeId, entity, fieldName, changes, changeMethod);
        //}
        
        return true;//resolved != undefined;
    }

    public getViewRecs(): ViewRec[] {

        let viewRecs: ViewRec[] = [];

        if (this.viewRecParent != undefined)
            viewRecs = this.viewRecParent.getAllChildren(this.viewRecTypeId);

        return viewRecs;
        }
    

    // refreshRows(viewRecTypeId: string): Promise<Array<ViewRow>> {
    //     let recTypeId = viewRecTypeId;
    //     let addPlaceholderItems: boolean = false;
    //     let estimate: Estimate | undefined;
    //     let viewRecs: ViewRec[] = [];
    //     let rep: RepositoryById<ViewRec> | undefined;

    //     if (this.viewRecParent == undefined)
    //         throw "Missing viewRecParent on EstimateViewManager";

    //     if (this.viewRecParent instanceof Estimate)
    //         estimate = (this.viewRecParent as Estimate);
    //     if (this.viewRecParent instanceof EstimatingEntity)
    //         estimate = (this.viewRecParent as EstimatingEntity).estimate;

    //     viewRecs = this.viewRecParent.getAllChildren(viewRecTypeId);

    //     if (estimate != undefined && viewRecs) {
    //         // Have to store the estimate as const so the lambda below knows it has a value.
    //         const estimateHack = estimate;
    //         const factoryParams = { typeId: viewRecTypeId };
    //         return this.viewState.setViewRecs(
    //             viewRecTypeId,
    //             viewRecs,
    //             this._factory);
    //     }

    //     return this.viewState.setViewRecs(
    //         recTypeId,
    //         [],
    //         this._factory);

    //     //return new Promise<Array<Row>>((resolve, reject) => { reject(Error("No estimate or records for setViewRecs()")); });
    // }


    createBlankItem(typeId: string, pseudo?: boolean): ViewRec | undefined {
        let estimate: Estimate | undefined;
        let entityCreated: EstimatingEntity | undefined = undefined;

        if (typeId === EstimateItem.typeId) {
            estimate = this.viewRecParent as Estimate;
            let estimateItem = new EstimateItem(estimate, estimate.getNewRecordId(pseudo));
            estimate.wbsTypes.forEach(wbsType => {
                let unassignedWbsItem = wbsType.unassignedWbsItem;
                if (unassignedWbsItem && unassignedWbsItem.wbsType && unassignedWbsItem.wbsType.code)
                    estimateItem.wbsItems[unassignedWbsItem.wbsType.code] = unassignedWbsItem;
            });

            entityCreated = estimateItem;
        }

        return entityCreated;
    }

    rowWasDeleted (viewRec: ViewRec, changeMethod: string): boolean {
        let estimate = this.viewRecParent as Estimate;
        estimate.estimateItems.removeById(viewRec.id);
        if (this.estimateDataAccess)
            this.estimateDataAccess.deleteItem(this.viewRecTypeId, viewRec as EstimatingEntity, changeMethod);
        return true;
    }
        
    //public resolveToRecsAndField(recType: number, id: number, fieldName, recTypeTo: number): { viewRecs: ViewRec[], fieldName: string } {
    public resolveToRecsAndField(entity: EstimatingEntity, fieldName: string, recTypeIdTo: string): { viewRecs: ViewRec[], fieldName: string } {
        let entities: EstimatingEntity[] = [];
        let estimate: Estimate;
        let typeId = entity.typeId;

        if (recTypeIdTo === typeId) {
            entities.push(entity);
        } 

        return { viewRecs: entities, fieldName: fieldName };
    }

}
