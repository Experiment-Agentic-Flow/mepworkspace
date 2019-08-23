import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DropdownItem } from '../common/BaseDropdown';
import { LocalizationManager } from '../common/localization/LocalizationManager';
import { TextInputLogic, TextInputLogicMode, TextInputValidator } from '../common/textinput/TextInputLogic';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarService } from "../common/snackbar/SnackbarService"
import { SnackbarEntryMessageType, SnackbarEntryActionType } from "../common/snackbar/SnackbarEntry"
import { DateTimeFormats } from "../common/localization/DateTimeFormats";
import { UnitDto } from "apps/twineui/src/app/dto/unit-dto";

// Note: Unit tests can't work w/ $() yet
@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css', '../common/modals/bs-modal.css']
})
export class EstimatesComponent {
  menuItems: DropdownItem[] = [];
  estimates: EstimateDto[];
  units: UnitDto[];

  cancelText: string;
  createText: string;
  createEstimateText: string;

  consts = {
    name: {minLength: EstimateDto.constraints.name.minLength, maxLength: EstimateDto.constraints.name.maxLength}
  };

  name: TextInputLogic = new TextInputLogic();
  size: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  unitId: string;

  constructor(private readonly router: Router,
    private readonly estimateService: EstimateService,
    private readonly snackbarService: SnackbarService,
    public readonly dateTimeFormats: DateTimeFormats){
    
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
    this.size.validatorKey = () => this.validateProjectSizeKey();
  }

  ngOnInit() {
    // TODO
    this.estimates = //this.estimateService.get();
      this.estimateService.estimates;

    this.units = [
      new UnitDto("1", "Square Feet (GSF)")
      //,new UnitDto("2", "Square Meeter (SM)")
    ];
    this.unitId = this.units[0].id;

    this.menuItems.push(new DropdownItem(LocalizationManager.getElementText('Generic_Delete')));

    this.cancelText = LocalizationManager.getElementText('Generic_Cancel');
    this.createText = LocalizationManager.getElementText('Generic_Create');
    this.createEstimateText = LocalizationManager.getElementText('Create_Estimate');
  }

  showPopup(){
    $("#popup").show();
  }

  onCancel() {
    $("#popup").hide();
    // Reset
    this.name.setInitialValue("");
    this.size.setInitialValue("");
    this.unitId = this.units[0].id;
  }

  onOk() {
    // TODO: Use oldtwine's size = LocaleFormats.parseFloat(this.size.value)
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

  private validateNameKey(): boolean {
    if (!this.name.value.isAlphaNumericSpecials()) {
        this.name.errorCode = "FieldDataError_FieldMustBeSpecial";
        return false;
    }    
    if (!TextInputValidator.validateMaxLength(this.name, this.consts.name.maxLength) || 
        !TextInputValidator.validateMinLength(this.name, this.consts.name.minLength)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(this.name);
  }

  private validateNameBlur(): boolean {
    if (!TextInputValidator.validateRequired(this.name)) {
      return false;
    }
    if (this.estimates && this.name.dirty) {
      if (this.estimates.any(p => p.name === this.name.value)) {
        this.name.errorCode = "FieldDataError_NameAlreadyExists";
        //this.name.errorArgs = { assetType: this.nomenclatureAssetTypeEstimate };
        return false;
      }
    }
    return true;
  }

  //Assumption of project size field validation because its pretty similar to the project fields
  private validateProjectSizeKey(): boolean {
    return this.validateNumericKey(this.size, true);
  }

  // TODO: create a better float validator
  private isFloat(text: string): boolean {
    // allow digits, spaces, commas, periods
    return text.match(/^[,0-9 \.]*$/) !== null;
  }

  private validateNumericKey(logic: TextInputLogic, isFloat: boolean): boolean {
    if (!logic.hasValue) {
        // Clear error for optional input
        logic.errorCode = "";
        return true;
    }

    // largest useful max integer is approx 9E^16, so we will go with 15 here
    // and for floats, 30 digits is quite reasonable
    let maxLength = isFloat ? 30 : 15;

    if (logic.value.length > maxLength) {
        logic.errorCode = "FieldDataError_FieldMustBeFewerChars";
        logic.errorArgs = { maxLength: maxLength };
        return false;
    }

    const res = isFloat ? this.isFloat(logic.value) : logic.value.isInt();

    logic.errorCode = res ? "" : "FieldDataError_FieldMustBeNumeric";
    return res;
  }
}
