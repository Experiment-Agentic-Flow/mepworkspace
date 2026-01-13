import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges } from "@angular/core";
import { Observable, Subscription, combineLatest } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { DataTypeUtils } from "@hcworkspace/ecui/utils-common";
import { DataType, ValueToText } from '@hcworkspace/ecui/utils-common-model';
import { AdjustmentMethod, ConversionUnitKey, CostType } from "@hcworkspace/ecui/shared/cost-types/model";
import { CostLibraryItemService, ItemDto, Item as CLItem, Cost as CLCostItem } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { CostCategory } from "@hcworkspace/ecui/shared/cost-types/model";
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { RecalcOnChanges } from "./recalc-on-changes";
import { TranslocoService } from '@jsverse/transloco';
import { CostItem as EstimateCostItem, CostItemValueToTextMaps } from "libs/ecui/shared/estimates/feature/src/lib/data/CostItem";
import { EstimateItem } from "libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem";
import { DataEntryLogic, DataEntryInfo } from '../data-entry/data-entry-logic';
import { TextInputLogicMode } from  "@hcworkspace/ecui/ui-common";
import { TextInputRules } from "@hcworkspace/ecui/utils-common";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { DataEntryMode } from '@hcworkspace/ecui/utils-common-model';
import { TranslationLanguageChanged, TrackableChangeUpdate } from "@hcworkspace/ecui/utils-common";
import { SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService } from "@hcworkspace/ecui/ui-common";
import { Item, ItemRow, ItemUpdate, RecalcedChanges } from "@hcworkspace/ecui/shared/cost-library/feature";
import { LabEqCrewDto, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { ChooseCrewResult } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
    selector: "item-form-cost-row",
    templateUrl: "./item-form-cost-row.component.html",
    styleUrls: [
        "./item-form-cost-row.component.css"
    ],
  standalone: false
})
export class ItemFormCostRowComponent implements OnChanges, OnDestroy {
    static selectCrewButtonFieldName = "SelectCrew";

    @Input() item: Item; // do not use!  Use itemRow.item
    @Input() costItem: CLCostItem;
    @Input() itemRow: ItemRow;
    @Input() jobCostCategoryWbsItems: { id: string, name: string }[];
    @Input() updated$: Observable<ItemUpdate<CLCostItem>>;
    @Input() crewUpdated$: Observable<{id: string, result: ChooseCrewResult}>;
    @Input() isEstimateItem = false; //to format estimate dialog styles
    @Output() fieldChanged = new EventEmitter<object>();
    @Output() showChooseDialog = new EventEmitter<{id: string, code: string}>();

    
    public costType: CostType;

    public columnInfos: any[];
    public includeJcc = true;
    public featureEnableRateTables = false;
    public dataEntryLogics: DataEntryLogic[];
    public dataEntryLogicBlocks: DataEntryLogic[][];
    public label: string;
    public iconName: string;
    public prodUnits:  {id: string, name: string}[];
    private _updatedSubscription: Subscription;
    private translationLanguageChanged: TranslationLanguageChanged;
    
    constructor(public itemService: CostLibraryItemService,
        private readonly translation: TranslocoService,
        private readonly _snackbarService: SnackbarService,
        private readonly featureFlagsApi: FeatureFlagsApi) {
        this.prodUnits = [{ id: ConversionUnitKey.TimePerQty, name: "Time/Qty" },
        { id: ConversionUnitKey.QtyPerTime, name: "Qty/Time" }];
        this.label = "";
        this.iconName = "";
        this.columnInfos = [];
        this.dataEntryLogics = [];
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

        combineLatest([
            this.featureFlagsApi.flagsLoaded$,
            this.featureFlagsApi.featureFlagData$
        ]).pipe(takeUntilDestroyed()).subscribe(([flagsLoaded, data]) => {
            if (flagsLoaded && data) {
                this.featureEnableRateTables = data.Twine_LaborRateTables ?? false;
            }
        });
    }

    languageChanged() {
        ItemFormCostRowColumns.languageChanged(this.translation);
        if (this.itemRow)  {
            this.columnInfos = ItemFormCostRowColumns.getColumnInfosForCostType(this.translation, this.costType, this.itemRow, this.featureEnableRateTables);

            this.dataEntryLogics.forEach(del => {
                const ci = this.columnInfos.find(ci => ci.fieldName == del.dataEntryInfo.fieldName);
                if (ci)
                    del.dataEntryInfo.fieldDisplayName = ci.fieldDisplayName;
            });
        }

        this.prodUnits[0].name = this.translation.translate("productivityUnit.timeOverQuantity");
        this.prodUnits[1].name = this.translation.translate("productivityUnit.quantityOverTime");

    }


