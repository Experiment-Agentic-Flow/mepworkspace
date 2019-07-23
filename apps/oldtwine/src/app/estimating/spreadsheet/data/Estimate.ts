import { DataType } from 'wijmo/wijmo';
import { EstimateItem, EstimateItemGroupRow, CostTypeAndFieldName } from './EstimateItem'
import { EstimatingEntity, TwineRec } from './EstRec'
import { WbsItem, WbsItemGroupRow } from './WbsItem'
import { WbsType } from './WbsType'
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { CostCenter } from './CostCenter'
import { Formula } from './Formula'
import { FormulaPass } from './FormulaPass'
import { FormulaVariable } from './FormulaVariable'
import { FormulaVariableChoice } from './FormulaVariableChoice'
import { FormulaVariableValue } from './FormulaVariableValue'
import { UnitOfMeasure } from './UnitOfMeasure'
import { UnitType } from './UnitType'
import { UnitAbbreviation } from './UnitAbbreviation'
import { WbsLink } from './WbsLink'
import { PassTable } from './PassTable'
import { ViewUtils, ViewRecManager, ViewRec, ViewRecParent, BasicViewRec, FieldValueRec } from '../view/ViewUtils'
import { ViewInfo } from '../view/ViewInfo'
import { FieldUtils, FieldsLoader, FieldInfo, TemplateFieldInfo } from './FieldInfo'
import { ViewState } from '../view/ViewState'
import { MessageService } from '../../../../common/messaging/MessageService';
import { Row } from '../view/ViewTable'
import { UpdateToEstimate } from '../services/UpdateToEstimate';
import { AddItemToEstimate } from '../services/AddItemToEstimate';
import { TwineException } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException";
import { RepositoryById } from "./RepositoryById";
import { EstimateDto } from "../../dto/Estimate";

export class EstimateBase extends TwineRec {
    id: number;
    name: string;
    createdOn: Date;
    lastModifiedOn: Date;
    lastModifiedBy: string;
    readOnly: boolean;
    isCostLibrary: boolean;
    connectId: string;
    thumbnailId: string;
}

export class Estimate extends EstimateBase implements ViewRecParent {
    static typeId: string = "36F86237-B1BF-46F1-8A5E-4902F8C7D7F4";

    public testAssembly123: boolean;
    public testAssemblyShowEnd: boolean;

    public estimateFieldInfoTemplates: Map<string, TemplateFieldInfo[]>;
    private _estimateItemFieldInfos: FieldInfo[] | null;
    private _estimateItemTotalsFieldNames: string[] | null;

    public estimateItems: RepositoryById<EstimateItem>;
    public wbsTypes: RepositoryById<WbsType>;
    public systemWbsTypes: RepositoryById<WbsType>;
    public wbsItems: RepositoryById<WbsItem>;
    public costTypes: RepositoryById<CostType>;
    public costCenters: RepositoryById<CostCenter>;
    public costItems: RepositoryById<CostItem>;
    public formulaPasses: RepositoryById<FormulaPass>;
    public formulaVariableValues: RepositoryById<FormulaVariableValue>;
    public formulaVariableChoices: RepositoryById<FormulaVariableChoice>;
    public formulaVariables: RepositoryById<FormulaVariable>;
    public formulas: RepositoryById<Formula>;
    public unitOfMeasures: RepositoryById<UnitOfMeasure>;
    public unitTypes: RepositoryById<UnitType>;
    public unitAbbreviations: RepositoryById<UnitAbbreviation>;

    private _nextNewRecordId: number;
    private _messageService: MessageService;
    private _addItemToDbEstimate: AddItemToEstimate;
    private _updateToDbEstimate: UpdateToEstimate;
    private _keyWbsTypeFieldName: string | null;
    private _mapRepositories: Map<string, RepositoryById<EstimatingEntity>>;

    private _thisEstimateIsACostLibrary: boolean;

    // temp
    public info: EstInfo;

    // temp
    public currentEstimateItem: EstimateItem | undefined;

    // TODO remove, have for demo
    public tempHideWbsItemEditRows: boolean;

    // putting prodUnits here is handy, but might put it somewhere else someday
    public prodUnits: { id: number, name: string }[] = [];

