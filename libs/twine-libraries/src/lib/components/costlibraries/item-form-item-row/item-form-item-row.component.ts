import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy } from "@angular/core"
import { Observable, Subscription, Subject } from "rxjs";
import { CostDto } from "apps/twineui/src/app/dto/cost";
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { ItemRow } from "../ItemRowContainer/item-row";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { ItemDto, ItemFieldNames } from "apps/twineui/src/app/dto/item";

import { DataType } from 'wijmo/wijmo'
import { FieldUtils } from '../../../utils/fieldutils/fieldutils'
//import { NameSearchType, SearchProvider, SuggestionSelection } from "common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { TextInputRules } from "../../../utils/textinputrules/textinputrules";
//import { ViewUtils } from "app/estimating/spreadsheet/view/ViewUtils"
//import { ItemRow } from "app/libraries/cost/CostLibraryComponent"
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { ItemUpdate } from "../ItemRowContainer/item-row";
import { nameof } from "../../../utils/nameof";
import { LocalizationManager } from "../../../common/localization/LocalizationManager";
import { SnackbarEntryActionType, SnackbarEntryMessageType } from "../../../common/snackbar/SnackbarEntry";
import { SnackbarService } from "../../../common/snackbar/SnackbarService";
import { takeUntil } from "rxjs/operators";

@Component({
    // Below [] is required as attribute directive for the component to be used as table row, and isn't in other cases.
    // See https://angular.io/guide/attribute-directives
    selector: "item-form-item-row", 
    templateUrl: "./item-form-item-row.component.html",
    styleUrls: [
        "./item-form-item-row.component.css"
    ]
})
export class ItemFormItemRowComponent implements OnChanges, OnDestroy {
    //@Input() set itemRow(value: ItemRow) { this.setItemRow(value); }
    //get itemRow() { return this.getItemRow(); }
    @Input() itemRow: ItemRow;
    //@Input() systemCostTypes: CostType[];
    @Input() itemColumnInfos: any[];
    @Input() testItemUniqueItemCode: {isUnique: (item: Item, value: string) => boolean}; 
    @Input() updated$: Observable<ItemUpdate<Item>>;    
    @Input() isExpanded: boolean; // in case someone needs this someday
    @Output() fieldChanged = new EventEmitter<object>();
    //@Output() costItemAdded = new EventEmitter<CostType>();
    //@Output() costItemRemoved = new EventEmitter<CostType>();
    @Output() focusChanged = new EventEmitter<boolean>();

    //public formulas: {id: string, name: string}[];
    public columnInfos: any[];//ColumnInfo[];
    //public includeJcc = true;
    public dataEntryLogics: DataEntryLogic[] = [];
    public label: string;
    public iconName: string;
    public logicItemCode: DataEntryLogic;
    private _updatedSubscription: Subscription;
    private itemKeyFieldName: string;
    private unsubscribe = new Subject<void>();

    static dataEntryPlaceHolders: {[key: string]: string};
    
    /*
    // this seems to be subsumed under isExpanded
    get showDetails(): boolean {
        return this.itemRow.showDetails;
    }
    set showDetails(value: boolean) {
        this.itemRow.showDetails = value;
    }

    onExpandCollapseClick() {
        this.showDetails = !this.showDetails;
        this.itemRow.isSelected = true;
    }
    */

    constructor(public itemService: CostLibraryItemService, private readonly _snackbarService: SnackbarService) {//, private readonly itemRowService: ItemRowService) {
        this.label = "";
        this.iconName = "";
        this.itemKeyFieldName = nameof<Item>("code") as string;
        this.columnInfos = [];
        //this.formulas = [];
        //this.irsSub = itemRowService.rowCollapsed.subscribe((data: ItemRow) => this.onRowCollapsed(data));
    }

