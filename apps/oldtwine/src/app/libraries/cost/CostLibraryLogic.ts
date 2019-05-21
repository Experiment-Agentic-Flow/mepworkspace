import { StringPair } from "../../estimating/StringPair"
import { EstimateDto } from "../../estimating/dto/Estimate"
import { EstimateWbsTypeDto } from "../../estimating/dto/EstimateWbsType"
import { EstimateCostCenterDto } from "../../estimating/dto/EstimateCostCenter"
import { TextInputLogic } from "../../../../../../libs/twine-libraries/src/lib/components/costlibraries/common/TextInputLogic"
import { NameSearchProvider } from "../../../../../../libs/twine-libraries/src/lib/common/autoComplete/SearchProviders"
import { Estimate } from "../../estimating/spreadsheet/data/Estimate"
import { WbsItem } from "../../estimating/spreadsheet/data/WbsItem";
import { WbsType } from "../../estimating/spreadsheet/data/WbsType";
import { WbsTypeFlags } from '../../estimating/dto/WbsTypeFlags';
import { CostCenter } from "../../estimating/spreadsheet/data/CostCenter";

// Logic for CostLibraryComponent
export class CostLibraryLogic {
    library: Estimate;
    private _wbsTypes: WbsType[];
    private _selectedWbsTypes: WbsType[];
    private _costCenters: CostCenter[];
    private _selectedCostCenters: CostCenter[];
    showTheseCostCenters: CostCenter[];
    showTheseWbsTypes: WbsType[] = [];

    readonly breadcrumbItems: StringPair[] = [];


    // System WBSes, which have null EstimateId
    systemWbsTypes: EstimateWbsTypeDto[] = [];
    readonly wbsTypeSearchProvider = new NameSearchProvider<EstimateWbsTypeDto>();
    readonly wbsTypeSearchLogic = new TextInputLogic();

    readonly costCenterSearchProvider = new NameSearchProvider<CostCenter>();
    readonly costCenterSearchLogic = new TextInputLogic();

    constructor() {
        this.costCenterSearchLogic.validatorKey = () => this.validateCostCenterKey();
        this.showTheseCostCenters = [];
        this._selectedWbsTypes = [];
        this._selectedCostCenters = [];
    }

    // we only show wbsType chips for types that have no parent (e.g. we exclude Division, Major, Minor in favor of CSI-3-level)
    get wbsTypesToDisplayAsChips(): WbsType[] {
        if (!this.library)
            return [];

        if (!this._wbsTypes) {
            this._wbsTypes = [];
            this.library.wbsTypes.forEach(w => {
                if (!w.parentWbsType)
                    this._wbsTypes.push(w);
            });
        }

        return this._wbsTypes;
    }

    get selectedWbsTypes(): WbsType[] {
        return this._selectedWbsTypes;
    }

    set selectedWbsTypes(wbsTypes: WbsType[]) {
        this._selectedWbsTypes = wbsTypes

        let show: WbsType[] = [];
        this._selectedWbsTypes.forEach(wt => {
            if (wt.isHierarchyHeadPlaceholderType) {
                let descendents = this.getDescendentWbsTypes(wt);
                if (descendents && descendents.length)
                    show.push(descendents[descendents.length - 1]);
            } else {
                show.push(wt);
            }
        });


        this.showTheseWbsTypes.clear();

        let sorted = show.sort((wt1: WbsType, wt2: WbsType) => wt1.name < wt2.name ? -1 : (wt1.name > wt2.name ? 1 : 0));

        sorted.forEach(wt => {
            this.showTheseWbsTypes.push(wt);
        });
    }

    getDescendentWbsTypes(wbsType: WbsType): WbsType[] {
        let wbsTypes = wbsType.estimate ? wbsType.estimate.wbsTypes.getAll() : [];
        let descendents: WbsType[] = [];
        while (wbsType) {
            let child = wbsTypes.firstOrDefault(wt => wt.parentWbsTypeId == wbsType.id);
            if (!child)
                break;

            descendents.push(child);

            wbsType = child;
        }

        return descendents;
    }

