import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { MEPEstimateDto, CreateMEPEstimateDto, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { NameAndId } from  '@hcworkspace/ecui/utils-common-model';
import { Subject } from 'rxjs';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import {
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TextInputLogic,
  TextInputLogicMode,
  TextInputValidator,
} from "@hcworkspace/ecui/ui-common";
import {
  UnitSearchProvider,
  SuggestionSelection,
} from "@hcworkspace/ecui/ui-common";
import { FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { ProjectService, ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

export class EstimateValidator {
  static validateNameKey(name: TextInputLogic, maxLength: number): boolean {
    if (!TextInputValidator.validateMaxLength(name, maxLength)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(name);
  }

  static validateNameBlur(name: TextInputLogic, estimates: NameAndId[]): boolean {
    if (!TextInputValidator.validateRequired(name)) {
      return false;
    }

    name.value = name.value.trim();

    if (!TextInputValidator.validateNoControlCharacters(name)) {
      return false;
    }

    return TextInputValidator.clearErrorCode(name);
  }
}

@Component({
  selector: 'twineworkspace-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.css'],
  standalone: false
})
export class CreateEstimateComponent implements OnInit, OnDestroy {
  consts = {
    name: {
      minLength: MEPEstimateDto.constraints.name.minLength,
      maxLength: MEPEstimateDto.constraints.name.maxLength,
    },
  };

  name: TextInputLogic = new TextInputLogic();
  sizeLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

  unitLogic: TextInputLogic;
  unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
  unitEscapeKeyReverts = true;
  creating = false;
  ngUnSubscribe = new Subject<void>();
  projectId: string;
  unitsAreLoaded = false;
  focusHelper = new FocusHelper(); 
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    authFacade: MepAuthenticateFacade,
    readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly translation: TranslocoService,
    private readonly snackbarService: SnackbarService,
    private unitRepository: UnitRepository,
    private readonly estimatesFacade: EstimatesFacade,
    private readonly projectService: ProjectService
  ) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
    this.name.setInitialValue('');

    this.unitEscapeKeyReverts = true;
    this.unitLogic = new TextInputLogic();
    this.unitLogic.showError = false;
    this.unitLogic.setInitialValue(this.unitRepository.getBaseAreaUnit());
    
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    authFacade.userName$.subscribe((data) => (this.userName = data));
  }

  private userName: string;

  private unitsLoadSuccess(units: UnitWithCode[]) {
    this.unitSearchProvider.setItems(units);
    this.unitsAreLoaded = true;
    if (this.unitLogic.hasValue) {
      this.validateEnteredUnit();
    }            
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  ngOnInit() {
    this.focusHelper.requestFocusOnId('estimate-name');    

    this.unitRepository.getUnits().subscribe((units) => {
      this.unitsLoadSuccess(units);
    });

    this.estimatesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        if (error.type === 'load') {
          console.log('Error getting estimates', error.message);
        } else if (error.type === 'create') {
          this.creating = false;

          if (error.message === 'estimateAlreadyExists') {
            this.name.errorCode = 'estimateAlreadyExists';
          } else {
            console.log('Error occured while creating estimate', error.message);
          }
        }
      }
    });

    this.route.params.pipe(takeUntil(this.ngUnSubscribe)).subscribe((params) => {
      this.projectId = params['projectId'];
      if (this.projectId) {
        this.projectService.getById(this.projectId).subscribe((data: ProjectDto) => {
          if (!this.unitLogic.dirty && typeof data.unit === 'string') {
            this.unitLogic.value = data.unit;
            this.validateEnteredUnit();
          }
          if (typeof data.size === 'number') {
            this.sizeLogic.setValueDirect(data.size); // this will format the data by locale
          }
        });
      }
    });

    this.estimatesFacade.createdEstimate$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((estimateId) => {
      if (estimateId) {
        this.router.navigate([`${this.router.url.replace('create', '')}${estimateId}`]);
      }
    });
  }

  languageChanged() {
    this.sizeLogic.localeChanged();
  }

  ngOnDestroy() {
    this.estimatesFacade.clearCreatedEstimate();

    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
    this.translationLanguageChanged.destroy();
  }

  get toolTipEstimateName() {
    return this.name.hasValue ? this.name.value : '';
  }

  get toolTipJobSize() {
    return this.sizeLogic.hasValue ? this.sizeLogic.value : '';
  }

  get okDisabled() {
    return !this.name.hasValue || this.name.hasError || this.sizeLogic.hasError || this.unitLogic.hasError;
  }

  private showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None, data?: any) {
    this.snackbarService.show(
      'twineworkspace-create-estimate',
      messageType,
      message,
      actionType,
    );
  }


  onOk() {
    // if the user changed the 
    if (!this.unitsAreLoaded && this.unitLogic.dirty) {
      const message = this.translation.translate('estimates.createEstimate.waitingforUnitsMessage');
      this.showSnackbar(message, SnackbarEntryMessageType.Warning);
      return;
    }

    let unit = this.unitLogic.value.trim();

    if (this.unitsAreLoaded && !this.unitSearchProvider.getEnteredValue(unit)) {
      this.validateEnteredUnit();
      this.focusHelper.requestFocusOnId('units-combo');
      return;
    }

    if (!this.okDisabled) {
      const createDto = new CreateMEPEstimateDto(
        this.userName,
        this.name.value,
        this.router.url.includes('projects') ? this.projectId : undefined
      );

      this.creating = true;
      createDto.initPayload(this.sizeLogic.floatingPointValue, unit);
      this.estimatesFacade.createEstimate(createDto);
    }
  }

  onUnitSelected(selected: SuggestionSelection) {
    const value = this.unitSearchProvider.getSelectedValue(selected);
    this.unitLogic.value = value;
  }

  onUnitEntered() {
    this.unitLogic.errorCode = '';
    this.validateEnteredUnit();
  }

  private validateEnteredUnit() {
    if (this.unitLogic.hasValue && this.unitsAreLoaded) {
      const value = this.unitSearchProvider.getEnteredValue(this.unitLogic.value);
      if (!value) {
        this.unitLogic.errorCode = 'noMatchesFound';
      }
    }
  }

  validateNameKey(): boolean {
    return EstimateValidator.validateNameKey(this.name, this.consts.name.maxLength);
  }

  validateNameBlur(): boolean {
    return EstimateValidator.validateNameBlur(this.name, []);
  }
}
