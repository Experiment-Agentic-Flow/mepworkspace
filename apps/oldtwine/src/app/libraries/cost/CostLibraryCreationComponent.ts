import { Component, ViewChild, ChangeDetectorRef } from "@angular/core"
import { Key } from "wijmo/wijmo"
import { Location } from "@angular/common";
import { Router, ActivatedRoute } from "@angular/router"
import { EstimateServiceClient } from "../../estimating/serviceClients/EstimateServiceClient"

import { EstimateDto } from "../../estimating/dto/Estimate";
import { Estimate } from "../../estimating/spreadsheet/data/Estimate";
import { EstimateWbsTypeDto } from "../../estimating/dto/EstimateWbsType"
import { EstimateCostCenterDto } from "../../estimating/dto/EstimateCostCenter"
import { EstimateWbsServiceClient } from "../../estimating/serviceClients/EstimateWbsServiceClient"
// TODO: Cost center stuff
import { CostLibraryCreationLogic } from "../../libraries/cost/CostLibraryCreationLogic"
import { Type1ChipConfig, Type2ChipConfig, ChipItem } from "../ChipComponent"
import { ChipWbsBoxComponent } from "../../libraries/ChipWbsBoxComponent"
import { NomenclatureManager, NomenclatureItems } from "../../../common/localization/NomenclatureManager";
import { ErrorMessagesComponent } from "../../../common/components/ErrorMessagesComponent";

@Component({
    selector: "cost-library-creation",
    templateUrl: "./CostLibraryCreationComponent.html",
    styleUrls: [
        "./CostLibraryCreationComponent.css",
        "../../estimating/EstimateCreationComponent.css",
        "../../estimating/ProjectCreationComponent.css", //Using Project Creation Wizard Styles
        "../../../common/components/TextInputComponent.css"

    ],
    host: {
        "(document:keyup)": "onKeyUp($event)"
    }
})
export class CostLibraryCreationComponent extends CostLibraryCreationLogic {
    @ViewChild(ErrorMessagesComponent, { static: false }) errorMessagesComponent: ErrorMessagesComponent;

    // System WBSes, which have null EstimateId
    systemWbses: EstimateWbsTypeDto[] = [];
    costCenters: EstimateCostCenterDto[] = [];
    public createCostLibraryURL: string;
    enableOrDisableButtons: boolean = false;
    wizardCostCenterChipConfig = new Type1ChipConfig(false);
    wizardWbsChipConfig = new Type2ChipConfig();
    id: number;
    public creating: boolean;
    public showMessageMode: string;
    public message: string;
    public error: string;

    nomenclature = {
        wizard1Title: "CREATE NEW COST LIBRARY",
        wizard2Title: "WORKING WITH ADDING COST LIBRARY ITEMS",
        enableMultiDimentional: "Enable multi-dimensional pricing for items",
        multiPricingOn: "By turning this on, items will provide the ability to define multiple prices for any given item, in order to support different cost centers, or regional price differences",
        formViewTitle: "Work in Form View",
        formViewDescription: "In this view, you will work with friendly form fields in order to add items, specify cost types and ../..licable work breakdown structures",
        gridViewTitle: "Work in Grid View",
        gridViewDescription: "In this view, you will work in a traditional grid where item properties can be defined as columns"
    }

    constructor(
        private readonly location: Location,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly wbsClient: EstimateWbsServiceClient,
        private readonly costLibraryClient: EstimateServiceClient,
        public readonly nomenclatureManager: NomenclatureManager,
        private changeDetectionRef: ChangeDetectorRef
    ) {
        super(costLibraryClient);
        // this is declared in the base class
        this.nomenclatureManager = nomenclatureManager;

        this.showMessageMode = "";
        this.createCostLibraryURL = "/libraries/costs/create";
        this.creating = false;
        this.message = "";
        this.error = "";
    }

    ngOnInit() {
        this.costLibraryClient.getCostLibraries().subscribe(
            data => {
                this.costLibraries = data;
                this.createCostLibraryName();
            },
            error => this.costLibraryClient.logError("Error getting cost libraries", error));

        // Load system wbs per instance, not route
        this.wbsClient.getSystemWbses().subscribe(
            data => {
                if (data.length == 0) {
                    // TODO: Remove when system wbs are in DB
                    let names = EstimateWbsTypeDto.sampleFlatWbsTypeNames;
                    for (let i = 0; i < names.length; i++) {
                        let wbsType = new EstimateWbsTypeDto();
                        wbsType.id = i + 1;
                        wbsType.name = names[i];
                        data.push(wbsType);
                    }
                }
                this.systemWbses = data;
            },
            error => this.wbsClient.logError("Error getting system WBSes", error)
        );

        this.route.paramMap.subscribe(params => {
        })
    }

