import { Component, ViewChild } from "@angular/core";
import { BsComponentModalComponent } from "libs/twine-libraries/src/lib/common/modals/bs-component-modal.component";
import { AddEstimateItemComponent } from "../add-estimate-item/add-estimate-item.component";
import { EstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { EstimateService } from "libs/twine-persist/src/lib/estimates/services/estimate.service";
import { Router } from "@angular/router";
import { AppconfigFacade } from "@hcworkspace/twine-persist";

// = Old TWINE's PageComponent
@Component({
  selector: "twine-estimate",
  templateUrl: "./estimate.component.html",
  styleUrls: [
    "./estimate.component.css"
  ]
})
export class EstimateComponent {
  estimate: EstimateDto;

  @ViewChild('estimateAddItemPopup', { static: false }) estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem', { static: false }) estimateAddItem: AddEstimateItemComponent;

  constructor(private readonly estimateService: EstimateService, private router: Router, private appconfigFacade: AppconfigFacade) { }

  ngOnInit() {
    let estimateId = this.router.url.split('/')[2];
    this.estimate = this.estimateService.getById(estimateId);
    this.appconfigFacade.setNavMenuExpand(false);
  }

  showEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      //Dont remove commented below. Need for future use.
      this.estimateAddItem.initialize();
      this.estimateAddItemPopup.show();
    }
  }

  hideEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      this.estimateAddItemPopup.hide();
      //Dont remove commented below. Need for future use.
      //this.estimateAddItem.clear();
    }
  }
}