    constructor(estimateId: number, name: string = "") {
        super(Estimate.typeId, estimateId);

        this.name = name;

        this._mapRepositories = new Map<string, RepositoryById<EstimatingEntity>>();

        this.estimateItems = new RepositoryById<EstimateItem>(entity => this.addEstimatingEntity(this, entity), undefined);
        this.wbsTypes = new RepositoryById<WbsType>(entity => this.addWbsType(this, entity), undefined);
        this.wbsItems = new RepositoryById<WbsItem>(entity => this.addEstimatingEntity(this, entity), entity => this.removeWbsItem(entity));
        this.costCenters = new RepositoryById<CostCenter>(entity => this.addCostCenter(this, entity), undefined);
        this.costTypes = new RepositoryById<CostType>(entity => this.addCostType(this, entity), undefined);
        this.costItems = new RepositoryById<CostItem>(entity => this.addEstimatingEntity(this, entity), entity => this.removeCostItem(entity));
        this.formulaPasses = new RepositoryById<FormulaPass>(entity => this.addEstimatingEntity(this, entity), undefined);
        this.formulaVariableValues = new RepositoryById<FormulaVariableValue>(entity => this.addEstimatingEntity(this, entity), undefined);
        this.formulaVariableChoices = new RepositoryById<FormulaVariableChoice>(entity => this.addEstimatingEntity(this, entity), undefined);
        this.formulas = new RepositoryById<Formula>(entity => this.addFormula(this, entity), undefined);
        this.formulaVariables = new RepositoryById<FormulaVariable>(entity => this.addEstimatingEntity(this, entity), undefined);

        this._mapRepositories.set(EstimateItem.typeId, this.estimateItems);
        this._mapRepositories.set(WbsType.typeId, this.wbsTypes);
        this._mapRepositories.set(WbsItem.typeId, this.wbsItems);
        this._mapRepositories.set(CostType.typeId, this.costTypes);
        this._mapRepositories.set(CostItem.typeId, this.costItems);
        this._mapRepositories.set(CostCenter.typeId, this.costCenters);
        this._mapRepositories.set(FormulaPass.typeId, this.formulaPasses);
        this._mapRepositories.set(FormulaVariableValue.typeId, this.formulaVariableValues);
        this._mapRepositories.set(FormulaVariableChoice.typeId, this.formulaVariableChoices);
        this._mapRepositories.set(Formula.typeId, this.formulas);
        this._mapRepositories.set(FormulaVariable.typeId, this.formulaVariables);


        this._nextNewRecordId = 0;
        this._estimateItemFieldInfos = null;
        this._estimateItemTotalsFieldNames = null;
        this._keyWbsTypeFieldName = null;

        // temp
        this._thisEstimateIsACostLibrary = false; // TODO hook this up someday

        // TODO: localize
        this.prodUnits.push({ id: 1, name: "qty/time" });
        this.prodUnits.push({ id: 2, name: "time/qty" });

        // TODO: remove this mock data
        this.info = new EstInfo();
        this.info.jobSize = 10000;
        this.info.jobUnit = "sqft";

        this.tempHideWbsItemEditRows = true;
        this.estimateFieldInfoTemplates = new Map<string, TemplateFieldInfo[]>();
        this.estimateFieldInfoTemplates.set(EstimateItem.typeId, []);
        this.estimateFieldInfoTemplates.set(WbsItem.typeId, []);
        this.estimateFieldInfoTemplates.set(WbsType.typeId, []);
        this.estimateFieldInfoTemplates.set(CostType.typeId, []);
        this.estimateFieldInfoTemplates.set(CostCenter.typeId, []);
        this.estimateFieldInfoTemplates.set(Formula.typeId, []);
        this.estimateFieldInfoTemplates.set(FormulaVariable.typeId, []);
        this.estimateFieldInfoTemplates.set(FormulaVariableChoice.typeId, []);

        this.testAssembly123 = false;
        this.testAssemblyShowEnd = false;
    }

    get messageService(): MessageService {
        return this._messageService;
    }

    set messageService(value: MessageService) {
        this._messageService = value;
    }

    set addItemToDbEstimate(value: AddItemToEstimate) {
        this._addItemToDbEstimate = value;
    }

    get addItemToDbEstimate(): AddItemToEstimate {
        return this._addItemToDbEstimate;
    }

    set updateToDbEstimate(value: UpdateToEstimate) {
        this._updateToDbEstimate = value;
    }

    get updateToDbEstimate(): UpdateToEstimate {
        return this._updateToDbEstimate;
    }

    // if we need to create a new record, generate a unused id (negative numnber, real ids are positive)
    public getNextNewRecordId(): number {
        // new record ids are negative
        --this._nextNewRecordId;

        return this._nextNewRecordId;
    }

    public newRecordCreated(entity: EstimatingEntity) {
        this.addItemToDbEstimate.addNewItem(entity);
    }

    public fieldWasChanged(entity: EstimatingEntity, fieldName: string, changeMethod: string) {
        const userName = "Dan"; // TODO: fix

        let resolved = entity.resolveToUpdateableEntityAndField(entity, fieldName);
        if (resolved != undefined) {
            this.updateToDbEstimate.updateItem(resolved.entity, [resolved.fieldName], userName, changeMethod);
        }
    }