    get nomenclatureAssetTypeCostLibrary(): string {
        if (this.nomenclatureManager)
            return this.nomenclatureManager.get(NomenclatureItems.AssetTypeCostLibrary);
        return "Cost Library";
    }

    createCostLibrary() {

        if (this.name.hasValue)
            this.name.value = this.name.value.trim();

        const costLibraryObj: EstimateDto =
            {
                // projectId is now optional for cost libs
                //projectId: 1,
                name: this.name.value
            };
        let objArray = new Array<object>();

        // Show status
        this.creating = true;
        // TODO: LOC
        this.showMessageMode = this.name.hasValue ? this.showMessageModes.creating : this.showMessageModes.creatingNoName;

        this.costLibraryClient.getCostLibraries().subscribe(
            data => {
                if (data) {
                    if (data.length > 0) {
                        var existData = data.find(x => x.name === costLibraryObj.name);
                        if (existData) {
                            // show Error Message
                            //this.creationError("Duplicate Cost Library Name");
                            this.name.errorCode = "FieldDataError_NameAlreadyExists";
                            this.name.errorArgs = { assetType: this.nomenclatureAssetTypeCostLibrary };
                            return;
                        }
                    }
                }

            },
            error => this.costLibraryClient.logError("Error getting cost libraries", error)
        );
        this.costLibraryClient.addCostLibrary(costLibraryObj, objArray).subscribe(data => {
            this.creationCompleted(data);
        },
            error => {
                this.creationError(error);
            });
    }

    creationCompleted(costLibrary: EstimateDto) {
        this.creating = false;
        this.showMessageMode = this.name.hasValue ? this.showMessageModes.created : this.showMessageModes.createdNoName;
        this.router.navigate([`/libraries/costs/${costLibrary.id}`]);
    }
    creationError(error) {
        // TODO
        console.log(error);
        alert(error);
    }

    // use arrow function to capture 'this' in case this function is as passed to a child component
    public errorMessageGetter = (code: string, args: object | string[]) => {
        let message = "";
        if (code) {
            if (this.errorMessagesComponent)
                message = this.errorMessagesComponent.get(code, args);
        }

        return message;
    };

    public showMessageModes = {
        creating: "creating",
        created: "created",
        creatingNoName: "creatingNoName",
        createdNoName: "createdNoName",
    }

    //Get Cost Library Name
    get costLibraryName(): string {
        let name = "";
        if (this.name.hasValue)
            name = this.name.value;

        return name;
    }

    addCostCenters(value: string, costcenter: ChipWbsBoxComponent) {
        let center = new EstimateCostCenterDto();
        //TODO: Assign Id
        center.name = value;
        this.costCenters.push(center);
        costcenter.addChip(center, true);
    }

    items: ChipItem[];

    removeCostCenter(chipItem: ChipItem) {
        let item = this.costCenters.firstOrDefault(i => i.name == chipItem.text);

        this.costCenters.remove(item);
    }

    costCenterChip: ChipWbsBoxComponent;

    setSwitchOnOrOff() {
        this.enableOrDisableButtons = !this.enableOrDisableButtons;
    }

    onTabKeySwitchGroup(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.setSwitchOnOrOff();
        }
    }
    setSwitchRadioOn() {
        if (this.enableOrDisableButtons && !this.name.hasError)
            this.enableOrDisableButtons = !this.enableOrDisableButtons;
    }
    setSwitchRadioOff() {
        if (this.enableOrDisableButtons === false && !this.name.hasError)
            this.enableOrDisableButtons = !this.enableOrDisableButtons;
    }

    onTabRadioSwitchOn(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.setSwitchRadioOn();
            event.preventDefault();
        }
    }
    onTabRadioSwitchOff(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.setSwitchRadioOff();
            event.preventDefault();
        }
    }

    errorFocus() {
        if (this.name.value.length > 0) {
            return !this.name.hasError
        }
        else {
            return this.name.hasError
        }
    }

    cancel() {
        if (this.router.url.match(this.createCostLibraryURL)) {
            this.router.navigate(['/libraries']);
        }
    }

    private onKeyUp(event: KeyboardEvent) {
        switch (event.keyCode) {
            case Key.Escape:
                this.cancel();
                break;
        }
    }

    onTabKeyEscape(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.cancel();
        }
    }
    next() {
        const oldStep = this.step;
        super.next();

        if (this.step === oldStep) {
            this.createCostLibrary();
        }
    }

}
