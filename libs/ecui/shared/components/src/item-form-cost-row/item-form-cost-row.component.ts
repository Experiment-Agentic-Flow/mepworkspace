import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, SimpleChange } from "@angular/core";
import { Wbs as WbsItem } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { Observable, Subscription } from "rxjs";
import { DataType, DataTypeUtils, FlagField } from "@hcworkspace/ecui/utils-common";
import { CostType } from "@hcworkspace/ecui/shared/cost-types/data-access";
import { CostLibraryItemService, ItemDto, Item as CLItem, Cost as CLCostItem, CostTypeFlags } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { RecalcOnChanges } from "./recalc-on-changes";
import { TranslocoService } from '@ngneat/transloco';
import { ConversionUnitKey, CostItem as EstimateCostItem, CostItemFlags } from "libs/ecui/twineui/estimates/feature/src/lib/data/CostItem";
import { EstimateItem } from "libs/ecui/twineui/estimates/feature/src/lib/data/EstimateItem";
import { Item, ItemRow, ItemUpdate, RecalcedChanges } from "@hcworkspace/ecui/shared/cost-library/feature";
import { DataEntryLogic, DataEntryInfo } from "libs/ecui/ui-common/src/lib/components/data-entry/data-entry-logic";
import { TextInputLogicMode } from "libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic";
import { TextInputRules } from "@hcworkspace/ecui/utils-common";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { DataEntryMode } from "@hcworkspace/ecui/utils-common";
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TrackableChangeUpdate } from "@hcworkspace/ecui/ui-common";

@Component({
    // tslint:disable-next-line: component-selector
    selector: "item-form-cost-row",
    templateUrl: "./item-form-cost-row.component.html",
    styleUrls: [
        "./item-form-cost-row.component.css"
    ]
})
export class ItemFormCostRowComponent implements OnChanges, OnDestroy {
    @Input() item: Item; // do not use!  Use itemRow.item
    @Input() costItem: CLCostItem;
    @Input() itemRow: ItemRow;
    @Input() jobCostCategoryWbsItems: WbsItem[];
    @Input() updated$: Observable<ItemUpdate<CLCostItem>>;
    @Input() isEstimateItem = false; //to format estimate dialog styles
    @Output() fieldChanged = new EventEmitter<object>();

    public costType: CostType;

    public columnInfos: any[];// TODO: find a place for ColumnInfo[];
    public includeJcc = true;
    public dataEntryLogics: DataEntryLogic[];
    public label: string;
    public iconName: string;
    //public hasProductivity: boolean;
    public prodUnits:  {id: string, name: string}[];
    private _updatedSubscription: Subscription;
    private translationLanguageChanged: TranslationLanguageChanged;

    constructor(public itemService: CostLibraryItemService, private readonly translation: TranslocoService, private readonly _snackbarService: SnackbarService,) {
        // tslint:disable-next-line: no-use-before-declare
        this.prodUnits = [ { id: ConversionUnitKey.TimePerQty, name: "Time/Qty" }, 
                           { id: ConversionUnitKey.QtyPerTime, name: "Qty/Time" } ];
        this.label = "";
        this.iconName = "";
        this.columnInfos = [];
        this.dataEntryLogics = [];
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    }

    languageChanged() {
        ItemFormCostRowColumns.languageChanged();
        if (this.itemRow)  {
            this.columnInfos = ItemFormCostRowColumns.getColumnInfosForCostType(this.translation, this.costType, this.itemRow);

            this.dataEntryLogics.forEach(del => {
                const ci = this.columnInfos.firstOrDefault(ci => ci.fieldName == del.dataEntryInfo.fieldName);
                if (ci)
                    del.dataEntryInfo.fieldDisplayName = ci.fieldDisplayName;
            });
        }

        this.prodUnits[0].name = this.translation.translate("productivityUnit.timeOverQuantity");
        this.prodUnits[1].name = this.translation.translate("productivityUnit.quantityOverTime");

    }

