import { Component, ViewChild, ElementRef } from "@angular/core"
import { ActivatedRoute } from "@angular/router"
import * as wjcCore from 'wijmo/wijmo'
import { StringPair } from "../../estimating/StringPair"
import { LocalizationManager } from "../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

import { EstimateDto } from "../../estimating/dto/Estimate"
import { EstimateCostCenterDto } from "../../estimating/dto/EstimateCostCenter"
import { EstimateServiceClient } from "../../estimating/serviceClients/EstimateServiceClient"
import { EstimateWbsTypeServiceClient } from "../../estimating/serviceClients/EstimateWbsTypeServiceClient"
import { CostCenterServiceClient } from "../../estimating/serviceClients/CostCenterServiceClient"

import { Type2ChipConfig, ChipSelection } from "../ChipComponent"
import { CostLibraryLogic } from "./CostLibraryLogic"
import { ChipPanelComponent } from "../../../../../../libs/twine-libraries/src/lib/components/costlibraries/chip-panel/chip-panel.component"
import { CostLibraryItemsComponent } from "./CostLibraryItemsComponent"

import { Estimate } from "../../estimating/spreadsheet/data/Estimate";
import { EstimateItem } from "../../estimating/spreadsheet/data/EstimateItem";
import { CostItem } from "../../estimating/spreadsheet/data/CostItem";
import { CostCenter } from "../../estimating/spreadsheet/data/CostCenter";
import { CostType, CostTypeFlags } from "../../estimating/spreadsheet/data/CostType";
import { WbsItem } from "../../estimating/spreadsheet/data/WbsItem";
import { WbsType, WbsTypeFlags } from "../../estimating/spreadsheet/data/WbsType";
import { EstimateLoader, EstimateLoaderLoadMode } from "../../estimating/spreadsheet/services/EstimateLoader";

@Component({
    selector: "cost-library",
    templateUrl: "./CostLibraryComponent.html",
    styleUrls: [
        "./CostLibraryComponent.css"
    ]
})
export class CostLibraryComponent extends CostLibraryLogic {
    @ViewChild(CostLibraryItemsComponent, { static: true }) itemsComponent: CostLibraryItemsComponent;
    @ViewChild("panel1", { static: false }) panel1: ChipPanelComponent;
    @ViewChild("panel2", { static: false }) panel2: ChipPanelComponent;

    // Shortcuts
    maxCostCenterNameLength = CostCenter.maxNameLength;
    maxWbsItemNameLength = WbsItem.maxNameLength;

    readonly icons = [
        "navigation:settings",
        "common:gridon",
        "common:filtericon"
    ];

    // Use settings panel to rename or remove
    readonly wbsTypeChipConfig = new Type2ChipConfig();
    readonly costCenterChipConfig = new Type2ChipConfig();

    itemRows: ItemRow[] = [];

    get logic(): CostLibraryLogic {
        return this;
    }

    constructor(
        private readonly estimateLoader: EstimateLoader,
        private readonly route: ActivatedRoute,
        private readonly client: EstimateServiceClient,
        private readonly wbsTypeClient: EstimateWbsTypeServiceClient,
        private readonly costCenterClient: CostCenterServiceClient
    ) {
        super();
        this.estimateLoader.estimate$.subscribe(estimate => {
            this.costLibraryLoaded(estimate);
        });
    }

    ngOnInit() {
        this.route.paramMap
            .subscribe(params => {
                // TODO: Reset internal states

                let libraryId = parseInt(this.route.snapshot.params["libraryId"]);

                if (libraryId > 0) {
                    this.estimateLoader.load(libraryId, EstimateLoaderLoadMode.EditCostLibraryItems);
                } else {
                    // TODO: Delete when ready
                    let lib = new Estimate(libraryId, "Sample Cost Library");
                    lib.createdOn = new Date(2019, 0, 3);
                    lib.lastModifiedOn = new Date(2019, 0, 3);
                    lib.lastModifiedBy = "Someone";
                    this.mockLibrary(lib);
                    this.setBreadcrumbs(Object.throwIfUndefined(lib.name));

                    // Mock estimateItems
                    if (this.library.estimateItems.length == 0) {
                        // Use bigger number for perf test
                        const num = 10;
                        for (let i = 0; i < num; i++) {
                            let id = 1 + i;
                            let item = new EstimateItem(this.library, id);
                            item.itemCode = `Item Code ${id}`;
                            item.description = `Desc ${id}`;

                            let itemRow = new ItemRow(item);
                            this.itemRows.push(itemRow);
                        }

                        // Mock cost types/WBS
                        [1, 2].forEach(id => {
                            let costItem = new CostItem(this.library, id);
                            costItem.costType = new CostType(this.library, id, `Cost Type ${id}`, `Code ${id}`, CostTypeFlags.None);
                            this.itemRows[0].costItems.push(costItem);

                            let wbsItem = new WbsItem(this.library, id, `WBS ${id}`);
                            this.itemRows[0].wbsItems.push(wbsItem);
                        });

                        this.itemsComponent.itemRows = this.itemRows;
                        this.itemsComponent.showTheseWbsTypes = this.showTheseWbsTypes;
                        this.itemsComponent.showTheseCostCenters = this.showTheseCostCenters;
                        this.itemsComponent.expandFirstRow();
                    }
                }
            });
    }

    ngAfterViewInit() {
        if (this.library.id && this.library.id > 0) {
            // TODO: Select chips if needed
        } else {
            // TODO: Remove when done
            // Mock selecting center chips and give it a bit time
            setTimeout(() => {
                // It doesn't have indexer[]
                let centers = this.library.costCenters.getAll();
                // Panels are single-select
                this.panel2.selectChips([centers[0]]);
            }, 1000);
        }
    }

    private setBreadcrumbs(libName: string) {
        this.breadcrumbItems.clear();
        let item = new StringPair();
        item.text = LocalizationManager.getElementText("Generic_CostLibraries");
        item.value = `/libraries`;
        this.breadcrumbItems.push(item);

        item = new StringPair();
        item.text = libName;
        this.breadcrumbItems.push(item);
    }