    ngOnChanges(changes: SimpleChanges) {
      const keys = Object.keys(changes);
        if (keys.some(key => key === FieldPath.nameof<ItemFormCostRowComponent>("item") || key === FieldPath.nameof<ItemFormCostRowComponent>("costItem")))
            this.initFromInputs();

        if (this.costItem && keys.some(key => key === FieldPath.nameof<ItemFormCostRowComponent>("updated$")))
            this.initFromUpdated();

        if (this.costItem && keys.some(key => key === FieldPath.nameof<ItemFormCostRowComponent>("crewUpdated$")))
            this.assignChosenCrew();
    }

    ngOnDestroy() {
        this.unsubscribeUpdated();
        this.translationLanguageChanged.destroy();
    }

    unsubscribeUpdated() {
        // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in
        if (this._updatedSubscription) {
            this._updatedSubscription.unsubscribe();
            this._updatedSubscription = undefined;
        }
    }

    initFromUpdated() {
        let updated$ = this.updated$;
        this.unsubscribeUpdated();

        if (!updated$)
            updated$ = this.itemRow.costItemUpdated$ as Observable<ItemUpdate<CLCostItem>>;

        if (!updated$)
          return;

        this._updatedSubscription = updated$.subscribe(update => {
            if (update.item === this.costItem) {
                this.dataEntryLogics.forEach(logic => {
                    let fieldName = update.fieldName;  
                    if (fieldName == FieldPath.nameof<EstimateCostItem>("conversionAdjusted") && this.costItem.costType.hasHours)
                        fieldName = FieldPath.nameof<EstimateCostItem>("conversionAdjustedByUnit");

                    if ( ! fieldName || fieldName === logic.dataEntryInfo.fieldName)
                        logic.update(this.costItem[logic.dataEntryInfo.fieldName]);
                });

                if (update.fieldName === CLItem.KeyCostCenterId) {
                    this.setLabel();
                    this.updateIdForLogics();
                }
            }
        },
        error => {
            console.log(error);
        });
    }

    private setLabel() {
        this.label = this.costType.name;
        if (this.costItem && this.costItem.costCenter)
            this.label += " (" + this.costItem.costCenter.name + ")";
    }

    private updateIdForLogics() {
        this.dataEntryLogics.forEach(logic => {
            logic.id = this.generateElementId(logic.dataEntryInfo.fieldName);
        });
    }

    // for multiple rows of data in a block, so we can control "line-breaks"
    nextDataLogicBlock(costItem: CLCostItem | EstimateCostItem, fieldName: string): boolean {
        if (costItem instanceof EstimateCostItem) {
            if (fieldName === EstimateCostItem.nameof("unitCost"))
                return true;
            
            if (fieldName === EstimateCostItem.nameof("rate")) {
                let costCategory = costItem.costType.costCategory;
                if (costCategory === CostCategory.Labor || costCategory === CostCategory.Equipment) {
                    return true;
                }
            }
        }

      return false;
    }

