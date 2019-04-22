import { Component, Input } from "@angular/core";
import { Estimate } from "../../estimating/spreadsheet/data/Estimate";
import { WbsType } from "../../estimating/spreadsheet/data/WbsType";
import { CostCenter } from "../../estimating/spreadsheet/data/CostCenter";
import { CostLibraryLogic } from "../../libraries/cost/CostLibraryLogic";
import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";

/**
 * Settings panel for Cost Libraries.
 */
@Component({
    selector: "cost-library-settings",
    templateUrl: "./CostLibrarySettingsComponent.html",
    styleUrls: [
        "./CostLibrarySettingsComponent.css"
    ]
})
export class CostLibrarySettingsComponent {

    @Input() libraryLogic: CostLibraryLogic;

    get estimate(): Estimate {
        return this.libraryLogic.library;
    }

    get wbsTypes(): WbsType[] {
        return this.libraryLogic.wbsTypesToDisplayAsChips;
    }

    get costCenters(): CostCenter[] {
        return this.libraryLogic.costCentersToDisplayAsChips;
    }

    constructor(public readonly dateTimeFormats: DateTimeFormats) {
    }

    beginEdit() {

    }
}