    get estimateItemFieldInfos(): FieldInfo[] {
        if (this._estimateItemFieldInfos == null)
            this._estimateItemFieldInfos = FieldsLoader.getEstimateItemFieldInfos(this);

        return this._estimateItemFieldInfos;
    }

    set estimateItemFieldInfos(value: FieldInfo[]) {
        this._estimateItemFieldInfos = value;
        this._estimateItemTotalsFieldNames = null; // force reload
    }

    get estimateItemTotalsFieldNames(): string[] {
        if (this._estimateItemTotalsFieldNames)
            return this._estimateItemTotalsFieldNames;

        const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
        const costItemsDot = EstimateItem.getCostItemsByCodeFieldName() + ".";
        const fieldNames: string[] = [];
        let allFields = this.estimateItemFieldInfos;

        allFields.forEach((entry) => {
            let include = false;
            let fieldName: string = entry.fieldName;
            if (fieldName == EstimateItem.nameof("total"))
                include = true;
            else if (fieldName.startsWith(costItemsDot)) {
                include = this.isTotalizeQuantityCostItemFieldName(fieldName) || this.isTotalsCostItemFieldName(fieldName);
            }

            if (include)
                fieldNames.push(entry.fieldName);
        });

        this._estimateItemTotalsFieldNames = fieldNames;
        return this._estimateItemTotalsFieldNames;
    }

    private isTotalizeQuantityCostItemFieldName(fieldName: string) {
        const ctfn = this.getCostTypeAndFieldName(fieldName);

        if (ctfn && ctfn.costType && ctfn.costType.hasTotalizeableQuantity && ctfn.fieldName == CostItem.nameof("quantity"))
            return true;

        return false;
    }

    private isTotalsCostItemFieldName(fieldName: string) {
        const costItemsDot = EstimateItem.getCostItemsByCodeFieldName() + ".";
        if (fieldName.startsWith(costItemsDot)) {
            let parts = fieldName.split(".");
            if (parts.length > 2) {
                if (parts[2] == CostItem.nameof("total"))
                    return true;
            }
        }

        return false;
    }

    // TODO: remove this? It appears to be unused
    /*
    public notifyViewStateItemSetChanged(viewState: ViewState) {
        let viewRecs = this.estimateItems.getAll();
        let viewRecTypeId = EstimateItem.typeId as number;

        viewState.setViewRecs(
            viewRecTypeId,
            viewRecs,
            (id: number, recTypeId: string) => this.gridGroupRowFactory(id, recTypeId));
    }
    */

    public getCostTypeAndFieldName(fieldName: string): CostTypeAndFieldName | undefined {
        const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

        if (!fieldName.startsWith(costItemsPropName))
            return undefined;

        let parts = fieldName.split(".");

        if (parts.length < 3)
            return undefined;

        if (parts[0] != costItemsPropName)
            return undefined;

        let costType: CostType | undefined = undefined;
        if (this) {
            let costTypeCode = parts[1];
            costType = this.getCostTypeByCode(costTypeCode);
        }

        if (costType == undefined)
            return undefined;

        return new CostTypeAndFieldName(costType, parts[2]);
    }


    // Do any final sorting out of stuff after the estimate has completed loading
    estimateIsLoaded(): void {
        this.ensureDefaultCostType();
        this.ensureKeyWbsType();
        this._estimateItemFieldInfos = null;
        this._estimateItemTotalsFieldNames = null;
    }

    private addWbsType(estimate: Estimate, wbsType: WbsType) {
        wbsType.estimate = estimate;
        wbsType.estimateId = estimate.id;
        wbsType.wbsItems.forEach(wbsItem => { wbsItem.estimate = estimate, wbsItem.estimateId = estimate.id; });
    }

    getWbsTypeByCode(code: string): WbsType | undefined {
        return this.wbsTypes.firstOrDefault(wt => wt.code == code);
    }

    private addEstimatingEntity(estimate: Estimate, entity: EstimatingEntity) {
        entity.estimate = estimate;
        entity.estimateId = estimate.id;
    }

    //private removeEstRec(entity: EstimatingEntity) {
    //    // nothing to do
    //}

    private removeWbsItem(wbsItem: WbsItem): void {
        if (wbsItem.wbsType && wbsItem.wbsType.wbsItems) {
            wbsItem.wbsType.wbsItems.removeById(wbsItem.id);
            this.estimateItems.forEach(ei => ei.wbsItems.removeById(wbsItem.id));
        }
    }

    private addCostType(estimate: Estimate, costType: CostType) {
        this.addEstimatingEntity(estimate, costType);

        costType.getAllChildren(CostItem.typeId).forEach(costItem => costItem.estimate = costType.estimate);
    }

    private addCostCenter(estimate: Estimate, costCenter: CostCenter) {
        this.addEstimatingEntity(estimate, costCenter);

        costCenter.getAllChildren(CostItem.typeId).forEach(costItem => costItem.estimate = costCenter.estimate);
    }