    initFromInputs() {
        let blockIndex = 0;
        this.dataEntryLogicBlocks = [];
        this.dataEntryLogicBlocks[blockIndex] = [];
        this.includeJcc = this.jobCostCategoryWbsItems && this.jobCostCategoryWbsItems.length > 0;
        this.dataEntryLogics.clear();

        if (this.costItem) {
            this.costType = this.costItem.costType;
            //this.costCenter = this.costItem.costCenter;

            this.columnInfos = ItemFormCostRowColumns.getColumnInfosForCostType(this.translation, this.costType, this.itemRow, this.featureEnableRateTables);
            //this.hasProductivity = this.costTypeHasProductivity(this.costType);

            this.setLabel();
            this.iconName = this.costType.iconName;

            const entries: DataEntryInfo[] = [];
            //const formatExtras = ":S-:Z+"; // no seps, show 0
            //const formatExtras = ":S+:Z+"; // show seps, show 0
            const formatExtras = ":S+:Z-"; // show seps, no 0
            this.columnInfos.forEach(columnInfo => {
                const entry = new DataEntryInfo(columnInfo.dataEntryMode, columnInfo.fieldName, columnInfo.dataType, columnInfo.fieldDisplayName, columnInfo.width, columnInfo.align, columnInfo.format + formatExtras, columnInfo.rules,
                    columnInfo.isReadOnly, columnInfo.valueToTextMap);
                    entry.dataTestField = "edit-item-cost-" + columnInfo.fieldName;
                entries.push(entry);
            });

            // create the DataEntryLogic from each of the entries that describe a control
            entries.forEach(entry => {
                const elementId = this.generateElementId(entry.fieldName);
                const isJcc = FieldPath.nameof<CLCostItem>("jobCostCategory") === entry.fieldName;
                let addThisColumn = isJcc ? this.includeJcc : true; // we won't show JCC  combos if the user has no jcc defined
                const isCode = entry.fieldName === FieldPath.nameof<EstimateCostItem>("code");
                const isLabEqDatabaseName = entry.fieldName === FieldPath.nameof<EstimateCostItem>("labEqDatabaseName");
                const isLabEqRateTableName = entry.fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableName");
                const isLabEqRateTableColumnName = entry.fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableColumnName");
                const isLabEqField = isCode || isLabEqDatabaseName || isLabEqRateTableName || isLabEqRateTableColumnName;

                if (isLabEqField) {
                    const costCategory = this.costItem.costType.costCategory; 
    
                    if (!(costCategory === CostCategory.Labor || costCategory === CostCategory.Equipment)) {
                        addThisColumn = false;
                    }
                }

                if (addThisColumn) {
                    let value = FieldUtils.getFieldValue(this.costItem, entry.fieldName);

                    if (value == undefined) {
                        value = DataTypeUtils.defaultValueFromDataType(entry.dataType);
                    }
                    if (entry.fieldName === FieldPath.nameof<CLCostItem>("unit")) {
                        if (this.itemRow.collections.units && this.costItem.unit) {
                            const unit = this.itemRow.collections.units.find(f => f.code === this.costItem.unit);
                            if (!unit) {
                                value = '';
                                this.costItem.unit = undefined;
                                this.valueChanged(elementId, entry.fieldName, entry.dataType, undefined);
                            }
                        }
                    }

                    const logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);
                    if (logic.dataEntryInfo.dataEntryMode === DataEntryMode.Button && logic.dataEntryInfo.fieldName === ItemFormCostRowComponent.selectCrewButtonFieldName){
                        logic.dataChanged = (id: string, fieldName: string, dataType: DataType, value: any) => { 
                          this.emitShowCrewSelectionModal(id,this.costItem.code);
                        };
                    }
                    logic.errorStateChanged = this.errorStateChanged;
                    logic.noBorder = false;

                    if (logic.textInputLogic && logic.textInputLogic.logicMode === TextInputLogicMode.FloatingPoint)
                        logic.textInputLogic.completeEditAfterMillisecondDelay = 750;

                    if (isJcc) {
                        this.setupJobCostCategory(logic);
                    } else if (entry.fieldName === FieldPath.nameof<CLCostItem>("unit")) {
                        logic.setUpUnitAutoComplete(this.itemRow.collections.units);
                    } else if (entry.fieldName === FieldPath.nameof<CLCostItem>("conversionUnit")) {
                      this.setUpProdUnits(logic);
                    } else if (entry.fieldName === FieldPath.nameof<EstimateCostItem>("costAdjustmentMethod")) {
                      this.setUpAdjustmentMethods(logic);
                    } else if (isCode) {
                      this.setUpLabEqRateTableAutoCompletes(logic);
                    } else if (isLabEqDatabaseName) {
                      this.setUpLabEqRateTableAutoCompletes(logic);
                    } else if (isLabEqRateTableName) {
                      this.setUpLabEqRateTableAutoCompletes(logic);
                    } else if (isLabEqRateTableColumnName) {
                      this.setUpLabEqRateTableAutoCompletes(logic);
                    }
                  
                    // we are definitly not showing placeholders anymore.  It is just cluttered looking.  Tim agrees.
                    logic.showPlaceHolders = false;
                    this.dataEntryLogics.push(logic);
                    if (this.nextDataLogicBlock(this.costItem, entry.fieldName)) {
                      ++blockIndex;
                      this.dataEntryLogicBlocks[blockIndex] = [];                      
                    }

                    this.dataEntryLogicBlocks[blockIndex].push(logic);

                    logic.isNewItemFunc = () => this.itemRow.isNewRow;

                }
            });
        }
    }

    // this will setup a specific autocomplete for the labEq rate table
    // if no logic is passed in, it will setup all the labEq autocompletes
    setUpLabEqRateTableAutoCompletes(logic?: DataEntryLogic) {
        // Only labor cost types require LabEq autocomplete wiring.
        if (this.costItem.costType.costCategory !== CostCategory.Labor) {
            return;
        }

        const estimateCostItem = this.costItem as unknown as EstimateCostItem;
        const labEqDatabaseId = estimateCostItem.labEqDatabaseId;
        const labEqRateTableName = estimateCostItem.labEqRateTableName;

        if (!logic || logic.dataEntryInfo.fieldName === FieldPath.nameof<EstimateCostItem>("labEqDatabaseName")) {
          const databaseLogic = logic ?? this.dataEntryLogics.find(entry => entry.dataEntryInfo.fieldName === EstimateCostItem.nameof("labEqDatabaseName"));
          const labEqDatabases = this.itemRow.collections.labEqDbs.filter(db => db.type === LabEqType.Labor);
          databaseLogic.setUpLabEqDatabases(labEqDatabases);
        }

        if (!logic || logic.dataEntryInfo.fieldName === FieldPath.nameof<EstimateCostItem>("code")) {
                        const codeLogic = logic ?? this.dataEntryLogics.find(entry => entry.dataEntryInfo.fieldName === EstimateCostItem.nameof("code"));
                        const crewsOrFleetsThisDb = labEqDatabaseId
                            ? this.itemRow.collections.labEqCrews.filter(cf => cf.databaseId === labEqDatabaseId)
                            : [];
            
            // allow user to assign a blank crew, that is to say to remove the crew
            const blankCrew = new LabEqCrewDto();
            
            codeLogic.setUpCrews([blankCrew, ...crewsOrFleetsThisDb]);
        }

        const rateTablesThisDb = labEqDatabaseId
            ? this.itemRow.collections.labEqLaborRateTables.filter(rt => rt.databaseId === labEqDatabaseId)
            : [];

        if (!logic || logic.dataEntryInfo.fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableName")) {
            const labEqRateTableNameLogic = logic ?? this.dataEntryLogics.find(entry => entry.dataEntryInfo.fieldName === EstimateCostItem.nameof("labEqRateTableName"));
            labEqRateTableNameLogic.setUpLabEqRateTables(rateTablesThisDb);
        }

        if (!logic || logic.dataEntryInfo.fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableColumnName")) {
            const labEqRateTableColumnNameLogic = logic ?? this.dataEntryLogics.find(entry => entry.dataEntryInfo.fieldName === EstimateCostItem.nameof("labEqRateTableColumnName"));
            const rateTable = rateTablesThisDb.find(rt => rt.name == labEqRateTableName);

            labEqRateTableColumnNameLogic.setUpLabEqRateTableColumns(rateTable ? rateTable.baseRateColumns : []);
        }
    }

    private isLabEqFieldName(fieldName: string) {
      return fieldName === FieldPath.nameof<EstimateCostItem>("labEqDatabaseName") ||
          fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableName") ||
          fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableColumnName") ||
          fieldName === FieldPath.nameof<EstimateCostItem>("code");
    }

     // the callback function for handling changes
     private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        const costLibraryItem = this.itemRow.item instanceof CLItem;

        // is unit is a produnit, then newValue is id of combobox entries
        // TODO: DVR finish this
        if (fieldName === FieldPath.nameof<EstimateCostItem>("conversionUnit")) {
            const match = this.prodUnits.find(u => u.id === newValue);
            if (match)
                 newValue = match.id;
        } else if (fieldName === FieldPath.nameof<EstimateCostItem>("costAdjustmentMethod")) {
          if (typeof newValue === "string") {
               newValue = parseInt(newValue);
          }
        } else {
          const isLabEqDatabaseName = fieldName === FieldPath.nameof<EstimateCostItem>("labEqDatabaseName");
          const isLabEqRateTableName = fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableName");
          const isLabEqRateTableColumnName = fieldName === FieldPath.nameof<EstimateCostItem>("labEqRateTableColumnName");
          const isLabEqField = isLabEqDatabaseName || isLabEqRateTableName || isLabEqRateTableColumnName;
          if (isLabEqField && typeof(newValue) === "object")
            newValue = newValue["name"];
          else if (fieldName === FieldPath.nameof<EstimateCostItem>("code") && typeof(newValue) === "object")
            newValue = newValue["code"];
        }

        let oldValue = FieldUtils.getFieldValue(this.costItem, fieldName);
        if (oldValue == undefined)
            oldValue = DataTypeUtils.defaultValueFromDataType(dataType);

        if (oldValue !== newValue) {
            let trackableChangeUpdate: TrackableChangeUpdate;
            let changedUiFields: object = {} ;
            if (costLibraryItem) {
                trackableChangeUpdate = RecalcOnChanges.recalcCostItem(this.costItem, fieldName, newValue);

                // OK, we have a slightly annoying thing with getter/seeter properties, because those are not
                // the properties we can send to the service, we have to convert them to 
                // the "real" properties:
                const conversionChange = RecalcOnChanges.conversionFieldChange(this.costItem, fieldName, newValue);        
                
                if (conversionChange) {
                  fieldName = conversionChange.fieldName;
                  newValue = conversionChange.value;
                  Object.assign(changedUiFields, conversionChange.changedUiFields);
                }
                
                const patch = this.createJsonPatch(fieldName, newValue, trackableChangeUpdate.toValues);

                this.itemService.update<CLCostItem>(this.itemRow.item.id, patch).subscribe(
                    _ => {
                        this.itemServiceUpdateSuccess(fieldName, newValue, trackableChangeUpdate, changedUiFields);
                },
                    error => {
                        this.itemServiceUpdateError(error, patch, fieldName, newValue, trackableChangeUpdate.toValues);
                        if (error) {
                            this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.updatingItem'), SnackbarEntryActionType.None, SnackbarEntryMessageType.Error);
                        }
                    }
                );
            } else {
                const estimateItem = this.item as EstimateItem;
                const fieldNameCostItem = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), this.costType.code, fieldName);

                // recalcOnFieldChange assumes that the new value has been set.  Need to figure out a better way...
                FieldUtils.setFieldValue(this.costItem, fieldName, newValue);
                trackableChangeUpdate = EstimateItem.recalcOnFieldChange(estimateItem, fieldNameCostItem, oldValue, newValue);
                if (this.fieldChanged) {
                    const recalcChanges: RecalcedChanges = { fieldName: fieldName, values: trackableChangeUpdate.toValues};
                    if (fieldName === FieldPath.nameof<EstimateCostItem>("conversionUnit"))
                      recalcChanges.fieldName = FieldPath.nameof<EstimateCostItem>("flags");
                    
                    if (this.isLabEqFieldName(fieldName) && this.featureEnableRateTables) {
                      this.setUpLabEqRateTableAutoCompletes();
                    }

                    this.fieldChanged.emit(recalcChanges);
                }
            }

            this.clearFieldErrors([...Object.keys(trackableChangeUpdate.toValues), ...Object.keys(changedUiFields)]);
        }
    }

    // Snackbar stuff
    public showSnackbar(
        messageId: string,
        actionType: SnackbarEntryActionType,
        messageType : SnackbarEntryMessageType
    ) {
        this._snackbarService.show('Cost Library', messageType, messageId, actionType);
    }
    

    itemServiceUpdateSuccess(fieldName: string, newValue: any, trackableChangeUpdate: TrackableChangeUpdate, changedUiFields: object){
        FieldUtils.setFieldValue(this.costItem, fieldName, newValue);

       // we still tell the parent of this component about change in case it is interested (and it is)
       const values = {};
       values[fieldName] = newValue;

       Object.keys(trackableChangeUpdate.toValues).forEach(key => {
          const newValueRecalc = trackableChangeUpdate.toValues[key];
          FieldUtils.setFieldValue(this.costItem, key, newValueRecalc);
          values[key] = newValueRecalc;
       });

        if (this.fieldChanged) {
            const recalcChanges: RecalcedChanges = { fieldName: fieldName, values: values };
            Object.assign(recalcChanges.values, changedUiFields);
            this.fieldChanged.emit(recalcChanges);
        }
    }

    itemServiceUpdateError(error: any, patch: JsonPatch, fieldName: string, newValue: any, changes: object){
      
    }

    clearFieldErrors(keys: string[]) {
        // clear any errors
        keys.forEach(key => {
          const logic = this.dataEntryLogics.find(del => del.dataEntryInfo.fieldName === key);
          if (logic && logic.textInputLogic?.errorCode === 'fieldMustBeNumeric') {
            if (this.errorStateChanged) {
                this.errorStateChanged(logic.id, false);
            }
            logic.textInputLogic.clearError();
          }
       });

    }

    createJsonPatch(fieldName: string, newValue: any, changes: object): JsonPatch {
        const patch = new JsonPatch();
        // new code to call the service
        const costPath = CostType.composeCostPath(this.costType, this.costItem.costCenter, fieldName);

        // TODO: Double check any missing props
        patch.replace(costPath, newValue);

        // TODO: remove this once we have SignalR or whatever working - service should do this recalc as well and
        // send the changes.  Important to send service only user-instigated changes (not recalc changes) so we can correctly
        // record history

        Object.keys(changes).forEach(key => {
            const newValueRecalc = changes[key];
            const costPath = CostType.composeCostPath(this.costType, this.costItem.costCenter, key);
            patch.replace(costPath, newValueRecalc);
        });

        return patch;
    }

    private errorStateChanged = (elementId: string, inErrorState: boolean) => {
      const alreadyThere = this.itemRow.errorIds.some(id => id === elementId);
      if (alreadyThere && inErrorState)
          return;

      if (!alreadyThere && !inErrorState)
          return;

      if (inErrorState) {
          this.itemRow.errorIds.push(elementId);
      } else {
          this.itemRow.errorIds.remove(elementId);
      }
  }

    get costLabelId(): string {
        return this.generateElementId("COSTLABEL");
    }

    // this is handy also for unit testing
    public generateElementId(fieldName: string): string {
        let id = "";

        if (this.itemRow.item)
            id = this.itemRow.item.id;

        let appendCostCenterName = "";
        if (this.costItem.costCenter)
            appendCostCenterName = "_" + this.costItem.costCenter.name;

        return `item:${id}:cost:${this.costType.code}${appendCostCenterName}:${fieldName}`;
    }

    setUpProdUnits(puLogic: DataEntryLogic) {
        if (puLogic && puLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            puLogic.comboBoxSource = this.prodUnits;
            puLogic.comboBoxSelectedId = this.getProdUnitId(this.costItem);
        }
    }

    setUpAdjustmentMethods(logic: DataEntryLogic) {
      const costItem: EstimateCostItem = this.costItem as unknown as EstimateCostItem;
      if (logic && logic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
        // Map enum values to combo box items with translated text
        logic.comboBoxSource = CostItemValueToTextMaps.adjustmentMethod.map((vtt: ValueToText) => ({
          id: vtt.value.toString(),
          name: this.translation.translate(vtt.translationKey)
        }));
        logic.comboBoxSelectedId = costItem?.costAdjustmentMethod ? costItem.costAdjustmentMethod.toString() : AdjustmentMethod.Multiply.toString();
      }
  }

    getProdUnitId(costItem: CLCostItem | EstimateCostItem): string {
      const inverted = costItem.conversionByUnitIsInverted;
      return inverted ? this.prodUnits[1].id : this.prodUnits[0].id;
    }

    setupJobCostCategory(jccLogic: DataEntryLogic) {
        if (jccLogic && jccLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            // jccLogic.comboBoxSelectedId = this.costItem.jobCostCategoryId;
            jccLogic.comboBoxSelectedId = this.costItem.jobCostCategory ? this.costItem.jobCostCategory.id : "";
            jccLogic.comboBoxSource = this.jobCostCategoryWbsItems;
        }
    }

    emitShowCrewSelectionModal(id: string, code: string){
        this.showChooseDialog.emit({id: id, code: code});
    }

    assignChosenCrew(){
        this.crewUpdated$.subscribe(value => {
        //for Costitems with cost centers, only the first item is getting updated everytime. So stored the selected Item Id to differentitate
        let selectedCostItemId = value.id;
        let costItem: CLCostItem;
        let hasCostCenter = false;
        let costCenterName = '';
        if(selectedCostItemId){
            costCenterName = this.getCostCenterNameFromId(selectedCostItemId);
            if(costCenterName.length > 0){
                hasCostCenter = true;
                let costItems = [...this.itemRow.costItems] as any;
                costItem = costItems.find(ci => ci.costCenter?.name === costCenterName);
            }
        }
        if((!hasCostCenter && !this.costItem.costCenter) || this.costItem == costItem){
            let crewDataEntryLogic = this.dataEntryLogics.find(logic=> logic.dataEntryInfo.fieldDisplayName === "Crew");
            let rateDataEntryLogic = this.dataEntryLogics.find(logic=> logic.dataEntryInfo.fieldName === "rate");
    
            const crewElementId = this.generateElementId(crewDataEntryLogic?.dataEntryInfo.fieldName);
            const rateElementId = this.generateElementId(rateDataEntryLogic?.dataEntryInfo.fieldName);
            
            if (value.result.crewCode) {
                this.valueChanged(crewElementId, crewDataEntryLogic?.dataEntryInfo.fieldName, crewDataEntryLogic?.dataEntryInfo.dataType, value.result.crewCode);
                this.valueChanged(rateElementId, rateDataEntryLogic?.dataEntryInfo.fieldName, rateDataEntryLogic?.dataEntryInfo.dataType, value.result.rate);
                this.updateDataLogics(crewDataEntryLogic?.dataEntryInfo.fieldName, value.result.crewCode);
                this.updateDataLogics(rateDataEntryLogic?.dataEntryInfo.fieldName, value.result.rate);
            }
            else {
                this.valueChanged(crewElementId, crewDataEntryLogic?.dataEntryInfo.fieldName, crewDataEntryLogic?.dataEntryInfo.dataType, '');
                this.valueChanged(rateElementId, rateDataEntryLogic?.dataEntryInfo.fieldName, rateDataEntryLogic?.dataEntryInfo.dataType, value.result.rate);
                this.updateDataLogics(crewDataEntryLogic?.dataEntryInfo.fieldName, '');
                this.updateDataLogics(rateDataEntryLogic?.dataEntryInfo.fieldName, value.result.rate);
            }
        }
        
    });
    }

    updateDataLogics(fieldNameValue, value) {
        this.dataEntryLogics.forEach(logic => {
            if (!fieldNameValue || fieldNameValue === logic.dataEntryInfo.fieldName)
                logic.update(value);
        });
    }

    getCostCenterNameFromId(selectedCostItemId: string): string{
        let idParts = selectedCostItemId.split(":");
        let costCenterName = '';
        if (idParts.length > 3 && idParts[3].includes("_") ) {
            let costTypeWithCC = idParts[3].split("_");
            costCenterName = costTypeWithCC[1];
        }
        return costCenterName;
    }
}

