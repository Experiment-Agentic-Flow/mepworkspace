// TODO: LOC
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import * as $ from "jquery";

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
import { WaitingTextLogic } from "../../../../../libs/twine-libraries/src/lib/common/WaitingTextLogic";
import { nameof } from "../utils/nameof";

// Note: Unit tests can't work w/ $() yet
@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css', '../common/modals/bs-modal.css']
})
export class EstimatesComponent {
  menuItems: DropdownItem[] = [];
  // TODO
  get estimates(): EstimateDto[] {
    return this.estimateService.estimates
  }
  sortColumn: string = nameof<EstimateDto>('lastModified');
  sortAscending: boolean = false;
  arrowIcon: string;

  // TODO: Move to wizard
  units: UnitDto[];
  cancelText: string;
  createText: string;
  createEstimateText: string;

  readonly loadingEstimates: WaitingTextLogic;

  consts = {
    name: { minLength: EstimateDto.constraints.name.minLength, maxLength: EstimateDto.constraints.name.maxLength }
  };

  name: TextInputLogic = new TextInputLogic();
  size: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  unitId: string;

  constructor(private readonly router: Router,
    private readonly estimateService: EstimateService,
    private readonly snackbarService: SnackbarService,
    public readonly dateTimeFormats: DateTimeFormats) {

    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
    this.size.validatorKey = () => this.validateProjectSizeKey();

    // TODO: LOC
    this.loadingEstimates = new WaitingTextLogic("Loading Estimates list");
  }

  ngOnInit() {
    // TODO: Uncomment when ready
    //this.loadingEstimates.start();

    // TODO
    //this.estimates = this.estimateService.get();

    this.arrowIcon = 'ticons-' + (this.sortAscending? 'arrow_upward' : 'arrow_downward');
    this.sortByColumn();

    this.units = []
    let unit = new UnitDto()
    unit.id = "1";
    unit.name = "Square Feet (GSF)"
    this.units.push(unit);
    this.unitId = this.units[0].id;
    //this.loadingEstimates.stop();

    this.menuItems.push(new DropdownItem(LocalizationManager.getElementText('Generic_Delete')));

    this.cancelText = LocalizationManager.getElementText('Generic_Cancel');
    this.createText = LocalizationManager.getElementText('Generic_Create');
    this.createEstimateText = LocalizationManager.getElementText('Create_Estimate');
    this.untitled = LocalizationManager.getElementText('Untitled');
  }

  showSortIcon(columnName: string): boolean {
    return this.estimates.any(est => !est.isDeleted) && this.sortColumn == columnName;
  }

  sort(columnName: string) {
    this.sortColumn = columnName;
    this.sortAscending = !this.sortAscending;
    this.arrowIcon = 'ticons-' + (this.sortAscending? 'arrow_upward' : 'arrow_downward');
    this.sortByColumn();
  }

  private sortByColumn() {
    switch (this.sortColumn) {
      case nameof<EstimateDto>('name'):
        if (this.sortAscending) {
          this.estimateService.estimates = this.estimates.sort((a, b) => a.name.localeCompare(b.name));
        } else {
          this.estimateService.estimates = this.estimates.sort((a, b) => b.name.localeCompare(a.name));
        }
        break;
      case nameof<EstimateDto>('lastModifiedBy'):
        if (this.sortAscending) {
          this.estimateService.estimates = this.estimates.sort((a, b) => a.lastModifiedBy.localeCompare(b.lastModifiedBy));
        } else {
          this.estimateService.estimates = this.estimates.sort((a, b) => b.lastModifiedBy.localeCompare(a.lastModifiedBy));
        }
        break;
      case nameof<EstimateDto>('lastModified'):
        if (this.sortAscending) {
          this.estimateService.estimates = this.estimates.sort((a, b) => (new Date(a.lastModified).getTime() - new Date(b.lastModified).getTime()));
        } else {
          this.estimateService.estimates = this.estimates.sort((a, b) => (new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()));
        }
        break;
    }
  }

  navToCreate() {this.router.navigate(["/estimates/create"]);}

  // TODO: Move to wizard
  private untitled: string;

  showPopup() {
    // Find untitled name
    let temp: string;
    for (let i = 1; ; i++) {
      temp = `${this.untitled} ${i}`;
      if (!this.estimates.any(est => est.name === temp)) {
        break;
      }
    }
    this.name.value = temp;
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
    // Since TIL isn't ready for parsing, let API does it
    const createDto = new CreateEstimateDto(this.name.value, this.size.value, this.unitId);
    const dto = this.estimateService.add(createDto);
    console.log("TODO: Server creates: " + JSON.stringify(createDto));
    console.log("Recv", dto);
    this.onCancel();
  }

  get okDisabled() {
    return !this.name.hasValue || this.name.hasError;
  }

  navigateToEstimate(id: string) {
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

  get toolTipEstimateName() {
    return this.name.hasValue ? this.name.value : "";
  }

  // Snackbar stuff
  showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this.snackbarService.show("hcworkspace-estimates", SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
  }

  private onSnackbarUndo(data: any) {
    console.log("TODO: Server restores: " + data.item.name)
    this.onEstimateRestored(data.item);
  }

  private onEstimateRestored(estimate: EstimateDto) {
    estimate.isDeleted = undefined;
  }

  private validateNameKey(): boolean {
    if (!this.name.value.isAlphaNumericSpecials()) {
      this.name.errorCode = "fieldMustBeSpecial";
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
        this.name.errorCode = "nameAlreadyExists";
        //this.name.errorArgs = { assetType: this.nomenclatureAssetTypeEstimate };
        return false;
      }
    }
    return true;
  }

  //Assumption of project size field validation because its pretty similar to the project fields
  private validateProjectSizeKey(): boolean {
    // Allow digits, commas, periods only
    // TODO: LOC , and . for EU
    if (this.size.value.match(/^[,0-9]*\.?[0-9]+$/) === null) {
      this.size.errorCode = "fieldMustBeNumeric";
      return false;
    }
    if (this.size.value.length > this.size.maxNumberLength) {
      this.size.errorCode = "fieldMustBeFewerChars";
      this.size.errorArgs = { maxLength: this.size.maxNumberLength };
      return false;
    }
    return TextInputValidator.clearErrorCode(this.size);
  }
}