    getCostTypeByCode(code: string): CostType | undefined {
        return this.costTypes.firstOrDefault(ct => ct.code == code);
    }

    getCostCenterByCode(code: string): CostCenter | undefined {
        return this.costCenters.firstOrDefault(cc => cc.code == code);
    }

    private addCostItem(estimate: Estimate, costItem: CostItem) {
        this.addEstimatingEntity(estimate, costItem);
    }

    private removeCostItem(costItem: CostItem): void {
        if (costItem.costType && costItem.costType.costItems) {
            costItem.costType.costItems.removeById(costItem.id);
            if (costItem.estimateItem)
                costItem.estimateItem.removeCostItemByCode(costItem);
        }
    }

    public getDefaultCostType(): CostType | undefined {
        return this.costTypes.firstOrDefault(ct => ct.isDefaultType);
    }

    public getKeyWbsType(): WbsType | undefined {
        return this.wbsTypes.firstOrDefault(wbsType => wbsType.isKeyType);
    }

    public get keyWbsTypeFieldName(): string {
        if (this._keyWbsTypeFieldName)
            return this._keyWbsTypeFieldName;

        let wbsType = this.getKeyWbsType();
        if (wbsType) {
            const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";

            this._keyWbsTypeFieldName = wbsItemsDot + wbsType.code + (wbsType.wbsItemsHaveCodes ? WbsItem.nameof("code") : WbsItem.nameof("name"));
            return this._keyWbsTypeFieldName;
        }

        // TODO: probably should throw an exception here

        return "";
    }
    /*
    public keyWbsTypeChanged(): void {

        // TODO we would have to a whole lot more if we allowed changing this on a Cost Library.
        if (this._thisEstimateIsACostLibrary)
            throw "Not implemented yet: keyWbsTypeChanged() on a cost library";

        this.estimateItems.forEach(item => item.resetKeyWbsItem());
    }
    */
    // Go through the cost types and ensure that one (and only one) of them is marked as default.  Return false if
    // if that was not the case and fixes had to be made
    // Ideally this would never need to do anything because this would be set correctly inb the database, but
    // is here just to make sure...
    ensureDefaultCostType(): boolean {
        let costTypeMakeDefault: CostType | undefined = undefined;
        //let costTypes = this.getCostTypesAsArray();
        let count = 0;
        let last: CostType | undefined = undefined;

        this.costTypes.forEach(costType => {
            ++count;
            if (costType.isDefaultType) {
                ++count;
                last = costType;
            }
        });

        if (count == 1)
            return true;

        if (count > 1) {
            this.costTypes.forEach(costType => { if (costType != last) costType.isDefaultType = false; });
            return false;
        }

        // OK, none were default

        // pick the first one that is not rate- or material-based
        this.costTypes.forEach(costType => {
            if (!(costType.hasRates || costType.hasMaterialQuantity))
                costTypeMakeDefault = costType;
        });

        let length = this.costTypes.length;

        // if we did not find one, then just pick the last one
        if (costTypeMakeDefault == undefined && length > 0)
            costTypeMakeDefault = this.costTypes.getAll()[length - 1];

        if (costTypeMakeDefault)
            costTypeMakeDefault.isDefaultType = true;

        return false;
    }

    // Go through the wbs types and ensure that one (and only one) of them is marked as default.  Return false if
    // if that was not the case and fixes had to be made
    ensureKeyWbsType(): boolean {
        let wbsTypeMakeDefault: WbsType | undefined;
        //let wbsTypes = this.wbsTypes.getAll();
        let count = 0;
        let first: WbsType | undefined;

        this.wbsTypes.forEach(wbsType => {
            if (wbsType.isKeyType) {
                ++count;
                if (first == undefined)
                    first = wbsType;
            } else if (wbsType.code.startsWith("Minor")) { // TODO this is just a temp hack
                wbsTypeMakeDefault = wbsType;
            }
        });

        if (count == 0 && wbsTypeMakeDefault) {
            wbsTypeMakeDefault.isKeyType = true;
            return true;
        }

        if (count == 1)
            return true;

        if (count > 1) {
            this.wbsTypes.forEach(wbsType => { if (wbsType != first) wbsType.isKeyType = false; });
            return false;
        }

        if (first)
            first.isKeyType = true;

        return false;
    }

    public getAllChildren(recTypeId: string): EstimatingEntity[] {
        let rep = this.getRepositoryByTypeId(recTypeId);
        if (rep)
            return rep.getAll();

        return [];
    }

    get estimateItemsMustBeUnique(): boolean {
        return this._thisEstimateIsACostLibrary;
    }

