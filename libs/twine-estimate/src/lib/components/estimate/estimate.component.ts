import { Component, ViewChild } from "@angular/core";
import { BsComponentModalComponent } from "libs/twine-libraries/src/lib/common/modals/bs-component-modal.component";
import { AddEstimateItemComponent } from "../add-estimate-item/add-estimate-item.component";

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
    @ViewChild('estimateAddItem', { static: false }) estimateAddItem: AddEstimateItemComponent;

    showEstimateAddItemPopup() {
        if (this.estimateAddItemPopup) {
            //Dont remove commented below. Need for future use.
            //this.estimateAddItem.initialize();
            this.estimateAddItemPopup.show();
        }
    }

    hideEstimateAddItemPopup() {
        if(this.estimateAddItemPopup){
            this.estimateAddItemPopup.hide();
            //Dont remove commented below. Need for future use.
            //this.estimateAddItem.clear();
        }
    }
}