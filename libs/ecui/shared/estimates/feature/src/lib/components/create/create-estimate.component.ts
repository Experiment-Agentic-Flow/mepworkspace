import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { MEPEstimateDto, CreateMEPEstimateDto, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { NameAndId } from "@hcworkspace/ecui/utils-common";
import { Subject } from 'rxjs';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import {
  TextInputLogic,
  TextInputLogicMode,
  TextInputValidator,
} from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import {
  UnitSearchProvider,
  SuggestionSelection,
} from 'libs/ecui/ui-common/src/lib/components/autoComplete/search-providers';
import { FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { ProjectService, ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { MepAuthenticateFacade, PreviousRouteService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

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

    if (estimates && name.dirty) {
      const lower = FieldUtils.toLocaleLowerCase(name.value);
      if (estimates.any((p) => FieldUtils.toLocaleLowerCase(p.name) === lower)) {
        name.errorCode = 'estimateAlreadyExists';
        return false;
      }
    }
    return true;
  }

  //Assumption of project size field validation because its pretty similar to the project fields
  // DVR: numeric validation is built into TextInputLogic now when you use correct TextInputLogicMode
  // static validateProjectSizeKey(size: TextInputLogic, maxLength?: number): boolean {
  //   if (size && size.hasChanges && size.value && size.value.length > 0) {
  //     if (!TextInputValidator.isNumber(size.value)) {
  //       size.errorCode = 'fieldMustBeNumeric';
  //       return false;
  //     }
  //     if (size.value.length > maxLength) {
  //       size.errorCode = 'fieldMustBeFewerChars';
  //       size.errorArgs = { maxLength: maxLength };
  //       return false;
  //     }
  //   }
  //   size.errorCode = '';
  //   return TextInputValidator.clearErrorCode(size);
  // }
}

@Component({
  selector: 'twineworkspace-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.css'],
})
export class CreateEstimateComponent implements OnInit, OnDestroy {
  consts = {
    name: {
      minLength: MEPEstimateDto.constraints.name.minLength,
      maxLength: MEPEstimateDto.constraints.name.maxLength,
    },
    projectSize: { maxLength: MEPEstimateDto.constraints.size.maxLength }
  };

  name: TextInputLogic = new TextInputLogic();
  sizeLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

  unitLogic: TextInputLogic;
  unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
  unitEscapeKeyReverts = true;
  creating = false;
  ngUnSubscribe = new Subject<void>();
  projectId: string;
  private translationLanguageChanged: TranslationLanguageChanged;
  projectSizeMaxLength = this.consts.projectSize.maxLength;

  constructor(
    authFacade: MepAuthenticateFacade,
    readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly translation: TranslocoService,
    private unitRepository: UnitRepository,
    private readonly estimatesFacade: EstimatesFacade,
    private readonly projectService: ProjectService,
    private readonly previousRouteService: PreviousRouteService
  ) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
    //this.sizeLogic.validatorKey = () => this.validateProjectSizeKey();

    this.unitEscapeKeyReverts = true;
    this.unitLogic = new TextInputLogic();
    this.unitLogic.showError = false;

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    authFacade.userName$.subscribe((data) => (this.userName = data));
  }

  untitled: string;
  estimates: NameAndId[] = [];
  private userName: string;

  ngOnInit() {
    console.log('previous url', this.previousRouteService.previousUrl);
    this.unitLogic.value = this.unitRepository.getBaseAreaUnit();
    //check for loaded flag first and then fetch the estimates list
    //while checking the estimates list directly, if it is not loaded then it will return [], which leads to bug MEPTW-2723
    this.estimatesFacade.loaded$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((isLoaded) => {
      this.estimatesFacade.allEstimates$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((estimates) => {
        if (estimates && isLoaded && !this.creating) {
          this.estimates = estimates;

          let temp: string;
          for (let i = 1; ; i++) {
            temp = `${this.untitled} ${i}`;
            if (!this.estimates.any((est) => est.name === temp)) {
              break;
            }
          }
          this.name.value = temp;

          const elem = document.getElementById('estimate-name');
          if (elem) {
            elem.focus();
          }
        }
      });
    });

    this.unitRepository.getUnits().subscribe((units) => {
      this.unitSearchProvider.setItems(units);

      const sqft = units.firstOrDefault((u) => u.code === 'sqft');
      if (sqft) {
        this.unitLogic.value = sqft.code;
      }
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
          if (data.unit !== null) {
            this.unitLogic.value = data.unit;
          }
          if (data.size !== null) {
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

    this.estimatesFacade.loadAll();
  }

  languageChanged() {
    this.sizeLogic.localeChanged();
    this.untitled = this.translation.translate('estimates.createEstimate.untitled');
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

  get toolTipProjectSize() {
    return this.sizeLogic.hasValue ? this.sizeLogic.value : '';
  }

  get okDisabled() {
    return !this.name.hasValue || this.name.hasError || this.sizeLogic.hasError || this.unitLogic.hasError;
  }

  onOk() {
    this.creating = true;
    // TODO: Use oldtwine's size = LocaleFormats.parseFloat(this.size.value)
    // Since TIL isn't ready for parsing, let API does it
    let unit = this.unitLogic.value; // It's UnitDto.unit
    // Check it against unvalidated
    if (!this.unitSearchProvider.getEnteredValue(unit)) unit = undefined;

    const createDto = new CreateMEPEstimateDto(
      this.userName,
      this.name.value,
      this.router.url.includes('projects') ? this.projectId : undefined
    );
    createDto.initPayload(this.sizeLogic.floatingPointValue, unit);
    this.estimatesFacade.createEstimate(createDto);
  }

  onUnitSelected(selected: SuggestionSelection) {
    const value = this.unitSearchProvider.getSelectedValue(selected);
    this.unitLogic.value = value;
  }

  onUnitEntered() {
    this.unitLogic.errorCode = '';
    if (this.unitLogic.hasValue) {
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
    return EstimateValidator.validateNameBlur(this.name, this.estimates);
  }

  // validateProjectSizeKey(): boolean {
  //   return EstimateValidator.validateProjectSizeKey(this.sizeLogic, this.consts.projectSize.maxLength);
  // }
}