    // use id tuples (which came from SQL) to connect WbsItems and EstItems.
    connectWbsItemsToEstimateItems(wbsLinks: WbsLink[]) {//, wbsItemsOpt?: Object) {
        let lastEstimateItem: EstimateItem | undefined = undefined;
        let lastWbsItem: WbsItem | undefined = undefined;

        for (let wbsLink of wbsLinks) {
            if (lastEstimateItem == undefined || wbsLink.itemId != lastEstimateItem.id) {
                let foundEstimateItem = this.estimateItems.getById(wbsLink.itemId);
                if (foundEstimateItem)
                    lastEstimateItem = foundEstimateItem;
                else
                    continue;
            }

            let estimateItem = lastEstimateItem;

            if (lastWbsItem == undefined || wbsLink.wbsId != lastWbsItem.id) {
                //let foundWbsItem = wbsItemsOpt ? wbsItemsOpt[this.idToKey(wbsLink.wbsId)] : this.getWbsItemById(wbsLink.wbsId);
                let foundWbsItem = this.wbsItems.getById(wbsLink.wbsId);
                if (foundWbsItem)
                    lastWbsItem = foundWbsItem;
                else
                    continue;
            }

            let wbsItem = lastWbsItem;

            if (estimateItem && wbsItem) {
                estimateItem.wbsItems.add(wbsItem);
            }
        }

        let timeStart = Date.now();;

        // Make sure all estimateItems are hooked up to all wbsTypes, including parentWbsItems.
        // If not attach to unassigned wbsitem for each wbsType

        let wbsTypes = this.wbsTypes.getAll();
        let estimateItems = this.estimateItems.getAll();
        estimateItems.forEach(estimateItem => {
            let wbsItems = estimateItem.getWbsItemsAsArray();
            let changed = false;

            wbsItems.forEach(wbsItem => {
                while (wbsItem.parentWbsItem && wbsItems.indexOf(wbsItem.parentWbsItem) < 0 && wbsItem.parentWbsItem.wbsType) {
                    estimateItem.wbsItems.add(wbsItem.parentWbsItem);
                    wbsItem = wbsItem.parentWbsItem;
                    changed = true;
                }
            });

            if (changed)
                wbsItems = estimateItem.getWbsItemsAsArray();

            if (wbsItems.length !== wbsTypes.length) {
                let wbsTypesMissing: WbsType[] = [];
                wbsTypes.forEach(wbsType => {
                    let found = wbsItems.firstOrDefault(wbsItem => wbsType.id === wbsItem.wbsTypeId);
                    if (!found)
                        wbsTypesMissing.push(wbsType);
                });

                wbsTypesMissing.forEach(wbsType => {
                    let unassignedWbsItem = wbsType.unassignedWbsItem;
                    if (unassignedWbsItem)
                        estimateItem.wbsItems.add(unassignedWbsItem);
                });
            }
        });

        let timeEnd = Date.now();
        let secondsPassed = ((timeEnd - timeStart) / 1000);
        console.log("wired up unassignned wbsItems to estimateitems in " + secondsPassed + " seconds.");
    }

    // use the ids in the estItems and costItems to connect them
    connectCostItemToEstimateItem(costItem: CostItem, estimateItem: EstimateItem) {
        if (estimateItem && costItem) {
            estimateItem.costItems.add(costItem);
        }
    }

    // use the ids in the estItems and costItems to connect them
    connectCostItemToCostCenter(costItem: CostItem, costCenter: CostCenter) {
        if (costCenter && costItem && costItem.costType && costItem.costType.code) {
            costItem.costCenter = costCenter;
            costCenter.costItemsByCode[costItem.costType.code] = costItem;
        }
    }

    // use the ids in the estItems and costItems to connect them
    connectCostItemsToEstimateItems() {
        this.costTypes.forEach(costType => {
            if (costType) {
                let estimateItem: EstimateItem | undefined = undefined;
                let lastEstimateItem: EstimateItem | undefined = undefined;
                costType.costItems.forEach(costItem => {
                    if (costItem.itemId) {
                        if (lastEstimateItem && lastEstimateItem.id == costItem.itemId)
                            estimateItem = lastEstimateItem;
                        else
                            estimateItem = this.estimateItems.getById(costItem.itemId);

                        if (estimateItem) {
                            if (!this.isCostLibrary)
                                this.connectCostItemToEstimateItem(costItem, estimateItem);
                            else {
                                if (!costItem.costCenterId)
                                    this.connectCostItemToEstimateItem(costItem, estimateItem);
                                else {
                                    let costCenterInEstimate = this.costCenters.getById(costItem.costCenterId);
                                    if (costCenterInEstimate) {
                                        let costCenterInItem = estimateItem.costCenters[costCenterInEstimate.code] as CostCenter;
                                        if (!costCenterInItem) {
                                            // each estimate item gets a clones set of cost centers to hang the costItems of
                                            costCenterInItem = new CostCenter(this.id, 0, costCenterInEstimate.name, costCenterInEstimate.code);
                                            costCenterInItem.estimate = this;
                                            estimateItem.costCenters[costCenterInEstimate.code] = costCenterInItem;
                                        }

                                        this.connectCostItemToCostCenter(costItem, costCenterInItem);
                                    }
                                }
                            }

                        }
                    }
                });
            }
        });
    }