    costLibraryLoaded(estimate: Estimate) {
        this.library = estimate;
        if (this.library) {
            let items = this.library.estimateItems.getAll();

            if (this.library.costTypes.length == 0)
                this.mockUpCostTypes(this.library);

            if (this.library.costCenters.length == 0)
                this.mockUpCostCenters(this.library);

            if (this.library.costCenters.length == 0)
                this.mockUpWbsTypes(this.library);

            items.forEach(item => {
                let itemRow = new ItemRow(item);
                itemRow.showTheseCostCenters = this.library.costCenters.length > 0 ? this.showTheseCostCenters : undefined;
                itemRow.showTheseWbsTypes = this.showTheseWbsTypes;
                itemRow.loadItemRowCostItems();
                itemRow.loadItemRowWbsItems();
                this.itemRows.push(itemRow);
            });

            // Uncommant to add more for performance test
            // Or optimize our data model if sticking w/ A7 scroll
            /*const num = 1000;
            for (let i = 0; i < num; i++) {
                let id = num + i;
                let item = new EstimateItem(this.library, id);
                item.itemCode = `Item Code ${id}`;
                item.description = `Desc ${id}`;
                let itemRow = new ItemRow(item);
                this.itemRows.push(itemRow);
            }*/

            this.setBreadcrumbs(estimate.name);
            this.itemsComponent.itemRows = this.itemRows;
            this.itemsComponent.showTheseWbsTypes = this.showTheseWbsTypes;
            this.itemsComponent.showTheseCostCenters = this.showTheseCostCenters;
            this.itemsComponent.expandFirstRow();
        }
    }

    // have not finished working on this
    mockUpCostTypes(library: Estimate) {
        let costType = new CostType(library.id, 1, "Labor", "Labor", CostTypeFlags.HasProdAndHours | CostTypeFlags.HasRate | CostTypeFlags.IsLaborCostType);

        library.costTypes.add(costType);

        costType = new CostType(library.id, 2, "Equipment", "Equipment", CostTypeFlags.HasProdAndHours | CostTypeFlags.HasRate | CostTypeFlags.IsEquipmentCostType);
        library.costTypes.add(costType);

        costType = new CostType(library.id, 3, "Material", "Material", CostTypeFlags.HasMaterialQuantity | CostTypeFlags.IsMaterialCostType);
        library.costTypes.add(costType);

        costType = new CostType(library.id, 4, "Subcontractor", "Subcontractor", CostTypeFlags.HasProdAndHours | CostTypeFlags.IsSubcontractorCostType);
        library.costTypes.add(costType);

        costType = new CostType(library.id, 5, "Other", "Other", CostTypeFlags.IsOtherCostType);
        library.costTypes.add(costType);

    }

    // have not finished working on this
    mockUpCostCenters(library: Estimate) {
        let costCenter: CostCenter;

        costCenter = new CostCenter(library.id, 1, "Central", "Central");

        library.costCenters.add(costCenter);

        costCenter = new CostCenter(library.id, 1, "Eastern", "Eastern");

        library.costCenters.add(costCenter);
    }

    // have not finished working on this
    mockUpWbsTypes(library: Estimate) {
        let wbsType: WbsType;

        wbsType = new WbsType(library.id, 1, "Job Cost Phase", "JobCostPhase", 0, undefined);

        library.wbsTypes.add(wbsType);

        wbsType = new WbsType(library.id, 2, "Material Class", "MaterialClass", 0, undefined);

        library.wbsTypes.add(wbsType);

        wbsType = new WbsType(library.id, 2, "CSI 3 Level", "CSI3Level", 0, undefined);

        library.wbsTypes.add(wbsType);
    }


    // [chip id, menu id]
    wbsTypeChipMenuClicked(mi: [string, string]) {
        console.log(`wbsChipMenuClicked: ${mi[0]}, ${mi[1]}`);
    }

    onAddWbsType(name: string, panel: ChipPanelComponent) {
        let systemWbsType = this.systemWbsTypes.mustFind(w => w.name === name);

        console.log(`TODO: Add system wbs type '${name}' to lib, and handle any error`);
        // TODO: May create lib wbs from sys and add it to lib
        /*this.wbsClient.add(systemWbs).subscribe(data => {
            // TODO: Add data to lib's and mine
        }, error => {});*/
        panel.addChipNoNameCheck(systemWbsType);
    }

    onAddCenter(name, panel: ChipPanelComponent) {
        Object.throwIfUndefined(this.library.costCenters);

        let centers = this.library.costCenters.getAll();
        let center = centers.firstOrDefault(c => c.name === name);
        // Do nothing if center already there
        if (this.library.costCenters.firstOrDefault(c => c.name === name))
            return;

        let centerDto = new EstimateCostCenterDto();
        centerDto.name = name;
        centerDto.estimateId = this.library.id;

        if (this.library.id && this.library.id > 0) {
            this.costCenterClient.add(centerDto).subscribe(data => {
                console.log(`Added cost center: ${data.name}, id=${data.id}`);
                centerDto = data;
            }, error => this.costCenterClient.logError("Error adding cost center", error));
        }
        else {
            // TODO: Remove these when ready
            // Find a free id
            let i = 1;
            for (; i < 30; i++) {
                if (!this.library.costCenters.getById(i))
                    break;
            }
            centerDto.id = i;
        }

        center = new CostCenter(this.library, 0, "", "");
        center.copyFrom(centerDto);
        this.library.costCenters.add(center);

        //centers.push(center);
        this.costCenterSearchProvider.addItem(center);
        this.costCenterSearchProvider.reloadSuggestions();
        // Needed?
        panel.addChipNoNameCheck(center);
    }

    onSelectWbsType(selection: ChipSelection) {
        let newSelection: WbsType[] = []
        selection.selected.forEach(chipId => {
            let index = chipId.indexOf("-");
            let idText = chipId.substr(index + 1);
            let id = parseInt(idText);
            let wbsType = this.wbsTypesToDisplayAsChips.firstOrDefault(wt => wt.id == id);
            newSelection.push(wbsType);
        });

        this.selectedWbsTypes = newSelection;

        this.itemRows.forEach(itemRow => {
            itemRow.showTheseWbsTypes = this.showTheseWbsTypes;
            itemRow.loadItemRowWbsItems();
        });
    }

