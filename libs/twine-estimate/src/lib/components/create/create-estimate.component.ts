import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntil } from "rxjs/operators";
import { TranslocoService } from '@ngneat/transloco';
import { TextInputLogic, TextInputLogicMode, TextInputValidator } from '@hcworkspace/twine-libraries';
import { UnitSearchProvider, SuggestionSelection } from '@hcworkspace/twine-libraries';
import { AuthFacade } from '@hcworkspace/persist';
import { UnitsFacade, MEPEstimateDto, CreateMEPEstimateDto } from '@hcworkspace/twine-persist';
import { EstimatesFacade } from '@hcworkspace/twine-persist';
import { Subject } from 'rxjs';

@Component({
  selector: 'hcworkspace-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.css']
})
export class CreateEstimateComponent implements OnInit, OnDestroy {
  consts = {
    name: { minLength: MEPEstimateDto.constraints.name.minLength, maxLength: MEPEstimateDto.constraints.name.maxLength },
    projectSize: { maxLength: MEPEstimateDto.constraints.size.maxLength }
  };

  name: TextInputLogic = new TextInputLogic();
  size: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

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

  untitled: string;
  estimates: MEPEstimateDto[] = [];
  private userName: string;

  ngOnInit() {
    this.untitled = this.translation.translate('estimates.createEstimate.untitled');
    this.name.value = `${this.untitled} 1`;
    this.unitLogic.value = 'sqft';

    this.estimatesFacade.allEstimates$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(estimates => {
      if (estimates && !this.creating) {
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

    this.unitsFacade.allUnitOfMeasureAndMetadata$.subscribe(units => {
      if (units) {
        this.unitSearchProvider.setItems(units.uom);
        this.unitSearchProvider.reloadSuggestions();

        const sqft = units.uom.firstOrDefault(u => u.unit === "sqft");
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
        this.router.navigate([`/estimates/${estimateId}`]);
      }
    })

    this.estimatesFacade.loadAll();
    this.unitsFacade.loadAllUnitOfMeasureAndMetadata();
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
    const createDto = new CreateMEPEstimateDto(this.userName, this.name.value, this.size.floatingPointValue, unit);
    this.estimatesFacade.createEstimate(createDto);
  }

  onSuggestionSelected(selected: SuggestionSelection) {
    this.unitLogic.errorCode = "";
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
    return EstimateValidator.validateNameKey(this.name, this.consts.name.maxLength);
  }

  validateNameBlur(): boolean {
    return EstimateValidator.validateNameBlur(this.name, this.estimates);
  }

  validateProjectSizeKey(): boolean {
    return EstimateValidator.validateProjectSizeKey(this.size, this.consts.projectSize.maxLength);
  }
}

export class EstimateValidator {
  static validateNameKey(name: TextInputLogic, maxLength: number): boolean {
    if (!TextInputValidator.validateMaxLength(name, maxLength)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(name);
  } 

  static validateNameBlur(name: TextInputLogic, estimates: MEPEstimateDto[]): boolean {
    if (!TextInputValidator.validateRequired(name)) {
      return false;
    }

    name.value = name.value.trim();

    if (estimates && name.dirty) {
      const lower = name.value.toLocaleLowerCase();
      if (estimates.any(p => p.name.toLocaleLowerCase() === lower)) {
        name.errorCode = 'estimateAlreadyExists';
        return false;
      }
    }
    return true;
  }

  //Assumption of project size field validation because its pretty similar to the project fields
  static validateProjectSizeKey(size: TextInputLogic, maxLength: number): boolean {
    if (size && size.hasChanges && size.value && size.value.length > 0) {
      // Allow digits, commas, periods only
      // TODO: LOC , and . for EU
      if (size.value.match(/^[,0-9]*\.?[0-9]+$/) === null) {
        size.errorCode = "fieldMustBeNumeric";
        return false;
      }
      if (size.value.length > maxLength) {
        size.errorCode = "fieldMustBeFewerChars";
        size.errorArgs = { maxLength: maxLength };
        return false;
      }
    }
    return TextInputValidator.clearErrorCode(size);
  }
}