    connectCostItemsToCostCenters() {
        this.costTypes.forEach(costType => {
            if (costType) {
                let costCenter: CostCenter | undefined = undefined;
                let lastCostCenter: CostCenter | undefined = undefined;
                costType.costItems.forEach(costItem => {
                    if (costItem.costCenterId) {
                        if (lastCostCenter && lastCostCenter.id == costItem.costCenterId)
                            costCenter = lastCostCenter;
                        else
                            costCenter = this.costCenters.getById(costItem.costCenterId);

                        if (costCenter)
                            this.connectCostItemToCostCenter(costItem, costCenter);
                    }
                });
            }
        });
    }

    connectEstimateItemToParents(estimateItem: EstimateItem) {
        // for now, only parent/child relationship is assembly members
        if (estimateItem.parentItemId) {
            let parent = this.estimateItems.getById(estimateItem.parentItemId);
            if (parent) {
                if (!parent.childItems)
                    parent.childItems = [];
                parent.childItems.push(estimateItem);
                if (!estimateItem.parentItems)
                    estimateItem.parentItems = [];
                estimateItem.parentItems.push(parent);
            }
        }
    }

    deleteEstimateItem(estimateItem: EstimateItem) {
        estimateItem.isDeleted = true;
    }

    deleteCostItem(costItem: CostItem) {
        costItem.isDeleted = true;
        if (costItem.costType != undefined) {
            costItem.costType.costItems.removeById(costItem.id);
            let code = costItem.costType.code;
            if (code) {
                if (costItem.estimateItem != undefined &&
                    costItem.estimateItem.costItemsByCode[code] != undefined) {
                    delete costItem.estimateItem.costItemsByCode[code];
                }
            }
        }
    }

    deleteWbsItem(wbsItem: WbsItem) {
        wbsItem.isDeleted = true;
        if (wbsItem.wbsType != undefined) {
            wbsItem.wbsType.wbsItems.removeById(wbsItem.id);
            let code = wbsItem.wbsType.code;
            if (code)
                this.estimateItems.forEach(ei => {
                    if (ei.wbsItems != undefined && ei.wbsItems[code] != undefined)
                        delete ei.wbsItems[code];
                });
        }
    }

    deleteWbsType(wbsType: WbsType) {
        // TODO
    }


    totalizeWbsItems(): void {
        //let estimateItems = this.estimateItems.getAll();

        this.wbsTypes.forEach(wbsType => wbsType.wbsItems.forEach(wbsItem => wbsItem.total = 0));

        this.estimateItems.forEach(estimateItem => {
            estimateItem.wbsItems.forEach(wbsItem => {
                wbsItem.total += estimateItem.total;
            });
        });
    }

    totalizeWbsItem(wbsType: WbsType): void {
        let estimateItems = this.estimateItems.getAll();
        let wbsItems = wbsType.wbsItems.getAll();

        wbsItems.forEach(wbsItem => wbsItem.total = 0);

        for (let estimateItem of estimateItems) {
            for (let wbsItem of wbsItems) {
                wbsItem.total += estimateItem.total;
            }
        }
    }

    public getEstRecByTypeAndId(recTypeId: string, itemId: number): EstimatingEntity | undefined {
        let entity: EstimatingEntity | undefined;
        let rep = this.getRepositoryByTypeId(recTypeId);

        if (rep)
            entity = rep.getById(itemId);

        return entity;
    }

    public removeEstRecByTypeAndId(recTypeId: string, id: number): boolean {
        let foundAndRemoved = false;
        let rep = this.getRepositoryByTypeId(recTypeId);

        if (rep)
            foundAndRemoved = rep.removeById(id);

        return foundAndRemoved;
    }

    public copyFieldValue(estimateFrom: Estimate, fieldName: string): any {
        const value = FieldUtils.getValueFromPropertyPath(estimateFrom, fieldName);
        return FieldUtils.setValueFromPropertyPath(this, fieldName, value);
    }

    public setFieldValue(fieldName: string, value: any): any {
        return FieldUtils.setValueFromPropertyPath(this, fieldName, value);
    }

    public getFieldValue(fieldName: string): any {
        return FieldUtils.getValueFromPropertyPath(this, fieldName);
    }