    // We are doing our initialization on ngOnChanges rather than ngOnInit because 
    // the input to this component can change (the virtual scrolling caches and reuses components)
    ngOnChanges(changes: SimpleChanges) {
        const keys = Object.keys(changes);
        //console.log("ItemFormItemRowComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        if (keys.any(key => key == nameof<ItemFormItemRowComponent>("itemColumnInfos")))
            this.columnInfos = this.getColumnInfosForItem();

        if (keys.any(key => key == nameof<ItemFormItemRowComponent>("itemRow")))
            this.initFromInputs();

        if (this.item && keys.any(key => key === nameof<ItemFormItemRowComponent>("updated$"))) 
            this.initFromUpdated();
    }

    ngOnDestroy() {
        //this.irsSub.unsubscribe();
        this.unsubscribeUpdated();
        this.unsubscribe.next();
        this.unsubscribe.complete();
        this._snackbarService.clearEntry();
    }

    unsubscribeUpdated() {
        // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in  
        if (this._updatedSubscription) {
            this._updatedSubscription.unsubscribe();       
            this._updatedSubscription = undefined;
        }
    }

    // Whenever the inputs change, we reload the relevant data.  Because we are using virtual scrolling,
    // it is not enough to do this just on ngInit.  Here we are dealing with an Observable call updated$
    // and we need to handle it specially so we can subscribe and unsubscribe appropriately
    initFromUpdated() {
        this.unsubscribeUpdated();

        if  ( ! this.updated$)
          return;

        this._updatedSubscription = this.updated$.subscribe(update => {
            if (update.item === this.item) {
                this.dataEntryLogics.forEach(logic => {
                    let updateAllFields = ! update.fieldName;
                    let doUpdate =  updateAllFields || update.fieldName === logic.dataEntryInfo.fieldName;
                    // if a field is in an error state, don't update it if we are doing an  "update all" operation
                    if (updateAllFields && this.itemRow.errorIds.firstOrDefault(e => e.endsWith(":" + logic.dataEntryInfo.fieldName))) 
                        doUpdate = false;

                    if (doUpdate) {
                        let value = this.item[logic.dataEntryInfo.fieldName];
                        if (logic.dataEntryInfo.dataEntryMode === DataEntryMode.CheckboxComboBox) {
                            const costTypes = this.itemRow.collections.systemCostTypes || [];
                            value = this.costTypeSelectedIds(costTypes);
                        }
                        
                        logic.update(value);
                    }
                });           
            }
        },
        error => {
            console.log(error);
        });
    }

    // convenient property via getter
    public get item(): Item {
      return this.itemRow ? this.itemRow.item : undefined; 
    }