// this caches the columsn that get build by costtype so we don't have to do it every time
export class ItemFormCostRowColumns {
    static adjustmentMethodValueToTextMaps = CostItemValueToTextMaps.adjustmentMethod.map(vtt => new ValueToText(vtt.value, vtt.text, vtt.translationKey));

    // order appropriate for CL material
    static genericColInfosCostLibMat = [
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversion"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete, rules: new TextInputRules(ItemDto.constraints.takeoffUnit.minLength, ItemDto.constraints.takeoffUnit.maxLength) },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("quantityAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    static genericColInfosCostLib = [
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionByUnit"), "dataType": DataType.Number, "format": "V8", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionUnit"), "dataType": DataType.String, format: "", align: "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("rate"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, align: "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unitCost"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    // order appropriate for the CL rest
    static genericColInfosCostLibLabor = [
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionByUnit"), "dataType": DataType.Number, "format": "V8", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionUnit"), "dataType": DataType.String, format: "", align: "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("code"), "dataType": DataType.String, format: "", align: "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput, "isReadOnly" : true },
        { "fieldDisplayName": "", "fieldName": ItemFormCostRowComponent.selectCrewButtonFieldName, align: "right", "width": 150, "height": 37, "dataEntryMode": DataEntryMode.Button },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("rate"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, align: "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unitCost"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    // order appropriate for the CL equipment
    static genericColInfosCostLibEquipment = [
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionByUnit"), "dataType": DataType.Number, "format": "V8", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionUnit"), "dataType": DataType.String, format: "", align: "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("code"), "dataType": DataType.String, format: "", align: "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput, "isReadOnly" : true },
        // When we implement Equipment pieces, fleets and rate tables, we will need this button, so commenting it out for now. See MEPTW-5792
        //{ "fieldDisplayName": "", "fieldName": ItemFormCostRowComponent.selectCrewButtonFieldName, align: "right", "width": 150, "height": 37, "dataEntryMode": DataEntryMode.Button },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("rate"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, align: "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unitCost"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    // Generic fields for Equipment cost item
    static genericColInfosEstEquipment = [
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionByUnit"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionUnit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantity"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjustment"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionAdjustedByUnit"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjusted"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("code"), "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("labEqDatabaseName"), "dataType": DataType.String, "align": "left", "width": 250, "dataEntryMode": DataEntryMode.AutoComplete },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("labEqRateTableName"), "dataType": DataType.String, "align": "left", "width": 250, "dataEntryMode": DataEntryMode.AutoComplete },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("labEqRateTableColumnName"), "dataType": DataType.String, "align": "left", "width": 250, "dataEntryMode": DataEntryMode.AutoComplete },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("total"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustmentMethod"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.ComboBox, valueToTextMap: ItemFormCostRowColumns.adjustmentMethodValueToTextMaps },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustment"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rateAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCostAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("totalAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
    ];

    // order appropriate for estimate material
    static genericColInfosEstMat = [
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversion"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete, rules: new TextInputRules(ItemDto.constraints.takeoffUnit.minLength, ItemDto.constraints.takeoffUnit.maxLength) },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantity"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionAdjusted"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjusted"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("total"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustmentMethod"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.ComboBox, valueToTextMap: ItemFormCostRowColumns.adjustmentMethodValueToTextMaps },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rateAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCostAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("totalAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox }
    ];

    // order appropriate for the estimate rest
    static genericColInfosEst = [
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionByUnit"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionUnit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantity"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjustment"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionAdjustedByUnit"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjusted"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("code"), "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("labEqDatabaseName"), "dataType": DataType.String, "align": "left", "width": 250, "dataEntryMode": DataEntryMode.AutoComplete },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("labEqRateTableName"), "dataType": DataType.String, "align": "left", "width": 250, "dataEntryMode": DataEntryMode.AutoComplete },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("labEqRateTableColumnName"), "dataType": DataType.String, "align": "left", "width": 250, "dataEntryMode": DataEntryMode.AutoComplete },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("total"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustmentMethod"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.ComboBox, valueToTextMap: ItemFormCostRowColumns.adjustmentMethodValueToTextMaps },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustment"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rateAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCostAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("totalAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      
      { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
  ];

  static genericColInfosEstLabor = [
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionByUnit"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionUnit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantity"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjustment"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionAdjustedByUnit"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjusted"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("code"), "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("total"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustmentMethod"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.ComboBox, valueToTextMap: ItemFormCostRowColumns.adjustmentMethodValueToTextMaps },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustment"), "dataType": DataType.Number, "format": "V4", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rateAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCostAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("totalAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
  ];

  static mapCostTypesToColumnsCache = new Map<string, any[]>();

  static languageChanged(translation: TranslocoService) {
        ItemFormCostRowColumns.mapCostTypesToColumnsCache = new Map<string, any[]>();

        ItemFormCostRowColumns.genericColInfosCostLibMat.forEach(ci => ci.fieldDisplayName = "");
        ItemFormCostRowColumns.genericColInfosCostLib.forEach(ci => ci.fieldDisplayName = "");
        ItemFormCostRowColumns.genericColInfosEstMat.forEach(ci => ci.fieldDisplayName = "");
        ItemFormCostRowColumns.genericColInfosEst.forEach(ci => ci.fieldDisplayName = "");

        ItemFormCostRowColumns.adjustmentMethodValueToTextMaps.forEach(vtt => vtt.text = translation.translate(vtt.translationKey));
    }

    // this is an idea for how to build the field list based on what is defined in the CostType "DisplayNameXXX fields.
    static getColumnInfosForCostType(translation: TranslocoService, costType: CostType, itemRow: ItemRow, featureEnableRateTables: boolean): any[] {
        const isCostLibrary = itemRow.item instanceof CLItem;
        const columnInfoKey = isCostLibrary ? costType.code + "CostLibrary" : costType.code + "Estimate";
        let columnInfos = ItemFormCostRowColumns.mapCostTypesToColumnsCache.get(columnInfoKey);

        if (columnInfos) {
            return columnInfos;
        }

        let genericColInfos;
        if (itemRow.item instanceof CLItem) {
            ItemFormCostRowColumns.genericColInfosCostLib.forEach(ci => ci.fieldDisplayName = "");
            genericColInfos = ItemFormCostRowColumns.genericColInfosCostLib;
            if (ItemFormCostRowColumns.isMaterialCostType(costType))
                genericColInfos = ItemFormCostRowColumns.genericColInfosCostLibMat;
            else if (ItemFormCostRowColumns.isLaborCostType(costType))
                genericColInfos = ItemFormCostRowColumns.genericColInfosCostLibLabor;
            else if (ItemFormCostRowColumns.isEquipmentCostType(costType))
                genericColInfos = ItemFormCostRowColumns.genericColInfosCostLibEquipment;
          } else {
              genericColInfos = ItemFormCostRowColumns.genericColInfosEst;
              switch (costType.costCategory) {
                    case CostCategory.Labor:
                        //If the feature flag is enabled, show rate table related fields for labor cost type
                        if(featureEnableRateTables) {
                            genericColInfos = ItemFormCostRowColumns.genericColInfosEst;
                        } else {
                            genericColInfos = ItemFormCostRowColumns.genericColInfosEstLabor;
                        }
                        break;
                    case CostCategory.Material:
                        genericColInfos = ItemFormCostRowColumns.genericColInfosEstMat;
                        break;
                    case CostCategory.Equipment:
                        genericColInfos = ItemFormCostRowColumns.genericColInfosEstEquipment;
                        break;
                    default:
                        //Fallback to generic columns
                        genericColInfos = ItemFormCostRowColumns.genericColInfosEst;
                        break;
              }
        }   

        columnInfos = [];
        for (const genericColInfo of genericColInfos) {
            const columnInfo = { fieldDisplayName: ""};
            let fieldName: string = genericColInfo.fieldName;
            
            if (fieldName == FieldPath.nameof<EstimateCostItem>("conversionByUnit"))
              fieldName = FieldPath.nameof<EstimateCostItem>("conversion")
            else if (fieldName == FieldPath.nameof<EstimateCostItem>("conversionAdjustedByUnit"))
              fieldName = FieldPath.nameof<EstimateCostItem>("conversionAdjusted")

            if (genericColInfo.valueToTextMap) {
              const valueToTextMap = genericColInfo.valueToTextMap as ValueToText[];
              valueToTextMap.forEach(vtt => {
                if (vtt.translationKey)
                  vtt.text = translation.translate(vtt.translationKey);
              });
              
            }

            let fieldDisplayName: string = genericColInfo.fieldDisplayName;

            if ( ! fieldDisplayName) {
                const costTypeDisplaysThisField = !!CostType.displayNameFromFieldName(costType, fieldName);
                if (costTypeDisplaysThisField || fieldName === ItemFormCostRowComponent.selectCrewButtonFieldName) {
                    const capitalizeFieldName = FieldUtils.toCapitalized(fieldName);
                    const transLocoKey = "fieldDisplayNames.costType." + costType.costCategory + capitalizeFieldName;

                    fieldDisplayName = translation.translate(transLocoKey);
                }
            }

            if (fieldDisplayName) {
                Object.assign(columnInfo, genericColInfo);
                columnInfo.fieldDisplayName = fieldDisplayName;
                columnInfos.push(columnInfo);
            }
        }

        ItemFormCostRowColumns.mapCostTypesToColumnsCache.set(columnInfoKey, columnInfos);

        return columnInfos;
    }

    // we actually do need to know this so we can show fields in the order that is normal for Material
    static isMaterialCostType(costType: CostType): boolean {
        return costType.costCategory === CostCategory.Material;
    }

    static isLaborCostType(costType: CostType): boolean {
        return costType.costCategory === CostCategory.Labor;
    }

    static isEquipmentCostType(costType: CostType): boolean {
        return costType.costCategory === CostCategory.Equipment;
    }
}