    public getFieldInfoList(typeId: string): FieldInfo[] {
        if (typeId == EstimateItem.typeId)
            return this.estimateItemFieldInfos;

        if (typeId == CostType.typeId)
            return FieldsLoader.getCostTypeFieldInfos(this);

        if (typeId == WbsType.typeId)
            return FieldsLoader.getWbsTypeFieldInfos(this);

        return [];
    }

    // I added this here because of problems with System.js loader crapping out when I used ViewUtils.resolveFieldNameCurlyKeys() directly
    resolveFieldNameCurlyKeys(fieldValueRec: FieldValueRec, input: string, dataType: DataType): string | number | boolean {
        return ViewUtils.resolveFieldNameCurlyKeys(fieldValueRec, input, dataType);
    }

    gridGroupRowFactory(id: number, typeId: string, optTemplateRec?: EstimatingEntity): EstimatingEntity {
        let newRec: EstimatingEntity;

        if (typeId == EstimateItem.typeId)
            newRec = new EstimateItemGroupRow(this.id, id);
        else if (typeId == WbsItem.typeId) {
            let wbsItem = new WbsItemGroupRow(this.id, id);
            if (!(optTemplateRec && (optTemplateRec instanceof WbsItem)))
                wbsItem.wbsType = this.getKeyWbsType();
            else {
                wbsItem.wbsType = optTemplateRec.wbsType;
                wbsItem.wbsItemFlags = optTemplateRec.wbsItemFlags;

                wbsItem.parentWbsItemId = optTemplateRec.parentWbsItemId;
                wbsItem.parentWbsItem = optTemplateRec.parentWbsItem;
            }

            wbsItem.wbsTypeId = wbsItem.wbsType ? wbsItem.wbsType.id : 0;
            newRec = wbsItem;
        } else if (typeId == CostItem.typeId) {
            let costItem = new CostItem(this.id, id);
            if (!(optTemplateRec && (optTemplateRec instanceof CostItem)))
                costItem.costType = this.getDefaultCostType();
            else
                costItem.costType = optTemplateRec.costType;

            costItem.costTypeId = costItem.costType ? costItem.costType.id : 0;
            newRec = costItem;
        } else if (typeId == WbsType.typeId) {
            let wbsTypeOrUndefined = this.getKeyWbsType();
            let wbsType: WbsType;

            if (optTemplateRec && optTemplateRec instanceof WbsType)
                wbsTypeOrUndefined = optTemplateRec as WbsType;

            if (wbsTypeOrUndefined == undefined)
                wbsType = WbsType.defaultRecord();
            else
                wbsType = wbsTypeOrUndefined;

            let newWbsType = new WbsType(this.id, id, wbsType.name, wbsType.code, wbsType.flags);
            newWbsType.parentWbsTypeId = wbsType.parentWbsTypeId;
            newWbsType.parentWbsType = wbsType.parentWbsType;
            newRec = newWbsType;
        } else if (typeId == CostType.typeId) {
            let costTypeOrUndefined = this.getDefaultCostType();
            let costType: CostType;

            if (optTemplateRec && optTemplateRec instanceof CostType)
                costTypeOrUndefined = optTemplateRec as CostType;

            if (costTypeOrUndefined == undefined)
                costType = CostType.defaultRecord();
            else
                costType = costTypeOrUndefined;

            let newCostType = new CostType(this.id, id, costType.code, costType.name, costType.flags);
            newRec = newCostType;
        } else if (typeId == Formula.typeId) {
            let formula = new Formula(this.id, id);
            newRec = formula;
        } else if (typeId == FormulaVariable.typeId) {
            let formulaVariable = new FormulaVariable(this.id, id);
            if (optTemplateRec && optTemplateRec instanceof FormulaVariable) {
                let formulaVariableTemplate = optTemplateRec as FormulaVariable;
                formulaVariable.formulaId = formulaVariableTemplate.formulaId;
                formulaVariable.formula = formulaVariableTemplate.formula;
            }

            newRec = formulaVariable;
        } else if (typeId == FormulaVariableChoice.typeId) {
            let formulaVariableChoice = new FormulaVariableChoice(this.id, id);
            if (optTemplateRec && optTemplateRec instanceof FormulaVariableChoice) {
                let formulaVariableChoiceTemplate = optTemplateRec as FormulaVariableChoice;
                formulaVariableChoice.variableId = formulaVariableChoiceTemplate.variableId;
                formulaVariableChoice.formulaVariable = formulaVariableChoiceTemplate.formulaVariable;
            }

            newRec = formulaVariableChoice;
        } else {
            console.log("Should not get here: new EstimatingEntity");
            newRec = new EstimatingEntity(this.id, typeId, id);
        }

        newRec.estimate = this;
        newRec.estimateId = this.id;
        return newRec;
    }