    // Whenever the inputs change, we reload the relevant data.  Because we are using virtual scrolling,
    // it is not enough to do this just on ngInit.  
    initFromInputs() {
        if (this.item) {
            const entries: DataEntryInfo[] = [];
 
            this.dataEntryLogics.clear();

            this.columnInfos.forEach(column => {
                const entry = new DataEntryInfo(column.dataEntryMode, column.fieldName, column.dataType, column.fieldDisplayName, column.width, column.align, column.format, column.rules);
                entry.required = column.required;
                entries.push(entry);
            });

            entries.forEach(entry => {
                const elementId = ItemFormItemRowComponent.generateElementId(this.itemRow, entry.fieldName);
                let logic: DataEntryLogic;

                if (entry.fieldName === ItemFieldNames.costTypes) {
                    const costTypes: CostType[] = [];
                    if (this.itemRow.collections.systemCostTypes) {
                        this.itemRow.collections.systemCostTypes.forEach(ct => {
                            if (!ct.isDeleted) 
                            {
                                costTypes.push(ct);
                            } else {
                                // Include deleted CT in CT combo if it's used by item's library
                                if (this.item.library.itemUsesCostTypeByCode(ct.code)) {
                                    costTypes.push(ct);
                                }
                            }
                        });
                    }
                    
                    const checkableItems = costTypes;

                    logic = new DataEntryLogic(elementId, undefined, entry, this.valueChanged);
                    logic.comboBoxSource = checkableItems;
                    logic.checkBoxComboBoxSelectedIds = this.costTypeSelectedIds(costTypes);
                 } else {
                    // regular fields
                    let value = FieldUtils.getFieldValue(this.item, entry.fieldName);

                    if (value == undefined) {
                        value = FieldUtils.defaultValueFromDataType(entry.dataType);
                    }

                    logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);
                    logic.errorStateChanged = this.errorStateChanged;

                    if (entry.fieldName === this.itemKeyFieldName) {
                        this.logicItemCode = logic;
                        this.logicItemCode.textInputLogic.validatorKey = () => this.validateItemCodeOnKey();
                        this.logicItemCode.textInputLogic.validatorBlur = () => this.validateItemCodeOnBlur();
                        
                        logic.textInputRestoreFocusOnError = false;
                    } else if (entry.fieldName === nameof<Item>("formulaId")) {
                        this.setupFormulaLogic(logic);
                    } else if (entry.fieldName === nameof<Item>("takeOffUnit")) {
                        logic.setupUints(this.itemRow.collections.units);
                    } /*else if (entry.fieldName === nameof<Item>("description")) {
                        // Uncomment to compact spaces in description
                        logic.shouldCompactSpaces = false;
                    }*/
                }

                if (logic) {
                    // there will be a header row that has the labels for these fields
                    logic.includeMagicLabel = false;
                    logic.alwaysShowLabel = false;
                    logic.noBorder = true;
                    logic.item = this.item;
                    logic.required = entry.required;

                    if (ItemFormItemRowComponent.dataEntryPlaceHolders) {
                        logic.placeHolder = ItemFormItemRowComponent.dataEntryPlaceHolders[entry.fieldName];
                    }
  
                    this.dataEntryLogics.push(logic);
                }
            });
        }
    }

    private errorStateChanged = (elementId: string, inErrorState: boolean) => {
        const alreadyThere = this.itemRow.errorIds.any(id => id === elementId);
        if (alreadyThere && inErrorState)
            return;
        
        if ( ! alreadyThere && ! inErrorState)
            return;

        if (inErrorState)
            this.itemRow.errorIds.push(elementId);
        else 
            this.itemRow.errorIds.remove(elementId);
    }

    // the callback function for handling changes
    protected valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        //this.itemRowService.changedItemRow = this.itemRow;
        // handle the checkbox combo as the array of ids that it is
        if (fieldName === ItemFieldNames.costTypes) {
            let selectedIds: string[]; // = newValue;
            if (Array.isArray(newValue))
                selectedIds = newValue;

            if (selectedIds != undefined) {
                this.changeSetOfCostsForItem(selectedIds);
            }
                
        } else {
            // regular fields
            let oldValue = FieldUtils.getFieldValue(this.item, fieldName);
            
            if (oldValue == undefined) {
                oldValue = FieldUtils.defaultValueFromDataType(dataType);
            }

            // the item key field should get trimmed
            if (fieldName == this.itemKeyFieldName && typeof newValue === "string") {
                newValue = newValue.trim();
            }

            let applyChange = oldValue != newValue; 

            // TODO remove this when formulas are working
            // This code basically undoes any change the user might make to the formula combo
            if (fieldName == nameof<Item>("formulaId")) {
                let formulaLogic = this.dataEntryLogics.firstOrDefault(fl =>fl.dataEntryInfo.fieldName == fieldName);
                applyChange = false;
                this.item.formulaId = undefined;

                //we put a little delay here so the combobox value can settle before we change it back
                if (formulaLogic)
                    setTimeout(() => formulaLogic.update(this.item.formulaId), 0);
            }

            if (applyChange) {
                // if we have an undefined key for the item and we enter the key field, we create the record
                if (fieldName === this.itemKeyFieldName && this.item[this.itemKeyFieldName] === undefined) {
                    this.addItem(this.itemKeyFieldName, newValue);
                } else {
                    this.updateItem(fieldName, newValue);
                }
            }
        }
    };

    
    // 
    private addItem(itemKeyFieldName: string, itemKeyValue: string) {
        const values = {};
        values[itemKeyFieldName] = itemKeyValue;

        // we need to consider that the user might have done a "duplicate" on an existing item, in which case
        // the item might be completely populated and it is just waiting for the user to enter the key field to
        // trigger adding to the db

        // gather up any assigned costs
        const costs = {};
        const costCenters = this.costCentersOrNotArray();
        this.itemRow.collections.systemCostTypes.forEach(costType => {
            costCenters.forEach(costCenter => {
                const key = FieldUtils.composeCostKey(costType, costCenter);
                const existing = this.item.costs[key];
                if (existing)
                    costs[key] = existing.toDto();
            });                        
        });

        values[nameof<ItemDto>("costs")] = costs;

        
        /* TODO
        // gather up any assigned wbs ids
        const wbsItemIds = [];
        Object.keys(this.itemRow.item.wbses).forEach(wbsTypeCode => {
            const wbsItem = this.itemRow.item.wbses[wbsTypeCode];
            wbsItemIds.push(wbsItem.id);
        });

        values[this.nameof<ItemDto>("workBreakdownIds")] = wbsItemIds;
        */

        // copy over any non-default basic types (we include Date here, default or not)
        Object.keys(this.item).forEach(key => {
            const value = this.item[key];
            const typeOfValue = typeof value;
            if (typeOfValue === "string" && value !== "" || typeOfValue === "number" && value !== 0 || typeOfValue === "boolean" && value !== false || value instanceof Date)
                values[key] = value;
        });
        
        if (this.itemService) {
            // do the create
            this.itemService.add(values).pipe(takeUntil(this.unsubscribe)).subscribe(itemReturned => {
                const idFieldName = nameof<Item>("id");
                this.item[itemKeyFieldName] = itemKeyValue;
                this.item.id = itemReturned[idFieldName];
                //console.log("itemService add succeeded: " + JSON.stringify(this.item));

                // Send added item to others (IRC and CL)
                this.emitFieldChanged(itemKeyFieldName, itemKeyValue);
                this.emitFieldChanged(idFieldName, this.item.id);
                // Tell the other (collapsed) row about it
                //this.itemRowService.rowCreated.emit(this.item);
                this.itemRow.itemUpdated(itemKeyFieldName);                
                this.itemRow.itemUpdated(idFieldName);
                
                // Since focus may be given to other input when Description is still disabled, so give it time and then focus
                /* DVR: Changed TextInputs to readOnly rather than disabled, removes the issue this code below solves
                setTimeout(() => {
                    // Data entries are created when item's ID is unknown
                    const input = document.getElementById("item::description") as HTMLInputElement;
                    if (input){
                        input.focus();
                    }
                }, 250);
                */

               this.showSnackbar('ItemsContainerComponent_ItemAdded', [], SnackbarEntryMessageType.Success, SnackbarEntryActionType.None);

              },
            error => {
                // TODO: show error state
                console.log("itemService add failed: " + error);
            });
        }
    }

    private updateItem(fieldName: string, newValue: any) {
        const oldValue = this.item[fieldName];

        const patch = new JsonPatch();
        // replace works for existing ones, use add for new ones
        patch.replace(fieldName, newValue);
        if (this.itemService) {
            this.itemService.update(this.item.id, patch).subscribe(nullReturned => {
                //console.log("itemService patch succeeded: " + JSON.stringify(patch));
                this.item[fieldName] = newValue;

                if (fieldName === nameof<Item>("code")){
                    // Send updated code to CL, which will update filter
                    // Requires fieldName and oldValue
                    this.emitFieldChanged(fieldName, newValue, oldValue)
                } else {
                    // Also send others to CL for last modified
                    this.emitFieldChanged(fieldName);
                }
                this.itemRow.itemUpdated(fieldName);
            },
            error => {
                // TODO: show error state
                console.log("itemService patch failed: ", error);
                console.log("     Patch data: " + JSON.stringify(patch));
            });
        }
    }

    private emitFieldChanged(fieldName: string, newValue?: any, oldValue?: any){
        const values = {};
        // Required
        values["fieldName"] = fieldName;
        // Optional
        if (newValue) {
            values[fieldName] = newValue;
        }
        if (oldValue) {
            values["oldValue"] = oldValue;
        }
        
        this.fieldChanged.emit({itemRow: this.itemRow, item: this.item, values: values});
    }

    // this is handy also for unit testing
    // Made this static so the container of the list of items can set focus to the right textInput when it needs to
    static generateElementId(itemRow: ItemRow, fieldName: string): string {
        let id = "";
        if (itemRow) {
            id = itemRow.id;
        }
        
        return "item:" + id + ":" + fieldName;
    }

    private getColumnInfosForItem(): any[] {//ColumnInfo[] {
        return ItemFormRowColumns.getColumnInfo();
        
        // TODO: get these from somewhere else
        /*
        if ( ! this.itemColumnInfos)
            return columnInfosDefaults;

        const columnInfosSubSet = [];
        this.itemColumnInfos.forEach(ici => {
            const match = columnInfosDefaults.firstOrDefault(ci => ci.fieldName === ici.fieldName);
            if (match) {
                const copy = {fieldDisplayName: match.fieldDisplayName, width: match.width};
                Object.assign(copy, match);
                if (ici.fieldDisplayName != undefined)
                    copy.fieldDisplayName = ici.fieldDisplayName;
                if (ici.width != undefined && typeof ici.width === "number")
                    copy.width = ici.width;
                
                columnInfosSubSet.push(copy); 
            }
        })

        return columnInfosSubSet;
        */
    }

    // Snackbar stuff
    showSnackbar(message: string, messageArgs: string[], messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType, data?: any, action?: any) {
        let localizationMessage = LocalizationManager.getElementText(message, messageArgs);
        this._snackbarService.show("cl-items", messageType, localizationMessage, actionType);
    }

    onFocus() {
        this.focusChanged.emit(true);
    }

    onFocusOut() {
        this.focusChanged.emit(false);
    }

    
    validateItemCodeOnKey(): boolean {
        const textInputLogicItemCode = this.logicItemCode.textInputLogic;
        let itemKey = textInputLogicItemCode.value;
        let errorCode = "";
        let errorArgs = {};

        if (itemKey)
            itemKey = itemKey.trim();

        if (itemKey && !itemKey.isControlCharacterFree()) {
            errorCode = "FieldDataError_FieldMustBeControlCharacterFree";
        }

        if  ( ! errorCode) {
            const maxLength = ItemDto.constraints.code.maxLength;
            
            if (maxLength != undefined && itemKey.length > maxLength) {
                errorCode = "FieldDataError_FieldMustBeFewerChars"; 
                errorArgs = { maxLength: maxLength }; 
            }
        }

        if (this.errorStateChanged) {
            if ((textInputLogicItemCode.errorCode === "") !== (errorCode === ""))
                this.errorStateChanged(this.logicItemCode.id, errorCode !== "");
        }

        textInputLogicItemCode.errorCode = errorCode;
        textInputLogicItemCode.errorArgs = errorArgs;
        return errorCode == "";
    }

    validateItemCodeOnBlur(): boolean {
        let errorCode = "";
        let errorArgs = {};
        const textInputLogicItemCode = this.logicItemCode.textInputLogic;
        let itemKey = textInputLogicItemCode.value;

        if (itemKey)
            itemKey = itemKey.trim();

        if ( ! itemKey) {
            errorCode = "FieldDataError_FieldIsRequired"; 
        } else {

            if ( ! this.logicItemCode.textInputLogic.hasChanges)
                return;
            
            if (itemKey && !itemKey.isControlCharacterFree()) {
                errorCode = "FieldDataError_FieldMustBeControlCharacterFree";
            } else {
                const maxLength = ItemDto.constraints.code.maxLength
                const minLength = ItemDto.constraints.code.minLength
                
                if (itemKey.length > maxLength) {
                    errorCode = "FieldDataError_FieldMustBeFewerChars"; 
                    errorArgs = { maxLength: maxLength }; 
                } else if (minLength != undefined && itemKey.length  < minLength) {
                    errorCode = "FieldDataError_FieldMustBeMoreChars"; 
                    errorArgs = { minLength: minLength };             
                } else  if (this.testItemUniqueItemCode != undefined) {
                    // check if key field is in use by another
                    const isUnique = this.testItemUniqueItemCode.isUnique(this.itemRow.item, itemKey);
                    if (! isUnique) {
                        //const fieldInfo = this.columnInfos.firstOrDefault(ci => ci.fieldName == this.itemKeyFieldName);
                        //const fieldDisplayName = fieldInfo ? fieldInfo.fieldDisplayName : this.itemKeyFieldName;

                        errorCode = "FieldDataError_ItemCodeAlreadyExists"; 
                        //errorArgs = { fieldDisplayName: fieldDisplayName, assetType: "Cost Library Item" }; // TODO: i18n
                    }
                }
            }
        }

        if (this.errorStateChanged) {
            if ((textInputLogicItemCode.errorCode === "") !== (errorCode === ""))
                this.errorStateChanged(this.logicItemCode.id, errorCode !== "");
        }

        textInputLogicItemCode.errorCode = errorCode;
        textInputLogicItemCode.errorArgs = errorArgs;
        return errorCode == "";
    }

    costTypeSelectedIds(costTypes: CostType[]): string[] {
        const usedCostTypeIds: string[] = [];
        const selectedIds: string[] = [];

        if ( ! costTypes)
            return selectedIds;

        const costs = this.itemRow.item.costs;
        
        if (costs) {
            Object.keys(costs).forEach(key => {
                const ci = costs[key]; 
                if (ci.costType && ci.costType.id)// && ! ci.isDeleted)
                    usedCostTypeIds.push(ci.costType.id);
            });
        } 
        
        // this.itemRow.costItems.forEach(ci => {
        //     if (ci.costType && ci.costType.id)// && ! ci.isDeleted)
        //         usedCostTypeIds.push(ci.costType.id);
        // });

        if (costTypes) {
            costTypes.forEach(ct => {
                const inUse = usedCostTypeIds.firstOrDefault(ctUsedId => ct.id === ctUsedId);
                if (inUse)
                    selectedIds.push(ct.id);
            });
        }
    
        return selectedIds;
    }

    // the list of CostType Ids has changed, apply the change
    changeSetOfCostsForItem(selectedIds: string[]): void {
        const costTypes = this.itemRow.collections.systemCostTypes;
        const costTypesToAdd: CostType[] = [];
        const costTypesToRemove: CostType[] = [];
        const item = this.itemRow.item;
        const costTypesInUse: CostType[] = [];
 
        // figure out which types are in use already
        Object.keys(item.costs).forEach(key => {
            const costItem = item.costs[key];
            if ( ! costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });

        // figure out which types are in the new list
        // Changed to costTypes from allCostTypes
        // TODO: Find out where allCostTypes comes from
        const costTypesInSelectedList = costTypes.filter(costType => selectedIds.any(id => id === costType.id));

        // now find the ones to add and the ones to remove
        costTypes.forEach(costType => {
            if ( ! costTypesInUse.includes(costType) && costTypesInSelectedList.includes(costType))
                costTypesToAdd.push(costType);

            if (costTypesInUse.includes(costType) && ! costTypesInSelectedList.includes(costType))
                costTypesToRemove.push(costType);
        });

        costTypesToAdd.forEach(costType => {
            this.costItemAdd(costType);
            // emit the results of the adds in case anyone is interested
            //if (this.costItemAdded)
            //    this.costItemAdded.emit(costType);
         });

        // TODO: add warning?
        costTypesToRemove.forEach(costType => {
            this.costItemRemove(costType);
            // emit the results of the adds in case anyone is interested
            //if (this.costItemRemoved)
            //    this.costItemRemoved.emit(costType);
        });
     
    }

    costItemAdd(costType: CostType) {
        const costCenters = this.costCentersOrNotArray();
    
        if ( ! this.itemService) {
            this.updateOnCostItemAdd(costType, costCenters);
        } else {
            // send all the updates in one go.  The service should return success when it has saved everything successfully
            const patch = new JsonPatch();
            costCenters.forEach(costCenter => {
                // the service expects a dotted path to the fields that have changed
                const costPath = FieldUtils.composeCostPath(costType, costCenter);
                const costs = {};
                if (costType)
                    costs[nameof<CostDto>("costTypeId")] = costType.id;
                
                if (costCenter)
                    costs[nameof<CostDto>("costCenterId")] = costCenter.id;
    
                patch.add(costPath, costs);
            });

            this.itemService.update(this.item.id, patch).subscribe(nullReturned => {
                //console.log("itemService patch succeeded: " + JSON.stringify(patch));
                this.updateOnCostItemAdd(costType, costCenters);
            },
            error => {
                // TODO: show error state
                console.log("itemService patch failed: " + error);
                console.log("     Patch data: " + JSON.stringify(patch));
            });
        }
    }

    updateOnCostItemAdd(costType: CostType, costCenters: CostCenter[]) {
        costCenters.forEach(costCenter => {
            const costItem = new CostItem();
            costItem.costType = costType;
            costItem.costCenter = costCenter;
            const costKey = FieldUtils.composeCostKey(costType, costCenter);
            if ( ! this.itemRow.item.costs)
                this.itemRow.item.costs = {};
            
            this.itemRow.item.costs[costKey] = costItem;
        });

        this.itemRow.loadItemRowCostItems();            
        this.itemRow.itemUpdated();
        // Send it to CL for last modified
        this.emitFieldChanged(ItemFieldNames.costTypes);
    }

    costItemRemove(costType: CostType) {
        const costCenters = this.costCentersOrNotArray();

        if ( ! this.itemService) {
            this.updateForRemove(costType, costCenters);
        } else {
            const patch = new JsonPatch();
            costCenters.forEach(costCenter => {
                const costPath = FieldUtils.composeCostPath(costType, costCenter);
                let replaceWithEmptyInsteadOfRemove = true;
                if (replaceWithEmptyInsteadOfRemove) {
                    const costItem = {};
                    costItem[nameof<CostDto>("costTypeId")] = "";
                    
                    patch.replace(costPath, costItem);
                } else {

                    patch.remove(costPath);
                }
            });
    
            this.itemService.update(this.item.id, patch).subscribe(nullReturned => {
                //console.log("itemService patch succeeded: " + JSON.stringify(patch));
                this.updateForRemove(costType, costCenters);
            },
            error => {
                // TODO: show error state
                console.log("itemService patch failed: " + error);
                console.log("     Patch data: " + JSON.stringify(patch));
            });
        }
    }

    updateForRemove(costType: CostType, costCenters: CostCenter[]) {
        costCenters.forEach(costCenter => {
            const costKey = FieldUtils.composeCostKey(costType, costCenter);
            const costs = this.item.costs; 
            delete(this.item.costs[costKey]);
        });
        
        this.itemRow.loadItemRowCostItems();
        this.itemRow.itemUpdated();
        // Send it to CL for last modified
        this.emitFieldChanged(ItemFieldNames.costTypes);   
    }

    costCentersOrNotArray() {
        let costCenters = this.itemRow.collections.costCenters;

        if ( ! this.itemRow.collections.costCenters || this.itemRow.collections.costCenters.length === 0)
            costCenters = [undefined];

        return costCenters;
    }

    setupFormulaLogic(formulaLogic: DataEntryLogic) {
        if (formulaLogic && formulaLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            formulaLogic.comboBoxSelectedId = "1"; //this.item.formulaId;
            formulaLogic.comboBoxSource = this.itemRow.collections.formulas;
            formulaLogic.disabled = true;
        }
    }

    // TODO: move this elsewhere
    defaultValueFromDataType(dataType: DataType) : any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        } else if (dataType === DataType.Object) {
            result = undefined;
        }

        return result;
    }
