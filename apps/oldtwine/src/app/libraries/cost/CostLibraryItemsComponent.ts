import { Component, Input, EventEmitter, Output, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from "@angular/core"
import * as wjcCore from 'wijmo/wijmo'
import { EstimateDto } from "../../estimating/dto/Estimate"
import { EstimateItemDto } from "../../estimating/dto/EstimateItem"
import { EstimateItemServiceClient } from "../../estimating/serviceClients/EstimateItemServiceClient"
import { CostCenterServiceClient } from "../../estimating/serviceClients/CostCenterServiceClient"
import { Estimate } from "../../estimating/spreadsheet/data/Estimate"
import { EstimateItem } from "../../estimating/spreadsheet/data/EstimateItem"
import { CostItem } from "../../estimating/spreadsheet/data/CostItem"
import { CostCenter } from "../../estimating/spreadsheet/data/CostCenter"
import { CostType, CostTypeFlags } from "../../estimating/spreadsheet/data/CostType"
import { ColumnInfo } from "../../estimating/spreadsheet/view/ViewInfo"
import { ViewUtils } from "../../estimating/spreadsheet/view/ViewUtils"
import { WbsItem } from "../../estimating/spreadsheet/data/WbsItem"
import { WbsType, WbsTypeFlags } from "../../estimating/spreadsheet/data/WbsType"
import { EstimateLoader, EstimateLoaderLoadMode } from "../../estimating/spreadsheet/services/EstimateLoader"
import { ItemRow } from "./CostLibraryComponent";

// Component for cost library item grid/form for parallel dev/test
@Component({
    selector: "cost-library-items",
    templateUrl: "./CostLibraryItemsComponent.html",
    styleUrls: [
        "./CostLibraryItemsComponent.css"
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CostLibraryItemsComponent {
    @Input() library: Estimate;
    itemRows: ItemRow[] = [];

    columnInfos: ColumnInfo[] = [];
    showTheseWbsTypes: WbsType[] = [];
    showTheseCostCenters: CostCenter[] | undefined;
    public setFocusOnId: string;

    constructor(
        private cdRef: ChangeDetectorRef,
        private readonly itemClient: EstimateItemServiceClient
    ) {
        this.getColumnInfosForItem();
    }

    get itemsContainerHeight(): string {
        let elm = document.getElementById("itemsContainer");

        if (elm) {
            return window.innerHeight - elm.offsetTop - 46 + "px";
        }

        return window.innerHeight - 300 + "px";
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.itemRows && changes.itemRows.currentValue) {
            this.expandFirstRow();
        }
    }

    ngAfterViewChecked() {
        if (this.setFocusOnId) {
            let id = this.setFocusOnId;
            this.setFocusOnId = "";
            let element = document.getElementById(id);
            if (element)
                element.focus();
        }
    }

    // Tests need it
    expandFirstRow() {
        if (this.itemRows.length > 1) {
            this.itemRows[0].isSelected = this.itemRows[0].showDetails = true;
        }
    }

    addItem() {
        let estimateItem = new EstimateItemDto();
        estimateItem.estimateId = this.library.id;
        estimateItem.description = "new item";
        estimateItem.takeoffUnit = "each";

        if (this.library.id > 0) {
            this.itemClient.add(estimateItem).subscribe(
                data => {
                    this.addItemCompleted(data);
                },
                error => {
                    this.addItemError(error);
                });
        } else {
            // For mocked lib
            estimateItem.id = this.itemRows.length + 1;
            estimateItem.itemCode = `Item Code ${estimateItem.id}`;
            estimateItem.description = `Desc ${estimateItem.id}`;
            this.addItemCompleted(estimateItem);
        }

        /*
                let itemRow = new ItemRow(estimateItem);
                let tempCostItem1 = new CostItem(estimateItem.estimateId, this.library.getNextNewRecordId());
                // TODO we need to actually get the cost items that the user specifield for this item
                tempCostItem1.costType = this.library.costTypes.getAll()[0];
                tempCostItem1.costTypeId = tempCostItem1.costType.id;
                itemRow.costItems.push(tempCostItem1);

                this.itemRows.push(itemRow);
        */
        //this.itemClient.add(estimateItem).subscribe(data => {
        //    this.addItemCompleted(data);
        //    // Add it to array (or reload cost lib)
        //    this.costItems.push(data);
        //},
        //error => {
        //    this.addItemError(error);
        //});
    }

    // See this for updated array for cdkVirtualFor
    // https://stackblitz.com/edit/angular-f8kyeb?file=src%2F../..%2Fcdk-virtual-scroll-custom-strategy-example.ts
    private addItemCompleted(estimateItemDto: EstimateItemDto) {
        //console.log(`addItemCompleted: ei: id=${estimateItemDto.id}, code=${estimateItemDto.itemCode}`)
        if (estimateItemDto.id != undefined) {
            let estimateItem = new EstimateItem(this.library, estimateItemDto.id);
            estimateItem.copyFrom(estimateItemDto);

            this.library.estimateItems.add(estimateItem);

            let itemRow = new ItemRow(estimateItem);
            itemRow.showTheseCostCenters = this.showTheseCostCenters;
            itemRow.showTheseWbsTypes = this.showTheseWbsTypes;
            itemRow.loadItemRowCostItems();
            itemRow.loadItemRowWbsItems();

            //this.itemRows.push(itemRow);
            // TODO: Do this for delete. What about update?
            this.itemRows = this.itemRows.concat([itemRow]);
            this.cdRef.detectChanges();

            this.setFocusOnId = "item-" + estimateItem.id + "-" + EstimateItem.nameof("itemCode");
            itemRow.isSelected = true;
            itemRow.showDetails = true;
        }
    }

    private addItemError(error) {
        console.log("error adding item: " + error.message);
    }

    private getColumnInfosForItem() {
        const viewInfoName = "CostLibraryEditItem";
        const viewInfo = ViewUtils.getMockViewInfo(viewInfoName);
        if (viewInfo)
            this.columnInfos = viewInfo.columns;
    }
}