    getTopAncestorWbsType(wbsType: WbsType): WbsType {
        while (wbsType.parentWbsType) {
            wbsType = wbsType.parentWbsType;
        }

        return wbsType;
    }

    get selectedCostCenters(): CostCenter[] {
        return this._selectedCostCenters;
    }

    set selectedCostCenters(costCenters: CostCenter[]) {
        this._selectedCostCenters = costCenters

        this.showTheseCostCenters.clear();

        let sorted = this._selectedCostCenters.sort((cc1: CostCenter, cc2: CostCenter) => cc1.name < cc2.name ? -1 : (cc1.name > cc2.name ? 1 : 0));

        sorted.forEach(cc => {
            this.showTheseCostCenters.push(cc);
        });
    }


    get costCentersToDisplayAsChips(): CostCenter[] {
        if (!this.library)
            return [];

        if (!this._costCenters) {
            this._costCenters = this.library.costCenters.getAll();
        }

        return this._costCenters;
    }

     // TODO: Get system wbses; service client may cache them
    // TODO: Remove when system wbses and cost libraries are available
    private mockSystemWbsTypes(data: EstimateWbsTypeDto[]) {
        if (data.length == 0) {
            let names = EstimateWbsTypeDto.sampleFlatWbsTypeNames;
            for (let i = 0; i < names.length; i++) {
                let wbsType = new EstimateWbsTypeDto();
                wbsType.id = i + 1;
                wbsType.name = names[i];
                wbsType.code = `Wbs Type ${wbsType.id}`;
                wbsType.wbsTypeFlags = WbsTypeFlags.None;
                data.push(wbsType);
            }
            console.log(`Mocked ${data.length} system wbstypes`);
        } else {
            console.log(`Got ${data.length} system wbstypes`);
        }

        this.systemWbsTypes = data.sort((a, b) => {
            let aname = Object.throwIfUndefined(a.name);
            let bname = Object.throwIfUndefined(b.name);
            if (aname > bname) return 1;
            if (aname < bname) return -1;
            return 0;
        });

        // Use them as search source
        this.wbsTypeSearchProvider.setItems(this.systemWbsTypes);
    }

    // TODO: Remove when system wbses and cost libraries are available
    protected mockLibrary(library: Estimate) {
        // Mock system wbses
        this.mockSystemWbsTypes([]);

        this.library = library;
        console.log(`Got cost lib: ${library.name}`);

        // Mock the library's wbse types to avoid adding them every time
        if (this.library.wbsTypes.length == 0) {
            for (let i = 0; i < this.systemWbsTypes.length; i++) {
                let sys = this.systemWbsTypes[i];
                let wbsItem = new WbsType(library, i + 1, Object.throwIfUndefined(sys.name), Object.throwIfUndefined(sys.code), Object.throwIfUndefined(sys.wbsTypeFlags));
                this.library.wbsTypes.add(wbsItem);
            }

            console.log(`Added ${this.library.wbsItems.length} mock wbs types to lib`);
        }

        // Mock the library's cost centers to avoid adding them every time
        if (this.library.costCenters.length == 0) {
            ["East", "North", "South", "West"].forEach((item, index) => {
                let id = index + 1;
                let center = new CostCenter(library, id, item, `Code ${id}`);
                library.costCenters.add(center);
            });
            console.log(`Added ${this.library.costCenters.length} cost centers to lib`);
        }

        // But keep this
        this.costCenterSearchProvider.setItems(this.library.costCenters.getAll());
    }

    private validateCostCenterKey(): boolean {
        if (!this.costCenterSearchLogic.hasValue || this.costCenterSearchLogic.value.trim() == "") {
            this.costCenterSearchLogic.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        this.costCenterSearchLogic.errorCode = "";
        return true;
    }

    removeWbsType(wbsType: WbsType): void {
        // TODO: Actually remove.
        alert(`TODO: Delete wbs type ${wbsType.name}`);
    }

    removeCostCenter(costCenter: CostCenter): void {
        // TODO: Actually remove.
        alert(`TODO: Delete cost center ${costCenter.name}`);
    }
}