/*
    private irsSub: Subscription;

    private onRowCollapsed(itemRow: ItemRow) {
        if (itemRow && this.itemRow && itemRow === this.itemRow){
            this.initFromInputs();
            this.itemRowService.clearCollapsedRow();
        }
    }
*/
}

interface ColumnInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: string;
    width: string;
    format: string;
    dataEntryMode: DataEntryMode;
    rules?: TextInputRules;
    required?: boolean;
}

class ItemFormRowColumns {
    // Must match ItemsContainerComponent's column widths!
    static columnInfosDefaults: ColumnInfo[] = [
        //{ fieldDisplayName: "id", fieldName: "id", dataType: DataType.String, format: "", align: "left", width: "150", dataEntryMode: DataEntryMode.TextInput },
        { fieldDisplayName: "Code", fieldName: "code", "dataType": DataType.String, format: "", align: "left", width: "12%", "dataEntryMode": DataEntryMode.TextInput, rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength), required: true },//150
        { fieldDisplayName: "Description", fieldName: "description", dataType: DataType.String, format: "", align: "left", width: "38%", dataEntryMode: DataEntryMode.TextInput, rules: new TextInputRules(ItemDto.constraints.description.minLength, ItemDto.constraints.description.maxLength) }, //500
        { fieldDisplayName: "Unit", fieldName: ItemFieldNames.takeOffUnit, dataType: DataType.String, format: "", align: "center", width: "12%", "dataEntryMode": DataEntryMode.AutoComplete, rules: new TextInputRules(ItemDto.constraints.takeOffUnit.minLength, ItemDto.constraints.takeOffUnit.maxLength) },
        { fieldDisplayName: "Formula", fieldName: "formulaId", dataType: DataType.Number, format: "", align: "left", width: "19%", "dataEntryMode": DataEntryMode.ComboBox },//250
        /* will use the "costTypes" as  fieldname for costTypes, it is not a real field on the estimateItem */
        { fieldDisplayName: "Cost Types", fieldName: ItemFieldNames.costTypes, dataType: DataType.Object, format: "", align: "left", width: "19%", "dataEntryMode": DataEntryMode.CheckboxComboBox },
        ];
    

    //static columnInfos: Map<string, object>;
    static getColumnInfo(): ColumnInfo[] {
        // TODO: get these from somewhere else

        //if ( ! this.itemColumnInfos)
            return ItemFormRowColumns.columnInfosDefaults;
/*
        const columnInfosSubSet = [];
        this.itemColumnInfos.forEach(ici => {
            const match = ItemFormItemRowComponent.columnInfosDefaults.firstOrDefault(ci => ci.fieldName === ici.fieldName);
            if (match) {
                const copy = {fieldDisplayName: match.fieldDisplayName, width: match.width};
                Object.assign(copy, match);
                if (ici.fieldDisplayName != undefined)
                    copy.fieldDisplayName = ici.fieldDisplayName;
                if (ici.width != undefined && typeof ici.width === "number")
                    copy.width = ici.width;
                
                columnInfosSubSet.push(copy); 
            }
        })

        return columnInfosSubSet;
*/
    }    
}