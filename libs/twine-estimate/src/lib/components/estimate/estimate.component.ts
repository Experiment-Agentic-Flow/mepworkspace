import { Component, ViewChild } from "@angular/core";
import { ActivatedRoute } from '@angular/router';

import { CommandInfo } from "../../../../../twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
import { CommandRouter } from "../../../../../twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
import { LocalizationManager } from "../../../../../twine-libraries/src/lib/common/localization/LocalizationManager"
import { RibbonMenuCommand, RibbonButtonCommand, RibbonDropDownCommand, RibbonColorPickerCommand } from "../../../../../twine-libraries/src/lib/common/ribbonbar/RibbonCommands"

import { EstimateVM } from "apps/twineui/src/app/viewModel/estimate-vm";
import { BsComponentModalComponent } from "libs/twine-libraries/src/lib/common/modals/bs-component-modal.component";

// = Old TWINE's PageComponent
@Component({
    selector: "twine-estimate",
    templateUrl: "./estimate.component.html",
    styleUrls: [
        "./estimate.component.css"
    ]
})
export class EstimateComponent {
    @ViewChild('estimateAddItemPopup', { static: false }) estimateAddItemPopup: BsComponentModalComponent;

    showEstimateAddItemPopup() {
        if (this.estimateAddItemPopup) {
            this.estimateAddItemPopup.show();
        }
    }

    hideEstimateAddItemPopup() {
        if(this.estimateAddItemPopup){
            this.estimateAddItemPopup.hide();
        }
    }
}