    onSelectCostCenter(selection: ChipSelection) {
        let newSelection: CostCenter[] = []
        selection.selected.forEach(chipId => {
            let index = chipId.indexOf("-");
            let idText = chipId.substr(index + 1);
            let id = parseInt(idText);
            let costCenter = this.costCentersToDisplayAsChips.firstOrDefault(wt => wt.id == id);
            newSelection.push(costCenter);
        });

        this.selectedCostCenters = newSelection;

        this.itemRows.forEach(itemRow => {
            itemRow.showTheseCostCenters = this.showTheseCostCenters;
            itemRow.loadItemRowCostItems();
        });
    }

    createTempCostLibrary(): Estimate {
        let json = JSON.parse(JsonEstimate.estimateString);

        let estimate = this.estimateLoader.jsonToEstimate(json, -1);

        return estimate;
    }
}

// this is just a temp holder so we can more easily control the set of items we are displaying during testing
export class ItemRow {
    estimateItem: EstimateItem;
    showTheseCostCenters: CostCenter[] | undefined;
    showTheseWbsTypes: WbsType[] = [];
    costItems: CostItem[];
    wbsItems: WbsItem[];
    showDetails: boolean;
    isSelected = false;

    constructor(estimateItem: EstimateItem) {
        this.estimateItem = estimateItem;
        this.costItems = [];
        this.wbsItems = [];
    }

    loadItemRowCostItems() {
        let item = this.estimateItem;
        let costItems = item ? item.getCostItemsAsArray() : [];

        this.costItems.clear();
        costItems.forEach(ci => {
            let show = true;
            if (ci.costCenterId && this.showTheseCostCenters)
                show = this.showTheseCostCenters.firstOrDefault(cc => cc.id == ci.costCenterId) != undefined;

            if (show)
                this.costItems.push(ci);
        });
    }

    loadItemRowWbsItems() {
        let item = this.estimateItem;
        let wbsItems = item ? item.getWbsItemsAsArray() : [];

        this.wbsItems.clear();
        this.showTheseWbsTypes.forEach(wt => {
            let wbsItem = wbsItems.firstOrDefault(w => w.wbsType == wt);
            if (wbsItem)
                this.wbsItems.push(wbsItem);
        });
    }
}


