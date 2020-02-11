import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TextInputLogic, TextInputLogicMode, TextInputValidator } from '../../../common/textinput/TextInputLogic';
import { UnitSearchProvider, SuggestionSelection } from "../../../common/autoComplete/SearchProviders"
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { UnitDto } from "apps/twineui/src/app/dto/unit-dto";
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';

@Component({
  selector: 'hcworkspace-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.css']
})
export class CreateEstimateComponent {
  getElementText = LocalizationManager.getElementText;

  consts = {
    name: { minLength: EstimateDto.constraints.name.minLength, maxLength: EstimateDto.constraints.name.maxLength }
  };

  name: TextInputLogic = new TextInputLogic();
  // Uncomment when ready
  size: TextInputLogic = new TextInputLogic(/*TextInputLogicMode.FloatingPoint*/);

  unitLogic: TextInputLogic;
  unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
  unitEscapeKeyReverts: boolean = true;

  constructor(
    private readonly router: Router,
    private readonly estimateService: EstimateService,
    private readonly unitService: UnitService
  ) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
    this.size.validatorKey = () => this.validateProjectSizeKey();

    this.unitEscapeKeyReverts = true;
    this.unitLogic = new TextInputLogic();
    this.unitLogic.showError = false;
  }

  private untitled: string;
  // TODO
  get estimates(): EstimateDto[] {
    return this.estimateService.estimates
  }

  ngOnInit() {
    this.untitled = LocalizationManager.getElementText('Untitled');

    // TODO: Use forkJoin w/ estimateService
    //this.estimates = this.estimateService.get();
    this.unitService.get<UnitDto[]>().subscribe(
      (data: UnitDto[]) => {
        this.unitSearchProvider.setItems(data);
        this.unitSearchProvider.reloadSuggestions();

        const sqft = data.firstOrDefault(u => u.unit == "sqft");
        if (sqft) {
          this.unitLogic.value = sqft.unit;
        }

        // Find untitled name
        let temp: string;
        for (let i = 1; ; i++) {
          temp = `${this.untitled} ${i}`;
          if (!this.estimates.any(est => est.name === temp)) {
            break;
          }
        }
        this.name.value = temp;
      },
      error => console.log("Error getting units", error)
    );
  }

  get toolTipEstimateName() {
    return this.name.hasValue ? this.name.value : "";
  }

  get okDisabled() {
    return !this.name.hasValue || this.name.hasError || this.size.hasError || this.unitLogic.hasError;
  }

  onOk() {
    // TODO: Use oldtwine's size = LocaleFormats.parseFloat(this.size.value)
    // Since TIL isn't ready for parsing, let API does it
    const unit = this.unitLogic.value; // It's UnitDto.unit
    const createDto = new CreateEstimateDto(this.name.value, this.size.value, unit);
    const dto = this.estimateService.add(createDto);
    console.log("TODO: Server creates: ", JSON.stringify(createDto), dto);

    this.router.navigate([`/estimates/${dto.id}`]);
  }

  onSuggestionSelected(selected: SuggestionSelection) {
    const value = this.unitSearchProvider.getSelectedValue(selected);
    this.unitLogic.value = value;
  }

  onSuggestionEntered(acId: string) {
    if (this.unitLogic.hasValue) {
      const value = this.unitSearchProvider.getEnteredValue(this.unitLogic.value);
      if (!value) {
          this.unitLogic.errorCode = "noMatchesFound"
      }
    }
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