import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, throwError } from 'rxjs';
import { catchError } from "rxjs/operators";
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { UnitDto } from "apps/twineui/src/app/dto/unit-dto";
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { TranslocoService } from '@ngneat/transloco';
import { TextInputLogic, TextInputValidator } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { UnitSearchProvider, SuggestionSelection } from 'libs/twine-libraries/src/lib/common/autoComplete/SearchProviders';
import { AuthFacade } from '@hcworkspace/persist';

@Component({
  selector: 'hcworkspace-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.css']
})
export class CreateEstimateComponent {
  consts = {
    name: { minLength: EstimateDto.constraints.name.minLength, maxLength: EstimateDto.constraints.name.maxLength },
    projectSize: { maxLength: EstimateDto.constraints.size.maxLength }
  };
 
  name: TextInputLogic = new TextInputLogic();
  // Uncomment when ready
  size: TextInputLogic = new TextInputLogic(/*TextInputLogicMode.FloatingPoint*/);

  unitLogic: TextInputLogic;
  unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
  unitEscapeKeyReverts: boolean = true;
  creating: boolean = false;

  constructor(
    authFacade: AuthFacade,
    private readonly router: Router,
    private readonly estimateService: EstimateService,
    private readonly unitService: UnitService,
    private readonly translation: TranslocoService
  ) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
    this.size.validatorKey = () => this.validateProjectSizeKey();

    this.unitEscapeKeyReverts = true;
    this.unitLogic = new TextInputLogic();
    this.unitLogic.showError = false;

    authFacade.userName$.subscribe(data => this.userName = data);
  }

  private untitled: string;
  private estimates: EstimateDto[] = [];
  private userName: string;

  ngOnInit() {
    this.untitled = this.translation.translate('estimates.createEstimate.untitled');
    this.name.value = `${this.untitled} 1`;
    this.unitLogic.value = 'sqft';

    forkJoin([this.estimateService.get(), this.unitService.get<UnitDto[]>()])
    .pipe(
      catchError(error => {
        console.log("Error getting estimates and units", error);
        return throwError(error);
      })
    )
    .subscribe(
      ([estimates, units]) => {
        this.init(this.untitled, estimates, units);
      }
    );
  }

  init(untitled: string, estimates: EstimateDto[], units: UnitDto[]) {
    this.estimates = estimates;

    this.unitSearchProvider.setItems(units);
    this.unitSearchProvider.reloadSuggestions();

    const sqft = units.firstOrDefault(u => u.unit == "sqft");
    if (sqft) {
      this.unitLogic.value = sqft.unit;
    }

    // Find untitled name
    let temp: string;
    for (let i = 1; ; i++) {
      temp = `${untitled} ${i}`;
      if (!this.estimates.any(est => est.name === temp)) {
        break;
      }
    }
    this.name.value = temp;

    const elem = document.getElementById("estimate-name");
    if (elem) {
      elem.focus();
    }
  }

  get toolTipEstimateName() {
    return this.name.hasValue ? this.name.value : "";
  }

  get toolTipProjectSize() {
    return this.size.hasValue ? this.size.value : "";
  }

  get okDisabled() {
    return !this.name.hasValue || this.name.hasError || this.size.hasError || this.unitLogic.hasError;
  }

  // For suppressing below during unit test
  // Error: Cannot match any routes. URL Segment: 'estimates/12345'
  testing = false;

  onOk() {
    this.creating = true;
    // TODO: Use oldtwine's size = LocaleFormats.parseFloat(this.size.value)
    // Since TIL isn't ready for parsing, let API does it
    const unit = this.unitLogic.value; // It's UnitDto.unit
    const createDto = new CreateEstimateDto(this.userName, this.name.value, this.size.value, unit);
    this.estimateService.add(createDto)
    .subscribe(
      data => {
        this.creating = false;
        if (data) {
          if (!this.testing) {
            this.router.navigate([`/estimates/${data.id}`]);
          }
        } else {
          // Back-end returns null for duplicate
          this.name.errorCode = 'estimateAlreadyExists';
        }
      },
      error => {
        this.creating = false;
        console.log("Error adding estimate", error);
      }
    );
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

  validateNameKey(): boolean {
    if (!TextInputValidator.validateMaxLength(this.name, this.consts.name.maxLength)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(this.name);
  }

  validateNameBlur(): boolean {
    if (!TextInputValidator.validateRequired(this.name)) {
      return false;
    }

    this.name.value = this.name.value.trim();

    if (this.estimates && this.name.dirty) {
      const lower = this.name.value.toLocaleLowerCase();
      if (this.estimates.any(p => p.name.toLocaleLowerCase() === lower)) {
        this.name.errorCode = 'estimateAlreadyExists';
        return false;
      }
    }
    return true;
  }

  //Assumption of project size field validation because its pretty similar to the project fields
  validateProjectSizeKey(): boolean {
    if (this.size && this.size.hasChanges && this.size.value && this.size.value.length > 0) {
      // Allow digits, commas, periods only
      // TODO: LOC , and . for EU
      if (this.size.value.match(/^[,0-9]*\.?[0-9]+$/) === null) {
        this.size.errorCode = "fieldMustBeNumeric";
        return false;
      }
      if (this.size.value.length > this.consts.projectSize.maxLength) {
        this.size.errorCode = "fieldMustBeFewerChars";
        this.size.errorArgs = { maxLength: this.consts.projectSize.maxLength };
        return false;
      }
    }
    return TextInputValidator.clearErrorCode(this.size);
  }
}