import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntil } from "rxjs/operators";
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate";
import { TranslocoService } from '@ngneat/transloco';
import { TextInputLogic, TextInputValidator } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { UnitSearchProvider, SuggestionSelection } from 'libs/twine-libraries/src/lib/common/autoComplete/SearchProviders';
import { AuthFacade } from '@hcworkspace/persist';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { EstimatesFacade } from 'libs/twine-persist/src/lib/+state/estimates/estimates.facade';
import { Subject } from 'rxjs';

@Component({
  selector: 'hcworkspace-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.css']
})
export class CreateEstimateComponent implements OnInit, OnDestroy {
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
  ngUnSubscribe = new Subject();

  constructor(
    authFacade: AuthFacade,
    private readonly router: Router,
    private readonly translation: TranslocoService,
    private readonly unitsFacade: UnitsFacade,
    private readonly estimatesFacade: EstimatesFacade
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

    this.estimatesFacade.allEstimates$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(estimates => {
      if (estimates) {
        this.estimates = estimates;

        let temp: string;
        for (let i = 1; ; i++) {
          temp = `${this.untitled} ${i}`;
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
    })

    this.unitsFacade.allUnits$.subscribe(units => {
      if (units) {
        this.unitSearchProvider.setItems(units);
        this.unitSearchProvider.reloadSuggestions();

        const sqft = units.firstOrDefault(u => u.unit == "sqft");
        if (sqft) {
          this.unitLogic.value = sqft.unit;
        }
      }
    })

    this.estimatesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
      if (error) {
        if (error.type === 'load') {
          console.log("Error getting estimates", error.message)
        }
        else if (error.type === 'create') {
          this.creating = false;

          if (error.message === 'estimateAlreadyExists') {
            this.name.errorCode = 'estimateAlreadyExists';
          }
          else {
            console.log("Error occured while creating estimate", error.message);
          }
        }
      }
    });

    this.estimatesFacade.createdEstimate$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(estimateId => {
      if (estimateId) {
        this.creating = false;
        this.router.navigate([`/estimates/${estimateId}`]);
      }
    })

    this.estimatesFacade.loadAll();
    this.unitsFacade.loadAllUnits();
  }

  ngOnDestroy() {
    this.estimatesFacade.clearEstimatesState();
    this.unitsFacade.clearUnits();
    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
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

  onOk() {
    this.creating = true;
    // TODO: Use oldtwine's size = LocaleFormats.parseFloat(this.size.value)
    // Since TIL isn't ready for parsing, let API does it
    const unit = this.unitLogic.value; // It's UnitDto.unit
    const createDto = new CreateEstimateDto(this.userName, this.name.value, this.size.value, unit);
    this.estimatesFacade.createEstimate(createDto);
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