    public retotalWbsItems() {
        let estimate = this;
        //let items = estimate.estimateItems.getAll();
        //let wbsTypes = estimate.wbsTypes.getAll();
        let wbsTypeJobCostCategory : WbsType | undefined;

        estimate.wbsTypes.forEach(wbsType => {
            if (wbsType.isJobCostCategoryType)
                wbsTypeJobCostCategory = wbsType;

            wbsType.wbsItems.forEach(wbsItem => {
                wbsItem.clearWbsItemTotal();
            });
        });

        estimate.estimateItems.forEach(item => {
            //let wbsItems = item.getWbsItemsAsArray();
            item.wbsItems.forEach(wbsItem => {
                wbsItem.total += item.total;
                if (wbsItem.quantity)
                    wbsItem.unitPrice = wbsItem.total / wbsItem.quantity;
            });


            // job cost category requires some extra effort of iterating through the costitems
            if (wbsTypeJobCostCategory) {
                //let costItems = item.getCostItemsAsArray();

                item.costItems.forEach(costItem => {
                    if (costItem.costType) {
                        let wbsItem = costItem.jobCostCategoryWbsItem;
                        if (!wbsItem && wbsTypeJobCostCategory)
                            wbsItem = wbsTypeJobCostCategory.unassignedWbsItem;

                        if (wbsItem) {
                            let code = costItem.costType.code;
                            wbsItem.addToWbsItemCostTypeTotals(code, costItem.total);
                        }
                    }
                });
            }
        });

    }

    public retotalWbsItemsFromDelta(item: EstimateItem, totalDelta: number, costTypeDeltas: Object) {
        let estimate = this;
        //let wbsItems = item.getWbsItemsAsArray();

        item.wbsItems.forEach(wbsItem => {
            wbsItem.total += totalDelta;
            if (wbsItem.quantity)
                wbsItem.unitPrice = wbsItem.total / wbsItem.quantity;
        });

        //let costItems = item.getCostItemsAsArray();

        item.costItems.forEach(costItem => {
            if (costItem.jobCostCategoryWbsItem && costItem.costType && costTypeDeltas) {
                let wbsItem = costItem.jobCostCategoryWbsItem;
                let code = costItem.costType.code;
                if (costTypeDeltas[code]) {
                    let costTypeTotalDelta = Object.defaultIfUndefined<number>(costTypeDeltas[code].total, 0);
                    if (costTypeTotalDelta) {
                        wbsItem.addToWbsItemCostTypeTotals(code, costTypeTotalDelta);
                    }
                }
            }
        });
    }
/*
    // this is a blank item in the sense of something to present to the user when the create a new item
    createBlankItemFromEstRecType(typeId: string, parentOpt?: EstimatingEntity): EstimatingEntity | undefined {
        let estimate: Estimate = this;
        let entity: EstimatingEntity | undefined;

        if (typeId === EstItem.typeId) {
            entity = new EstimateItem(estimate, estimate.getNextNewRecordId(), "(new estimate item)");
        } else if (typeId === WbsItem.typeId) {
            if (!(parentOpt instanceof WbsType))
                throw "Must have a WbsType";

            const wbsType = parentOpt as WbsType;
            entity = new WbsItem(estimate, estimate.getNextNewRecordId(), "(new " + wbsType.name + " item)", wbsType);// TODO: nomenclature
        } else if (typeId === WbsType.typeId) {
            entity = new WbsType(estimate, estimate.getNextNewRecordId(), "(new wbs type)", "", 0);  // TODO: nomenclature
        } else if (typeId === CostType.typeId) {
            entity = new CostType(estimate, estimate.getNextNewRecordId(), "(new cost type)", "", 0);  // TODO: nomenclature
        } else if (typeId === CostItem.typeId) {
            // can't really add cost items this way
        }

        return entity;
    }
*/

    private addFormula(estimate: Estimate, formula: Formula) {
        this.addEstimatingEntity(estimate, formula);

        formula.formulaVariables.forEach(formulaVariable => { formulaVariable.estimate = estimate; formulaVariable.estimateId = estimate.id; });
    }

    getFormulaByName(name: string): Formula | undefined {
        return this.formulas.firstOrDefault(f => f.name == name);
    }

    public getRepositoryByTypeId(typeId: string): RepositoryById<EstimatingEntity> | undefined {
        let estimate = this;
        let rep = this._mapRepositories.get(typeId);
        if  ( ! rep)
            TwineException.logException("type " + typeId + " does not have a repository")

        return rep;
    }

    static identifierFromName(name: string): string {
        let identifier = name.trim().removeDiacritics();
        let firstChar = identifier.charAt(0);
        if (firstChar >= "0" && firstChar <= "9")
            identifier = "_" + identifier;

        identifier = identifier.replace(/[^a-zA-Z0-9_]+/, '_');

        return identifier;
    }

}

export class EstInfo {
    jobSize: number;
    jobUnit: string;
}
