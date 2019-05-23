import { Component, Input } from "@angular/core";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { CostCenterVM } from "apps/twineui/src/app/viewModel/costcenter";
import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";

/**
 * Settings panel for Cost Libraries.
 */
@Component({
    selector: "cost-library-settings",
    templateUrl: "./cost-library-settings.component.html",
    styleUrls: [
        "./cost-library-settings.component.css"
    ]
})
export class CostLibrarySettingsComponent {

    @Input() library: LibraryDataVM;

    get wbsTypes(): WbsTypeVM[] {
        return this.library.wbsTypes;
    }

    get costCenters(): CostCenterVM[] {
        return this.library.costCenters;
    }

    constructor(public readonly dateTimeFormats: DateTimeFormats) {
    }

    beginEdit() {

    }
}