    ngOnChanges(changes: SimpleChanges) {

      const keys = Object.keys(changes);
        //console.log("ItemFormCostRowComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        if (keys.any(key => key === FieldPath.nameof<ItemFormCostRowComponent>("item") || key === FieldPath.nameof<ItemFormCostRowComponent>("costItem")))
            this.initFromInputs();

        if (this.costItem && keys.any(key => key === FieldPath.nameof<ItemFormCostRowComponent>("updated$")))
            this.initFromUpdated();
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

        // tslint:disable-next-line: deprecation
        this._updatedSubscription = updated$.subscribe(update => {
            if (update.item === this.costItem) {
                this.dataEntryLogics.forEach(logic => {
                    let fieldName = update.fieldName;  
                    if (fieldName == FieldPath.nameof<EstimateCostItem>("conversionAdjusted") && this.costItem.costType.hasHours)
                        fieldName = FieldPath.nameof<EstimateCostItem>("conversionAdjustedByUnit");
                    //else if (fieldName == FieldPath.nameof<EstimateCostItem>("conversion"))
                    //    fieldName = FieldPath.nameof<EstimateCostItem>("conversionByUnit");

                    if ( ! fieldName || fieldName === logic.dataEntryInfo.fieldName)
                        logic.update(this.costItem[logic.dataEntryInfo.fieldName]);
                });

                if (update.fieldName === CLItem.KeyCostCenterId) {
                    this.setLabel();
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

    initFromInputs() {
        this.includeJcc = this.jobCostCategoryWbsItems && this.jobCostCategoryWbsItems.length > 0;
        this.dataEntryLogics.clear();

        if (this.costItem) {
            this.costType = this.costItem.costType;
            //this.costCenter = this.costItem.costCenter;

            // tslint:disable-next-line: no-use-before-declare
            this.columnInfos = ItemFormCostRowColumns.getColumnInfosForCostType(this.translation, this.costType, this.itemRow);
            //this.hasProductivity = this.costTypeHasProductivity(this.costType);

            this.setLabel();
            this.iconName = this.costType.iconName;

            const entries: DataEntryInfo[] = [];
            //const formatExtras = ":S-:Z+"; // no seps, show 0
            //const formatExtras = ":S+:Z+"; // show seps, show 0
            const formatExtras = ":S+:Z-"; // show seps, no 0
            this.columnInfos.forEach(columnInfo => {
                const entry = new DataEntryInfo(columnInfo.dataEntryMode, columnInfo.fieldName, columnInfo.dataType, columnInfo.fieldDisplayName, columnInfo.width, columnInfo.align, columnInfo.format + formatExtras, columnInfo.rules);
                entries.push(entry);
            });

            // create the DataEntryLogic from each of the entries that describe a control
            entries.forEach(entry => {
                const elementId = this.generateElementId(entry.fieldName);
                const isJcc = FieldPath.nameof<CLCostItem>("jobCostCategory") === entry.fieldName;
                const addThisColumn = isJcc ? this.includeJcc : true; // we won't show JCC  combos if the user has no jcc defined

                if (addThisColumn) {
                    let value = FieldUtils.getFieldValue(this.costItem, entry.fieldName);

                    // if (entry.dataType === DataType.String && entry.fieldName.endsWith("." + FieldPath.nameof<EstimateCostItem>("conversionUnit"))) {
                    //   if ((value === ConversionUnitKey.QtyPerTime || value === ConversionUnitKey.TimePerQty)) {
                    //           const inverted = value === ConversionUnitKey.QtyPerTime;
                    //           text = EstimateCostItem.conversionUnitText(inverted, this.itemRow.item.takeoffUnit, this.prodUnitHourText, this.prodUnitUnitText); 
                    //       }
                    //   }
        

                    // Apply to all CT, even custom ones
                    // TODO: Remove when not needed
                    const isCode = entry.fieldName === FieldPath.nameof<CLCostItem>("code");
                    // if (isCode) {
                    //     value = this.translation.translate('itemsContainer.comingSoon');
                    // }

                    if (value === undefined) {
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
                    logic.errorStateChanged = this.errorStateChanged;
                    logic.noBorder = false;

                    if (logic.textInputLogic && logic.textInputLogic.logicMode === TextInputLogicMode.FloatingPoint)
                        logic.textInputLogic.completeEditAfterMillisecondDelay = 750;

                    if (isJcc) {
                        this.setupJobCostCategory(logic);
                    } else if (entry.fieldName === FieldPath.nameof<CLCostItem>("unit")) {
                        //if (this.costItem.costType.conversionFlags & CostTypeFlags.HasUnit) {
                            logic.setUpUnits(this.itemRow.collections.units);
                        //}
                    } else if (entry.fieldName === FieldPath.nameof<CLCostItem>("conversionUnit")) {
                        this.setUpProdUnits(logic);
                    } else if (isCode) {
                        // TODO: Remove when not needed
                        // logic.disabled = true;
                    }
                    
                    // we are definitly not showing placeholders anymore.  It is just cluttered looking.  Tim agrees.
                    logic.showPlaceHolders = false;
                    this.dataEntryLogics.push(logic);
                    logic.isNewItemFunc = () => this.itemRow.isNewRow;

                }
            });
        }
    }

     // the callback function for handling changes
     private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        const costLibraryItem = this.itemRow.item instanceof CLItem;
        //let nameof = <T>(name: keyof T) => name;

        // is unit is a produnit, then newValue is id of combobox entries
        // TODO: DVR finish this
        if (fieldName === FieldPath.nameof<EstimateCostItem>("conversionUnit")) {
            const match = this.prodUnits.firstOrDefault(u => u.id === newValue);
            if (match)
                 newValue = match.id;
        }

        let oldValue = FieldUtils.getFieldValue(this.costItem, fieldName);
        if (oldValue === undefined)
            oldValue = DataTypeUtils.defaultValueFromDataType(dataType);

        if (oldValue !== newValue) {
            // let wasAnEmptyItem = false;
            // let isAnEmptyItem = false;

            // if (this.costItem instanceof EstimateCostItem)
            //     wasAnEmptyItem = this.costItem.isCostItemEmpty;

            let trackableChangeUpdate: TrackableChangeUpdate;
            let changedUiFields: object = {} ;
            if (costLibraryItem) {
                // TODO: Delete when done
                console.log("valueChanged for costLibraryItem");
                trackableChangeUpdate = RecalcOnChanges.recalcCostItem(this.costItem, fieldName, newValue);
                console.log("recalc changes: " + JSON.stringify(trackableChangeUpdate));

                // OK, we have a slightly annoying thing with getter/seeter properties, because those are not
                // the properties we can send to the service, we have to convert them to 
                // the "real" properties:
                const conversionChange = RecalcOnChanges.conversionFieldChange(this.costItem, fieldName, newValue);        
                
                if (conversionChange) {
                  fieldName = conversionChange.fieldName;
                  newValue = conversionChange.value;
                  //Object.assign(changedValues, conversionChange.changedValues);
                  Object.assign(changedUiFields, conversionChange.changedUiFields);
                }
                
                const patch = this.createJsonPatch(fieldName, newValue, trackableChangeUpdate.toValues);

                console.log("valueChanged has item service");

                // tslint:disable-next-line: deprecation
                this.itemService.update<CLCostItem>(this.itemRow.item.id, patch).subscribe(
                    nullReturned => {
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
        console.log("itemServiceUpdateSuccess");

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
        console.log("itemServiceUpdateError");
        // TODO: show error state
        console.log('itemService patch failed: ' + JSON.stringify(error));
        console.log('     Patch data: ' + JSON.stringify(patch));
    }

    clearFieldErrors(keys: string[]) {
        // clear any errors
        keys.forEach(key => {
          const logic = this.dataEntryLogics.firstOrDefault(del => del.dataEntryInfo.fieldName === key);
          console.log("clearFieldErrors", logic)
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
            //let recalcChange = recalcChanges[key];
            //let newValueRecalc = recalcChange.currentValue;
            const newValueRecalc = changes[key];
            const costPath = CostType.composeCostPath(this.costType, this.costItem.costCenter, key);
            patch.replace(costPath, newValueRecalc);
        });

        return patch;
    }

    private errorStateChanged = (elementId: string, inErrorState: boolean) => {
      const alreadyThere = this.itemRow.errorIds.any(id => id === elementId);
      console.log("errorStateChanged",elementId, this.itemRow, alreadyThere);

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
}

// this caches the columsn that get build by costtype so we don't have to do it every time
class ItemFormCostRowColumns {
    // order appropriate for CL material
    static genericColInfos1 = [
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversion"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete, rules: new TextInputRules(ItemDto.constraints.takeoffUnit.minLength, ItemDto.constraints.takeoffUnit.maxLength) },
        // { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("code"), "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("quantityAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    // order appropriate for the CL rest
    static genericColInfos2 = [
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionByUnit"), "dataType": DataType.Number, "format": "V8", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("conversionUnit"), "dataType": DataType.String, format: "", align: "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("rate"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("code"), "dataType": DataType.String, format: "", align: "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, align: "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": FieldPath.nameof<CLCostItem>("unitCost"), "dataType": DataType.Number, format: "Nc", align: "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    // order appropriate for estimate material
    static genericColInfos3 = [
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversion"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete, rules: new TextInputRules(ItemDto.constraints.takeoffUnit.minLength, ItemDto.constraints.takeoffUnit.maxLength) },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantity"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionAdjusted"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjusted"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("total"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rateAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCostAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("totalAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox }
    ];

    // order appropriate for the estimate rest
    static genericColInfos4 = [
      //{ "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversion"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionByUnit"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionUnit"), "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantity"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("conversionAdjustedByUnit"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("quantityAdjusted"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rate"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCost"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("total"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("costAdjustment"), "dataType": DataType.Number, "format": "V8", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("rateAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("unitCostAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("totalAdjusted"), "dataType": DataType.Number, "format": "Nc", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },

      { "fieldDisplayName": "", "fieldName": EstimateCostItem.nameof("code"), "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
      { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
  ];

  static mapCostTypesToColumnsCache = new Map<string, any[]>();

  static languageChanged() {
        ItemFormCostRowColumns.mapCostTypesToColumnsCache = new Map<string, any[]>();

        ItemFormCostRowColumns.genericColInfos1.forEach(ci => ci.fieldDisplayName = "");
        ItemFormCostRowColumns.genericColInfos2.forEach(ci => ci.fieldDisplayName = "");
        ItemFormCostRowColumns.genericColInfos3.forEach(ci => ci.fieldDisplayName = "");
        ItemFormCostRowColumns.genericColInfos4.forEach(ci => ci.fieldDisplayName = "");

    }

    // this is an idea for how to build the field list based on what is defined in the CostType "DisplayNameXXX fields.
    static getColumnInfosForCostType(translation: TranslocoService, costType: CostType, itemRow: ItemRow): any[] {//ColumnInfo[] {
        const isCostLibrary = itemRow.item instanceof CLItem;
        const columnInfoKey = isCostLibrary ? costType.code + "CostLibrary" : costType.code + "Estimate";
        let columnInfos = ItemFormCostRowColumns.mapCostTypesToColumnsCache.get(columnInfoKey);

        if (columnInfos) {
            return columnInfos;
        }

        let genericColInfos;
        if (itemRow.item instanceof CLItem) {
            ItemFormCostRowColumns.genericColInfos2.forEach(ci => ci.fieldDisplayName = "");
            genericColInfos = ItemFormCostRowColumns.genericColInfos2;
              if (ItemFormCostRowColumns.isMaterialCostType(costType))
                  genericColInfos = ItemFormCostRowColumns.genericColInfos1;
          } else {
              genericColInfos = ItemFormCostRowColumns.genericColInfos4;
              if (ItemFormCostRowColumns.isMaterialCostType(costType))
                  genericColInfos = ItemFormCostRowColumns.genericColInfos3;
          }

        columnInfos = [];
        for (const genericColInfo of genericColInfos) {
            const columnInfo = { fieldDisplayName: ""};
            let fieldName: string = genericColInfo.fieldName;
            
            if (fieldName == FieldPath.nameof<EstimateCostItem>("conversionByUnit"))
              fieldName = FieldPath.nameof<EstimateCostItem>("conversion")
            else if (fieldName == FieldPath.nameof<EstimateCostItem>("conversionAdjustedByUnit"))
              fieldName = FieldPath.nameof<EstimateCostItem>("conversionAdjusted")

            let fieldDisplayName: string = genericColInfo.fieldDisplayName;

            if ( ! fieldDisplayName) {
                const costTypeDisplaysThisField = !!CostType.displayNameFromFieldName(costType, fieldName);
                if (costTypeDisplaysThisField) {
                    const capitalizeFieldName = fieldName.substr(0, 1).toUpperCase() + fieldName.substr(1);
                    const transLocoKey = "fieldDisplayNames.costType." + costType.costCategory + capitalizeFieldName;

                    fieldDisplayName = translation.translate(transLocoKey);
                }
            }

            if (fieldDisplayName) {
                Object.assign(columnInfo, genericColInfo);
                columnInfo.fieldDisplayName = fieldDisplayName;
                genericColInfo.fieldDisplayName = fieldDisplayName;
                columnInfos.push(columnInfo);
            }
        }

        ItemFormCostRowColumns.mapCostTypesToColumnsCache.set(columnInfoKey, columnInfos);

        return columnInfos;
    }

/*
    getColumnInfosForCostType2(costType: CostType): any[] {//ColumnInfo[] {
        const labeqColInfo = [
            { "fieldDisplayName": "Productivity", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Productivity Unit", "fieldName": "unit", "dataType": DataType.String, "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Crew", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "Rate", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        const matColInfo = [
            { "fieldDisplayName": "Price", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Price Link", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Conversion", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Unit", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Waste", "fieldName": "quantityAdjustment", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        const subsColInfo = [
            { "fieldDisplayName": "Productivity", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Productivity Unit", "fieldName": "unit", "dataType": DataType.String, "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        const otherColInfo = [
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        //let columnInfos: ColumnInfo[] = [];
        let columnInfos = [];

        if (this.isLaborCostType(costType) || this.isEquipmentCostType(costType)) {
            columnInfos = labeqColInfo;
            this.iconName = "common:users"; // TODO: remove this hack
        } else if (this.isMaterialCostType(costType)) {
            columnInfos = matColInfo
            this.iconName = "common:gridon"; // TODO: remove this hack
        } else if (this.isSubcontractorCostType(costType)) {
            columnInfos = subsColInfo
        } else if (this.isOtherCostType(costType)) {
            columnInfos = otherColInfo
        }

        return columnInfos;
    }
    */

    // this is temp hack stuff
    // static isLaborCostType(costType: CostType): boolean {
    //     //return costType.class == CostClass.Labor;
    //     return costType.iconName == CostType.iconNames.Labor;
    // }

    // static isEquipmentCostType(costType: CostType): boolean {
    //     return costType.iconName == CostType.iconNames.Equipment;
    // }

    // we actually do need to know this so we can show fields in the order that is normal for Material
    static isMaterialCostType(costType: CostType): boolean {
        return FlagField.testFlag(costType.conversionFlags, CostTypeFlags.ConversionZeroIsOne); //costType.iconName == CostType.iconNames.Material;
    }

    // static isSubcontractorCostType(costType: CostType): boolean {
    //     return costType.iconName == CostType.iconNames.Subcontractor;
    // }

    // static isOtherCostType(costType: CostType): boolean {
    //     return ! (ItemFormCostRowColumns.isLaborCostType(costType) || ItemFormCostRowColumns.isEquipmentCostType(costType) || ItemFormCostRowColumns.isMaterialCostType(costType) || this.isSubcontractorCostType(costType));
    // }
}