export const JsonEstimate = {
    estimateString: '{"name":"Small Sample Estimate","dateDue":"0001-01-01T00:00:00","size":0,"unit":null,"status":null,"isCostLibrary":false,"lastModifiedBy":null,"lastModifiedByName":null,"lastModifiedOn":null,"thumbnailId":null,"projectId":2,"laborRateTable":null,"equipmentRateTable":null,"createdBy":null,"createdOn":null,"costs":[{"code":"","conversion":1,"conversionAdjusted":1,"quantity":6,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":6,"unit":"hour","rate":200,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":200,"unitCost":200,"unitCostAdjusted":200,"total":1200,"totalAdjusted":1200,"grossUnitCost":200,"grossTotal":1200,"estimateId":2,"itemId":1,"costTypeId":3,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[1],"id":1,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":0.0333,"conversionAdjusted":0.0333,"quantity":0.0666,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":0.0666,"unit":"hour","rate":58.472205,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":58.472205,"unitCost":1.9471244265,"unitCostAdjusted":1.9471244265,"total":3.894248853,"totalAdjusted":3.894248853,"grossUnitCost":1.9471244265,"grossTotal":3.894248853,"estimateId":2,"itemId":4,"costTypeId":1,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[2],"id":2,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":1,"conversionAdjusted":1,"quantity":5,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":5,"unit":"hour","rate":0,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0,"unitCost":0,"unitCostAdjusted":0,"total":0,"totalAdjusted":0,"grossUnitCost":0,"grossTotal":0,"estimateId":2,"itemId":6,"costTypeId":3,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[3],"id":3,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":0,"conversionAdjusted":0,"quantity":0,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":0,"unit":"hour","rate":0,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0,"unitCost":0,"unitCostAdjusted":15000,"total":75000,"totalAdjusted":75000,"grossUnitCost":15000,"grossTotal":75000,"estimateId":2,"itemId":6,"costTypeId":4,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[4],"id":4,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":0,"conversionAdjusted":0,"quantity":0,"quantityAdjustment":0,"quantityAdjustmentMethod":2,"quantityAdjusted":2,"unit":"SQFT","rate":0.05,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0.05,"unitCost":0.05,"unitCostAdjusted":0.05,"total":0.1,"totalAdjusted":0.1,"grossUnitCost":0.05,"grossTotal":0.1,"estimateId":2,"itemId":4,"costTypeId":2,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[5],"id":5,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":0,"conversionAdjusted":0,"quantity":0,"quantityAdjustment":0,"quantityAdjustmentMethod":2,"quantityAdjusted":1,"unit":"LNFT","rate":0.5,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0.5,"unitCost":0.5,"unitCostAdjusted":0.5,"total":0.5,"totalAdjusted":0.5,"grossUnitCost":0.5,"grossTotal":0.5,"estimateId":2,"itemId":5,"costTypeId":2,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[6],"id":6,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":0.025,"conversionAdjusted":0.025,"quantity":0.025,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":0.025,"unit":"hour","rate":58.472205,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":58.472205,"unitCost":1.461805125,"unitCostAdjusted":1.461805125,"total":1.461805125,"totalAdjusted":1.461805125,"grossUnitCost":1.461805125,"grossTotal":1.461805125,"estimateId":2,"itemId":5,"costTypeId":1,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[7],"id":7,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":1,"conversionAdjusted":1,"quantity":1,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":1,"unit":"hour","rate":0,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0,"unitCost":0,"unitCostAdjusted":0,"total":0,"totalAdjusted":0,"grossUnitCost":0,"grossTotal":0,"estimateId":2,"itemId":5,"costTypeId":3,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[8],"id":8,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":1,"conversionAdjusted":1,"quantity":4,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":4,"unit":"hour","rate":50.438607307692,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":50.438607307692,"unitCost":50.438607307692,"unitCostAdjusted":50.438607307692,"total":201.754429230769,"totalAdjusted":201.754429230769,"grossUnitCost":50.43860730769225,"grossTotal":201.754429230769,"estimateId":2,"itemId":2,"costTypeId":1,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[9],"id":9,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":1,"conversionAdjusted":1,"quantity":3,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":3,"unit":"hour","rate":0,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0,"unitCost":0,"unitCostAdjusted":0,"total":0,"totalAdjusted":0,"grossUnitCost":0,"grossTotal":0,"estimateId":2,"itemId":3,"costTypeId":3,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[10],"id":10,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":0,"conversionAdjusted":0,"quantity":0,"quantityAdjustment":0,"quantityAdjustmentMethod":2,"quantityAdjusted":6,"unit":"WEEK","rate":60,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":60,"unitCost":60,"unitCostAdjusted":60,"total":360,"totalAdjusted":360,"grossUnitCost":60,"grossTotal":360,"estimateId":2,"itemId":1,"costTypeId":2,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[11],"id":11,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":40,"conversionAdjusted":40,"quantity":240,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":240,"unit":"hour","rate":103.945886,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":103.945886,"unitCost":4157.83544,"unitCostAdjusted":4157.83544,"total":24947.01264,"totalAdjusted":24947.01264,"grossUnitCost":4157.83544,"grossTotal":24947.01264,"estimateId":2,"itemId":1,"costTypeId":1,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[12],"id":12,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":1,"conversionAdjusted":1,"quantity":4,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":4,"unit":"hour","rate":0,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0,"unitCost":0,"unitCostAdjusted":0,"total":0,"totalAdjusted":0,"grossUnitCost":0,"grossTotal":0,"estimateId":2,"itemId":2,"costTypeId":3,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[13],"id":13,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"},{"code":"","conversion":1,"conversionAdjusted":1,"quantity":2,"quantityAdjustment":0,"quantityAdjustmentMethod":1,"quantityAdjusted":2,"unit":"hour","rate":0,"costAdjustment":0,"costAdjustmentMethod":1,"rateAdjusted":0,"unitCost":0,"unitCostAdjusted":0,"total":0,"totalAdjusted":0,"grossUnitCost":0,"grossTotal":0,"estimateId":2,"itemId":4,"costTypeId":3,"jobCostCategoryId":null,"costCenterId":null,"isDeleted":false,"keys":[14],"id":14,"typeId":"a274e27f-8a9d-4ce4-9de1-1bd48315668f"}],"costTypes":[{"name":"Labor","code":"Labor","costTypeFlags":22,"order":1,"displayNameCode":"Labor Crew","displayNameConversion":"Labor Productivity","displayNameConversionAdjusted":"Labor Adjusted Productivity","displayNameQuantity":"Labor Hours","displayNameQuantityAdjustment":"Labor Productivity Factor","displayNameQuantityAdjustmentMethod":"Labor Productivity Factor Type","displayNameQuantityAdjusted":null,"displayNameUnit":"Labor Unit","displayNameRate":"Labor Rate","displayNameCostAdjustment":"Labor Cost Adjustment","displayNameCostAdjustmentMethod":"Labor Cost Adjustment Type","displayNameRateAdjusted":null,"displayNameUnitCost":"Labor Unit Cost","displayNameUnitCostAdjusted":"Labor Adjusted Unit Cost","displayNameTotal":"Labor Total","displayNameTotalAdjusted":"Labor Adjusted Total","displayNameGrossUnitCost":"Labor Gross Unit Cost","displayNameGrossTotal":"Labor Gross Total","estimateId":2,"isDeleted":false,"keys":[1],"id":1,"typeId":"51667ea1-3f61-45cc-8797-fc83da7092cb"},{"name":"Material","code":"Material","costTypeFlags":8,"order":2,"displayNameCode":"Material Link Code","displayNameConversion":"Material Conversion","displayNameConversionAdjusted":"Material Adjusted Conversion","displayNameQuantity":"Material Quantity","displayNameQuantityAdjustment":"Material Waste","displayNameQuantityAdjustmentMethod":"Material Waste Type","displayNameQuantityAdjusted":null,"displayNameUnit":"Material Unit","displayNameRate":"Material Cost","displayNameCostAdjustment":"Material Cost Adjustment","displayNameCostAdjustmentMethod":"Material Cost Adjustment Type","displayNameRateAdjusted":"Material Adjusted Cost","displayNameUnitCost":"Material Unit Cost","displayNameUnitCostAdjusted":"Material Adjusted Unit Cost","displayNameTotal":"Material Total","displayNameTotalAdjusted":"Material Adjusted Total","displayNameGrossUnitCost":"Material Gross Unit Cost","displayNameGrossTotal":"Material Gross Total","estimateId":2,"isDeleted":false,"keys":[2],"id":2,"typeId":"51667ea1-3f61-45cc-8797-fc83da7092cb"},{"name":"Equipment","code":"Equipment","costTypeFlags":22,"order":3,"displayNameCode":"Equipment Fleet","displayNameConversion":"Equipment Productivity","displayNameConversionAdjusted":"Equipment Adjusted Productivity","displayNameQuantity":"Equipment Hours","displayNameQuantityAdjustment":"Equipment Productivity Factor","displayNameQuantityAdjustmentMethod":"Equipment Productivity Factor Type","displayNameQuantityAdjusted":null,"displayNameUnit":"Equipment Unit","displayNameRate":"Equipment Rate","displayNameCostAdjustment":"Equipment Cost Adjustment","displayNameCostAdjustmentMethod":"Equipment Cost Adjustment Type","displayNameRateAdjusted":null,"displayNameUnitCost":"Equipment Unit Cost","displayNameUnitCostAdjusted":"Equipment Adjusted Unit Cost","displayNameTotal":"Equipment Total","displayNameTotalAdjusted":"Equipment Adjusted Total","displayNameGrossUnitCost":"Equipment Gross Unit Cost","displayNameGrossTotal":"Equipment Gross Total","estimateId":2,"isDeleted":false,"keys":[3],"id":3,"typeId":"51667ea1-3f61-45cc-8797-fc83da7092cb"},{"name":"Subcontractor","code":"Subcontractor","costTypeFlags":4,"order":4,"displayNameCode":null,"displayNameConversion":"Subcontractor Productivity","displayNameConversionAdjusted":"Subcontractor Adjusted Productivity","displayNameQuantity":"Subcontractor Hours","displayNameQuantityAdjustment":"Subcontractor Productivity Factor","displayNameQuantityAdjustmentMethod":"Subcontractor Productivity Factor Type","displayNameQuantityAdjusted":null,"displayNameUnit":"Subcontractor Unit","displayNameRate":null,"displayNameCostAdjustment":"Subcontractor Cost Adjustment","displayNameCostAdjustmentMethod":"Subcontractor Cost Adjustment Type","displayNameRateAdjusted":null,"displayNameUnitCost":"Subcontractor Unit Cost","displayNameUnitCostAdjusted":"Subcontractor Adjusted Unit Cost","displayNameTotal":"Subcontractor Total","displayNameTotalAdjusted":"Subcontractor Adjusted Total","displayNameGrossUnitCost":"Subcontractor Gross Unit Cost","displayNameGrossTotal":"Subcontractor Gross Total","estimateId":2,"isDeleted":false,"keys":[4],"id":4,"typeId":"51667ea1-3f61-45cc-8797-fc83da7092cb"},{"name":"Other","code":"Other","costTypeFlags":1,"order":5,"displayNameCode":null,"displayNameConversion":null,"displayNameConversionAdjusted":null,"displayNameQuantity":null,"displayNameQuantityAdjustment":null,"displayNameQuantityAdjustmentMethod":null,"displayNameQuantityAdjusted":null,"displayNameUnit":null,"displayNameRate":null,"displayNameCostAdjustment":"Other Cost Adjustment","displayNameCostAdjustmentMethod":"Other Cost Adjustment Type","displayNameRateAdjusted":null,"displayNameUnitCost":"Other Unit Cost","displayNameUnitCostAdjusted":"Other Adjusted Unit Cost","displayNameTotal":"Other Total","displayNameTotalAdjusted":"Other Adjusted Total","displayNameGrossUnitCost":"Other Gross Unit Cost","displayNameGrossTotal":"Other Gross Total","estimateId":2,"isDeleted":false,"keys":[5],"id":5,"typeId":"51667ea1-3f61-45cc-8797-fc83da7092cb"},{"name":"User","code":"User","costTypeFlags":0,"order":6,"displayNameCode":null,"displayNameConversion":null,"displayNameConversionAdjusted":null,"displayNameQuantity":null,"displayNameQuantityAdjustment":null,"displayNameQuantityAdjustmentMethod":null,"displayNameQuantityAdjusted":null,"displayNameUnit":null,"displayNameRate":null,"displayNameCostAdjustment":"User Cost Adjustment","displayNameCostAdjustmentMethod":"User Cost Adjustment Type","displayNameRateAdjusted":null,"displayNameUnitCost":"User Unit Cost","displayNameUnitCostAdjusted":"User Adjusted Unit Cost","displayNameTotal":"User Total","displayNameTotalAdjusted":"User Adjusted Total","displayNameGrossUnitCost":"User Gross Unit Cost","displayNameGrossTotal":"User Gross Total","estimateId":2,"isDeleted":false,"keys":[6],"id":6,"typeId":"51667ea1-3f61-45cc-8797-fc83da7092cb"}],"items":[{"estimateId":2,"itemCode":"01101.106","description":"Grind Brick","takeoffQuantity":6,"takeoffQuantityMultiplier":1,"takeoffQuantityAdjusted":6,"takeoffUnit":"week","totalUnitCost":4417.83544,"total":26507.01264,"grossUnitCost":4417.83544,"grossTotal":26507.01264,"partNumber":"","priceCode":"","note":"","memo":"","parentItemId":null,"assemblyItemId":null,"assemblyMemberId":null,"formulaId":null,"isAssemblyDefinitionItem":false,"active":false,"activeOverride":false,"isDeleted":false,"keys":[1],"id":1,"typeId":"882d5518-811f-452c-a0bb-38ba25100409"},{"estimateId":2,"itemCode":"02124.151","description":"Remove Face Brick","takeoffQuantity":4,"takeoffQuantityMultiplier":1,"takeoffQuantityAdjusted":4,"takeoffUnit":"sqft","totalUnitCost":50.438607307692,"total":201.754429230769,"grossUnitCost":50.438607307692,"grossTotal":201.754429230769,"partNumber":"","priceCode":"","note":"","memo":"","parentItemId":null,"assemblyItemId":null,"assemblyMemberId":null,"formulaId":null,"isAssemblyDefinitionItem":false,"active":false,"activeOverride":false,"isDeleted":false,"keys":[2],"id":2,"typeId":"882d5518-811f-452c-a0bb-38ba25100409"},{"estimateId":2,"itemCode":"03410.101","description":"SubC Precast Concrete","takeoffQuantity":3,"takeoffQuantityMultiplier":1,"takeoffQuantityAdjusted":3,"takeoffUnit":"SU","totalUnitCost":0,"total":0,"grossUnitCost":0,"grossTotal":0,"partNumber":"","priceCode":"","note":"","memo":"","parentItemId":null,"assemblyItemId":null,"assemblyMemberId":null,"formulaId":null,"isAssemblyDefinitionItem":false,"active":false,"activeOverride":false,"isDeleted":false,"keys":[3],"id":3,"typeId":"882d5518-811f-452c-a0bb-38ba25100409"},{"estimateId":2,"itemCode":"04900.103","description":"Point Brick Joints","takeoffQuantity":2,"takeoffQuantityMultiplier":1,"takeoffQuantityAdjusted":2,"takeoffUnit":"sqft","totalUnitCost":1.9971244265,"total":3.994248853,"grossUnitCost":1.9971244265,"grossTotal":3.994248853,"partNumber":"","priceCode":"","note":"","memo":"","parentItemId":null,"assemblyItemId":null,"assemblyMemberId":null,"formulaId":null,"isAssemblyDefinitionItem":false,"active":false,"activeOverride":false,"isDeleted":false,"keys":[4],"id":4,"typeId":"882d5518-811f-452c-a0bb-38ba25100409"},{"estimateId":2,"itemCode":"04900.102","description":"Grind Brick Joints","takeoffQuantity":1,"takeoffQuantityMultiplier":1,"takeoffQuantityAdjusted":1,"takeoffUnit":"lnft","totalUnitCost":1.961805125,"total":1.961805125,"grossUnitCost":1.961805125,"grossTotal":1.961805125,"partNumber":"","priceCode":"","note":"","memo":"","parentItemId":null,"assemblyItemId":null,"assemblyMemberId":null,"formulaId":null,"isAssemblyDefinitionItem":false,"active":false,"activeOverride":false,"isDeleted":false,"keys":[5],"id":5,"typeId":"882d5518-811f-452c-a0bb-38ba25100409"},{"estimateId":2,"itemCode":"05700.102","description":"Steel monumental stair","takeoffQuantity":5,"takeoffQuantityMultiplier":1,"takeoffQuantityAdjusted":5,"takeoffUnit":"each","totalUnitCost":15000,"total":75000,"grossUnitCost":15000,"grossTotal":75000,"partNumber":"","priceCode":"","note":"","memo":"","parentItemId":null,"assemblyItemId":null,"assemblyMemberId":null,"formulaId":null,"isAssemblyDefinitionItem":false,"active":false,"activeOverride":false,"isDeleted":false,"keys":[6],"id":6,"typeId":"882d5518-811f-452c-a0bb-38ba25100409"}],"wbses":[{"code":"01","name":"GENERAL REQUIREMENTS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":1,"parentWbsId":null,"isDeleted":false,"keys":[1],"id":1,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"034000","name":"Precast Concrete","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":32,"parentWbsId":62,"isDeleted":false,"keys":[2],"id":2,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"041000","name":"Masonry Cleaning and Restoration","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":32,"parentWbsId":33,"isDeleted":false,"keys":[3],"id":3,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"057000","name":"Decorative Metal","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":32,"parentWbsId":32,"isDeleted":false,"keys":[4],"id":4,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"013113","name":"Project Coordination","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":36,"parentWbsId":31,"isDeleted":false,"keys":[5],"id":5,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"024119","name":"Selective Structure Demolition","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":36,"parentWbsId":15,"isDeleted":false,"keys":[6],"id":6,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"034104","name":"Precast Structural Concrete","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":36,"parentWbsId":2,"isDeleted":false,"keys":[7],"id":7,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"041120","name":"Masonry Cleaning and Restoration","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":36,"parentWbsId":3,"isDeleted":false,"keys":[8],"id":8,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"057100","name":"Decorative Stairs","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":36,"parentWbsId":4,"isDeleted":false,"keys":[9],"id":9,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"01000","name":"GENERAL REQUIREMENTS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":22,"parentWbsId":null,"isDeleted":false,"keys":[10],"id":10,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"02100","name":"DEMOLITION & REMEDIATION (*JED*)","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":22,"parentWbsId":null,"isDeleted":false,"keys":[11],"id":11,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"03410","name":"SUBC-PRECAST CONCRETE","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":22,"parentWbsId":null,"isDeleted":false,"keys":[12],"id":12,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"04900","name":"MASONRY RESTORATION & CLEANING","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":22,"parentWbsId":null,"isDeleted":false,"keys":[13],"id":13,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"05700","name":"ORNAMENTAL METAL","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":22,"parentWbsId":null,"isDeleted":false,"keys":[14],"id":14,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"024000","name":"Demolition","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":32,"parentWbsId":61,"isDeleted":false,"keys":[15],"id":15,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0100000","name":"GENERAL REQUIREMENTS AND FEE","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":20,"parentWbsId":null,"isDeleted":false,"keys":[16],"id":16,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0600000","name":"MASONRY","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":20,"parentWbsId":null,"isDeleted":false,"keys":[17],"id":17,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0100000","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":19,"parentWbsId":null,"isDeleted":false,"keys":[18],"id":18,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0400000","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":19,"parentWbsId":null,"isDeleted":false,"keys":[19],"id":19,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0600000","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":19,"parentWbsId":null,"isDeleted":false,"keys":[20],"id":20,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"01310","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":6,"parentWbsId":null,"isDeleted":false,"keys":[21],"id":21,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"02220","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":6,"parentWbsId":null,"isDeleted":false,"keys":[22],"id":22,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"03410","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":6,"parentWbsId":null,"isDeleted":false,"keys":[23],"id":23,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"04900","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":6,"parentWbsId":null,"isDeleted":false,"keys":[24],"id":24,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"05710","name":"","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":6,"parentWbsId":null,"isDeleted":false,"keys":[25],"id":25,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"aaaa","name":"A","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":5,"parentWbsId":null,"isDeleted":false,"keys":[26],"id":26,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"aaaa-bb","name":"B","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":5,"parentWbsId":26,"isDeleted":false,"keys":[27],"id":27,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"aaaa-cc","name":"C","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":5,"parentWbsId":26,"isDeleted":false,"keys":[28],"id":28,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"bbbb","name":"D","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":5,"parentWbsId":null,"isDeleted":false,"keys":[29],"id":29,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0400000","name":"BUILDING STRUCTURE","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":20,"parentWbsId":null,"isDeleted":false,"keys":[30],"id":30,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"013000","name":"Administrative Requirements","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":32,"parentWbsId":60,"isDeleted":false,"keys":[31],"id":31,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"05","name":"METALS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":26,"parentWbsId":null,"isDeleted":false,"keys":[32],"id":32,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"04","name":"MASONRY","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":26,"parentWbsId":null,"isDeleted":false,"keys":[33],"id":33,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"02","name":"SITEWORK","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":1,"parentWbsId":null,"isDeleted":false,"keys":[34],"id":34,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"03","name":"CONCRETE","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":1,"parentWbsId":null,"isDeleted":false,"keys":[35],"id":35,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"04","name":"MASONRY","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":1,"parentWbsId":null,"isDeleted":false,"keys":[36],"id":36,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"05","name":"METALS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":1,"parentWbsId":null,"isDeleted":false,"keys":[37],"id":37,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0110","name":"SUPERVISION & ADMIN.","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":30,"parentWbsId":1,"isDeleted":false,"keys":[38],"id":38,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0210","name":"DEMOLITION & REMEDIATION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":30,"parentWbsId":34,"isDeleted":false,"keys":[39],"id":39,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0340","name":"PRECAST CONCRETE","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":30,"parentWbsId":35,"isDeleted":false,"keys":[40],"id":40,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0490","name":"MASONRY RESTORATION & CLEANING","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":30,"parentWbsId":36,"isDeleted":false,"keys":[41],"id":41,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"0570","name":"ORNAMENTAL METAL","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":30,"parentWbsId":37,"isDeleted":false,"keys":[42],"id":42,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"01101","name":"SUPERINTENDENT","quantity":6,"unit":"week","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":34,"parentWbsId":38,"isDeleted":false,"keys":[43],"id":43,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"02124","name":"EXT. SKIN DEMOLITION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":34,"parentWbsId":39,"isDeleted":false,"keys":[44],"id":44,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"03410","name":"SUBC-PRECAST CONCRETE","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":34,"parentWbsId":40,"isDeleted":false,"keys":[45],"id":45,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"04900","name":"MASONRY RESTORATION & CLEANING","quantity":0.18580608,"unit":"SQFT","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":34,"parentWbsId":41,"isDeleted":false,"keys":[46],"id":46,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"05700","name":"ORNAMENTAL METAL","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":34,"parentWbsId":42,"isDeleted":false,"keys":[47],"id":47,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"C","name":"INTERIORS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":27,"parentWbsId":null,"isDeleted":false,"keys":[48],"id":48,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"F","name":"SPECIAL CONSTRUCTION AND DEMOLITION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":27,"parentWbsId":null,"isDeleted":false,"keys":[49],"id":49,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"Z","name":"GENERAL","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":27,"parentWbsId":null,"isDeleted":false,"keys":[50],"id":50,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"C20","name":"STAIRS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":31,"parentWbsId":48,"isDeleted":false,"keys":[51],"id":51,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"F20","name":"SELECTIVE DEMOLITION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":31,"parentWbsId":49,"isDeleted":false,"keys":[52],"id":52,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"Z10","name":"GENERAL REQUIREMENTS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":31,"parentWbsId":50,"isDeleted":false,"keys":[53],"id":53,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"C2010","name":"STAIR CONSTRUCTION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":35,"parentWbsId":51,"isDeleted":false,"keys":[54],"id":54,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"F2010","name":"BUILDING ELEMENT DEMOLITION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":35,"parentWbsId":52,"isDeleted":false,"keys":[55],"id":55,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"Z1010","name":"ADMINISTRATION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":35,"parentWbsId":53,"isDeleted":false,"keys":[56],"id":56,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"C201003","name":"METAL STAIRS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":37,"parentWbsId":54,"isDeleted":false,"keys":[57],"id":57,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"F201002","name":"SELECTIVE STRUCTURAL DEMOLITION","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":37,"parentWbsId":55,"isDeleted":false,"keys":[58],"id":58,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"Z101001","name":"PROJECT MANAGEMENT","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":37,"parentWbsId":56,"isDeleted":false,"keys":[59],"id":59,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"01","name":"GENERAL REQUIREMENTS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":26,"parentWbsId":null,"isDeleted":false,"keys":[60],"id":60,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"02","name":"EXISTING CONDITIONS","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":26,"parentWbsId":null,"isDeleted":false,"keys":[61],"id":61,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"03","name":"CONCRETE","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":26,"parentWbsId":null,"isDeleted":false,"keys":[62],"id":62,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"bbbb-cc","name":"E","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":5,"parentWbsId":29,"isDeleted":false,"keys":[63],"id":63,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"},{"code":"bbbb-cc+55","name":"F","quantity":0,"unit":"","unitCost":0,"total":0,"wbsFlags":0,"estimateId":2,"wbsTypeId":5,"parentWbsId":29,"isDeleted":false,"keys":[64],"id":64,"typeId":"500b39e6-0af5-4ba6-913d-cf3abd83d21e"}],"wbsTypes":[{"name":"CSI 3 Level","code":"CSI3Level","wbsTypeFlags":256,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[1],"id":99999,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Division","code":"Division","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":99999,"isDeleted":false,"keys":[1],"id":1,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs12","code":"Wbs12","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[2],"id":2,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs11","code":"Wbs11","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[3],"id":3,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs10","code":"Wbs10","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[4],"id":4,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs9","code":"Wbs9","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[5],"id":5,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs8","code":"Wbs8","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[6],"id":6,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs7","code":"Wbs7","wbsTypeFlags":10,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[7],"id":7,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs6","code":"Wbs6","wbsTypeFlags":10,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[8],"id":8,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs5","code":"Wbs5","wbsTypeFlags":10,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[9],"id":9,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs4","code":"Wbs4","wbsTypeFlags":10,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[10],"id":10,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs3","code":"Wbs3","wbsTypeFlags":10,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[11],"id":11,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs2","code":"Wbs2","wbsTypeFlags":10,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[12],"id":12,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Location","code":"Location","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[13],"id":13,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs13","code":"Wbs13","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[14],"id":14,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Assembly System","code":"AssemblySystem","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[15],"id":15,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Task","code":"Task","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[16],"id":16,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Supplier","code":"Supplier","wbsTypeFlags":12,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[17],"id":17,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Subcontractor","code":"Subcontractor","wbsTypeFlags":12,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[18],"id":18,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"User2","code":"User2","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[19],"id":19,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"User1","code":"User1","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[20],"id":20,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Material Class","code":"MaterialClass","wbsTypeFlags":10,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[21],"id":21,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Bid Item","code":"BidItem","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[22],"id":22,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Job Cost Category","code":"JobCostCategory","wbsTypeFlags":20,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[23],"id":23,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Category","code":"Category","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[24],"id":24,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Job Cost Phase","code":"JobCostPhase","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[25],"id":25,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Spec1","code":"Spec1","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[26],"id":26,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Div","code":"Div","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[27],"id":27,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Alternate","code":"Alternate","wbsTypeFlags":12,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[28],"id":28,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Wbs14","code":"Wbs14","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":null,"isDeleted":false,"keys":[29],"id":29,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Major Section","code":"Major","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":1,"isDeleted":false,"keys":[30],"id":30,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Maj","code":"Maj","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":27,"isDeleted":false,"keys":[31],"id":31,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Spec2","code":"Spec2","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":26,"isDeleted":false,"keys":[32],"id":32,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Assembly Group","code":"AssemblyGroup","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":15,"isDeleted":false,"keys":[33],"id":33,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Minor Section","code":"Minor","wbsTypeFlags":5,"estimateId":2,"parentWbsTypeId":30,"isDeleted":false,"keys":[34],"id":34,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Min","code":"Min","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":31,"isDeleted":false,"keys":[35],"id":35,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Spec3","code":"Spec3","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":32,"isDeleted":false,"keys":[36],"id":36,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"},{"name":"Sec","code":"Sec","wbsTypeFlags":0,"estimateId":2,"parentWbsTypeId":35,"isDeleted":false,"keys":[37],"id":37,"typeId":"64145eaa-e1b7-42ba-b2c2-50fcfe0dce02"}],"wbsLinks":[{"keys":[2,5,1],"estimateId":2,"wbsId":5,"itemId":1,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,6,2],"estimateId":2,"wbsId":6,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,7,3],"estimateId":2,"wbsId":7,"itemId":3,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,8,4],"estimateId":2,"wbsId":8,"itemId":4,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,8,5],"estimateId":2,"wbsId":8,"itemId":5,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,9,6],"estimateId":2,"wbsId":9,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,10,1],"estimateId":2,"wbsId":10,"itemId":1,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,11,2],"estimateId":2,"wbsId":11,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,12,3],"estimateId":2,"wbsId":12,"itemId":3,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,13,4],"estimateId":2,"wbsId":13,"itemId":4,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,13,5],"estimateId":2,"wbsId":13,"itemId":5,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,14,6],"estimateId":2,"wbsId":14,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,16,1],"estimateId":2,"wbsId":16,"itemId":1,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,17,4],"estimateId":2,"wbsId":17,"itemId":4,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,17,5],"estimateId":2,"wbsId":17,"itemId":5,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,18,1],"estimateId":2,"wbsId":18,"itemId":1,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,19,2],"estimateId":2,"wbsId":19,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,19,3],"estimateId":2,"wbsId":19,"itemId":3,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,19,6],"estimateId":2,"wbsId":19,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,20,4],"estimateId":2,"wbsId":20,"itemId":4,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,20,5],"estimateId":2,"wbsId":20,"itemId":5,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,21,1],"estimateId":2,"wbsId":21,"itemId":1,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,22,2],"estimateId":2,"wbsId":22,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,23,3],"estimateId":2,"wbsId":23,"itemId":3,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,24,4],"estimateId":2,"wbsId":24,"itemId":4,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,24,5],"estimateId":2,"wbsId":24,"itemId":5,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,25,6],"estimateId":2,"wbsId":25,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,26,5],"estimateId":2,"wbsId":26,"itemId":5,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,27,4],"estimateId":2,"wbsId":27,"itemId":4,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,28,2],"estimateId":2,"wbsId":28,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,28,3],"estimateId":2,"wbsId":28,"itemId":3,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,29,6],"estimateId":2,"wbsId":29,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,30,2],"estimateId":2,"wbsId":30,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,30,3],"estimateId":2,"wbsId":30,"itemId":3,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,30,6],"estimateId":2,"wbsId":30,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,43,1],"estimateId":2,"wbsId":43,"itemId":1,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,44,2],"estimateId":2,"wbsId":44,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,45,3],"estimateId":2,"wbsId":45,"itemId":3,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,46,4],"estimateId":2,"wbsId":46,"itemId":4,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,46,5],"estimateId":2,"wbsId":46,"itemId":5,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,47,6],"estimateId":2,"wbsId":47,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,57,6],"estimateId":2,"wbsId":57,"itemId":6,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,58,2],"estimateId":2,"wbsId":58,"itemId":2,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"},{"keys":[2,59,1],"estimateId":2,"wbsId":59,"itemId":1,"isDeleted":false,"typeId":"2b9ad6fa-c852-4c7f-9245-c8b21514a09a"}],"assemblyMembers":[],"assemblyMemberSpecifications":[],"formulas":[],"formulaPasses":[{"estimateId":2,"itemId":5,"add":false,"isDeleted":false,"keys":[1],"id":1,"typeId":"1d1b49b5-7f49-45f7-b7ef-e0fcce90d6dd"},{"estimateId":2,"itemId":4,"add":false,"isDeleted":false,"keys":[2],"id":2,"typeId":"1d1b49b5-7f49-45f7-b7ef-e0fcce90d6dd"},{"estimateId":2,"itemId":3,"add":false,"isDeleted":false,"keys":[3],"id":3,"typeId":"1d1b49b5-7f49-45f7-b7ef-e0fcce90d6dd"},{"estimateId":2,"itemId":2,"add":false,"isDeleted":false,"keys":[4],"id":4,"typeId":"1d1b49b5-7f49-45f7-b7ef-e0fcce90d6dd"},{"estimateId":2,"itemId":6,"add":false,"isDeleted":false,"keys":[5],"id":5,"typeId":"1d1b49b5-7f49-45f7-b7ef-e0fcce90d6dd"},{"estimateId":2,"itemId":1,"add":false,"isDeleted":false,"keys":[6],"id":6,"typeId":"1d1b49b5-7f49-45f7-b7ef-e0fcce90d6dd"}],"variables":[],"variableChoices":[],"variableValues":[],"unitOfMeasures":[],"unitAbbreviations":[],"unitTypes":[],"costCenters":[{"name":"Central","estimateId":2,"isDeleted":false,"keys":[2],"id":2,"typeId":"ebaf7931-a820-4ead-8197-51ddfb2c4d76"},{"name":"East","estimateId":2,"isDeleted":false,"keys":[3],"id":3,"typeId":"ebaf7931-a820-4ead-8197-51ddfb2c4d76"}],"connectId":null,"isDeleted":false,"keys":[2],"id":2,"typeId":"36f86237-b1bf-46f1-8a5e-4902f8c7d7f4"}'
}
