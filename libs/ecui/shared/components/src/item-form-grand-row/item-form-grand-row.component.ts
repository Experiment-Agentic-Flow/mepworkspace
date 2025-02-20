import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges } from "@angular/core";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Item as CLItem} from "@hcworkspace/ecui/shared/cost-library/data-access";
import { throwError, Observable, Subscription } from "rxjs";
import { catchError } from "rxjs/operators";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { DataEntryMode, DataType, DataTypeUtils, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";

import { TranslocoService } from '@ngneat/transloco';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { EstimateItem } from "libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem";
//TODO: Import should start with @hcworkspace/ecui/
// tslint:disable-next-line: nx-enforce-module-boundaries
import { GrandCostItem, ItemRow, ItemUpdate } from "libs/ecui/shared/cost-library/feature/src/lib/item-row";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { DataEntryInfo, DataEntryLogic, TrackableChangeUpdate } from "@hcworkspace/ecui/ui-common";

@Component({
  // tslint:disable-next-line: component-selector
    selector: "item-form-grand-row", // [] is required in selector for the component to be used as table row
    templateUrl: "./item-form-grand-row.component.html",
    styleUrls: [
        "./item-form-grand-row.component.css"
    ],
  standalone: false
})
export class ItemFormGrandRowComponent implements OnInit, OnChanges, OnDestroy {
    @Input() itemRow: ItemRow;  // not sure if we will need this
    @Input() grandCostItem: GrandCostItem;
    @Input() isEstimateItem = false; //to format estimate dialog styles
    @Input() updated$: Observable<ItemUpdate<GrandCostItem>>;
    @Output() fieldChanged = new EventEmitter<TrackableChangeUpdate>();

    public dataEntryLogics: DataEntryLogic[];
    public label: string;
    public width = 100;
    private _updatedSubscription: Subscription;
    private nameof = <T>(name: keyof T) => name;
    private translationLanguageChanged: TranslationLanguageChanged;

    constructor(private readonly translation: TranslocoService) {
        this.label = "";
        this.width = 150;

        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    }

    ngOnChanges(changes: SimpleChanges) {
        const keys = Object.keys(changes);
        if (keys.any(key => key === this.nameof<ItemFormGrandRowComponent>("itemRow") || key === this.nameof<ItemFormGrandRowComponent>("grandCostItem")))
            this.initFromInputs();

        if (this.grandCostItem && keys.any(key => key === this.nameof<ItemFormGrandRowComponent>("updated$")))
            this.initFromUpdated();
    }

    ngOnInit() {
    }

    languageChanged() {
      this.initFromInputs();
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
        // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in
        this.unsubscribeUpdated();
        if  ( ! this.updated$)
          return;

        // tslint:disable-next-line: deprecation
        this._updatedSubscription = this.updated$.subscribe(update => {
            if (update.item === this.grandCostItem) {
                this.dataEntryLogics.forEach(logic => {
                    if ( ! update.fieldName || update.fieldName === logic.dataEntryInfo.fieldName)
                        logic.update(this.grandCostItem[logic.dataEntryInfo.fieldName]);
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
        this.label = this.translation.translate('itemFormGrandRow.grand');
        if (this.grandCostItem && this.grandCostItem.costCenter)
            this.label += " (" + this.grandCostItem.costCenter.name + ")";
    }

    initFromInputs() {
        if (this.grandCostItem) {
            this.grandCostItem.displayNameUnitCost = this.translation.translate('itemFormGrandRow.unitCost');
            this.grandCostItem.displayNameTotal = this.translation.translate('itemFormGrandRow.total');
            const isEstimateItem = (this.itemRow.item instanceof EstimateItem);
            this.setLabel();
            this.dataEntryLogics = [];

            const entries: DataEntryInfo[] = [];
            //const formatExtras = ":S-:Z+"; // no seps, show 0
            //const formatExtras = ":S+:Z+"; // show seps, show 0
            const formatExtras = ":S+:Z-"; // show seps, show 0

            if (this.grandCostItem.displayNameUnitCost) {
                const textInputLabel = this.grandCostItem.displayNameUnitCost;
                //if (this.costCenter)
                //    textInputLabel += " (" + this.costCenter.name + ")";

                const entryGrand = new DataEntryInfo(DataEntryMode.TextInput, this.nameof<GrandCostItem>("totalUnitCost"), DataType.Number, textInputLabel, this.width);
                entryGrand.isReadOnly = !isEstimateItem;
                entryGrand.format = "Nc" + formatExtras;
                entries.push(entryGrand);
            }
            if (this.grandCostItem.displayNameTotal) {
                const textInputLabel = this.grandCostItem.displayNameTotal;
                // if (this.costCenter)
                //     textInputLabel += " (" + this.costCenter.name + ")";

                const entryGrand = new DataEntryInfo(DataEntryMode.TextInput, this.nameof<GrandCostItem>("total"), DataType.Number, textInputLabel, this.width);
                entryGrand.isReadOnly = ! isEstimateItem;
                entryGrand.format = "Nc" + formatExtras;
                if (isEstimateItem) {
                  entries.push(entryGrand);
                }
            }

            // create the DataEntryLogic from each of the entries that describe a control
            entries.forEach(entry => {
                const elementId = this.generateElementId(entry.fieldName);

                let value = FieldUtils.getFieldValue(this.grandCostItem, entry.fieldName);

                if (value === undefined) {
                    value = DataTypeUtils.defaultValueFromDataType(entry.dataType);
                }

                const logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);
                // I have decided that grand fields should have a much longer autocomplete timer or none at all, so we avoid the problem of the system
                // thinking the user cleared the value to 0, and then typed in a new value.
                // for now, we are going with no autotimer.  If I was going to keep the autotime, ii would go with a time of maybe 3 seconds
                //if (logic.textInputLogic && logic.textInputLogic.logicMode == TextInputLogicMode.FloatingPoint)
                //    logic.textInputLogic.milleDelayAutoComplete = 750;
                logic.showPlaceHolders = false;
                this.dataEntryLogics.push(logic);
                logic.isNewItemFunc = () => this.itemRow.isNewRow;
            });
        }
    }

    // the callback function for handling changes
    private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        let oldValue = FieldUtils.getFieldValue(this.grandCostItem, fieldName);
        if (oldValue === undefined)
            oldValue = DataTypeUtils.defaultValueFromDataType(dataType);

        if (oldValue !== newValue) {
            const estimateItem = this.itemRow.item as EstimateItem;
            const isEstimateItem = (estimateItem instanceof EstimateItem);

            // recalcOnFieldChange assumes that the new value has been set.  Need to figure out a better way...
            estimateItem[fieldName] = newValue;
            const changes = EstimateItem.recalcOnFieldChange(estimateItem, fieldName, oldValue, newValue);
            this.fieldChanged.emit(changes);
        }
    }

    // this is handy also for unit testing
    public generateElementId(fieldName: string): string {
        let id = "";
        if (this.itemRow)
            id = this.itemRow.id;

        let appendCostCenterName = "";
        if (this.grandCostItem.costCenter)
            appendCostCenterName = "_" + this.grandCostItem.costCenter.name;

        return `item:${id}:grand:${fieldName}` + appendCostCenterName;
    }
}


