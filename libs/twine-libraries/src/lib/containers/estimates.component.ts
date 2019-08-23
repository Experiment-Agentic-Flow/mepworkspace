import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DropdownItem } from '../common/BaseDropdown';
import { LocalizationManager } from '../common/localization/LocalizationManager';
import { TextInputLogic, TextInputLogicMode } from '../common/textinput/TextInputLogic';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarService } from "../common/snackbar/SnackbarService"
import { SnackbarEntryMessageType, SnackbarEntryActionType } from "../common/snackbar/SnackbarEntry"

// TODO: Add unit tests AND make them work w/ $
@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css', '../common/modals/bs-modal.css']
})
export class EstimatesComponent {
  menuItems: DropdownItem[] = [];
  estimates: EstimateDto[];
  // TODO: Domain models and clients
  units: {id: string, name: string}[];

  cancelText: string;
  createText: string;
  createEstimateText: string;

  name: TextInputLogic = new TextInputLogic();
  size: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);  // Or FloatingPoint?
  unitId: string;

  constructor(private readonly router: Router,
    private readonly estimateService: EstimateService,
    private readonly snackbarService: SnackbarService){
    // TODO: Validators
  }

  ngOnInit() {
    this.estimates = //this.estimatervice.get();
      this.estimateService.estimates;

    this.units = [
      {id: "1", name: "Square Feet (GSF)"}
      //,{id: "2", name: "Square Meeter (SM)"}
    ];
    this.unitId = this.units[0].id;

    const menuItem = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    this.menuItems.push(menuItem);

    this.cancelText = LocalizationManager.getElementText('Generic_Cancel');
    this.createText = LocalizationManager.getElementText('Generic_Create');
    this.createEstimateText = LocalizationManager.getElementText('Create_Estimate');
  }

  showPopup(){
    $("#popup").show();
    // These don't work
    //const elem = document.getElementById("popup");
    //elem.classList.add("show");
  }

  onCancel() {
    $("#popup").hide();
    this.name.setInitialValue("");
    this.size.setInitialValue("");
    this.unitId = this.units[0].id;
  }

  onOk() {
    const createDto = new CreateEstimateDto(this.name.value, this.size.value, this.unitId);
    const dto = this.estimateService.add(createDto);
    console.log("TODO: Server creates: " + JSON.stringify(createDto));
    console.log("Recv", dto);
    this.onCancel();
  }

  get okDisabled() {
    return !this.name.hasValue || this.name.hasError;
  }

  navigateToEstimate(id: string){
    this.router.navigate([`/estimates/${id}`]);
  }

  moreClicked(id: string) {
    const estimate = this.estimates.mustFind(est => est.id === id);
    this.showSnackbar("Estimate_Deleted", [estimate.name], SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: estimate });
    estimate.isDeleted = true;
    // TODO: Use service's
    //this.estimates.remove(estimate);
    console.log("TODO: Server soft-deletes: " + id)
  }

  // Snackbar stuff
  showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this.snackbarService.show("hcworkspace-estimates", SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
  }

  private onSnackbarUndo(data: any) {
    console.log("TODO: Server restores: " + data.item.name)
    this.onEstimateRestored(data.item);
  }

  private onEstimateRestored(estimate: EstimateDto){
    estimate.isDeleted = undefined;
  }
}
