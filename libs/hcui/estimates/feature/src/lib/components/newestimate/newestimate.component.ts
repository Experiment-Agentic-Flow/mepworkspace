import { TranslocoService } from '@ngneat/transloco';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { takeWhile, map, take } from 'rxjs/operators';
import { of, combineLatest } from 'rxjs';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { LogsFacade } from '@hcworkspace/logger';
import { watch } from 'rxjs-watcher';
import { DateutilsService, Currency } from '@hcworkspace/utils-common';
import { Estimate, draft, EstimateViewModel, LaborUnits, MeasurementSystem, ContentLanguage } from '@hcworkspace/hcui/estimates/data-access';
import { Region, DiscriminatorIndustry, ContentLanguage as ContentLanguageEnum, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { locale } from 'devextreme/localization';
import { StateService } from '../../application-services/state.service';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { parse, toDate, isValid } from 'date-fns';

interface DateFnsType {
  isValid: Function;
  parse: Function;
  toDate: Function;
}

@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss'],
})
export class NewestimateComponent implements OnInit, OnDestroy {
  @ViewChild(DxFormComponent) estimateForm: DxFormComponent;
  @ViewChild('nameTextBox') nameTextBoxInstance: DxSelectBoxComponent;
  @ViewChild('mcaaExpiredWarning') mcaaExpiredWarning;

  alive = true;

  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  mcaaLaborFeatureFlag$: Observable<boolean>;

  estimateIdIsUnique: false;
  estimateViewModelClone: EstimateViewModel;
  isExistingEstimate = false;

  dateInvalidMessage: string;

  laborUnits: Array<LaborUnits | { text: string; disabled: boolean }> = [...Object.values(LaborUnits)];
  allowedLaborUnits$;
  showDisabledMcaaLabor$: Observable<boolean>;
  uoms: string[] = [...Object.values(MeasurementSystem)];
  estimates: Estimate[];
  buttonText: string;
  isUkLicense: boolean;
  isCHLicense: boolean;

  translationEstimates: any;
  localizationLanguage = 'en-US';

  frenchContentLanguage: ContentLanguage = { key: ContentLanguageEnum.FRCH, displayName: this.translocoService.translate('estimates.languageFrenchSwitzerland') };
  germanContentLanguage: ContentLanguage = { key: ContentLanguageEnum.DECH, displayName: this.translocoService.translate('estimates.languageGermanSwitzerland') };
  preselectedContentLanguage = 'en';
  contentLanguages: ContentLanguage[] = [this.frenchContentLanguage, this.germanContentLanguage];
  isContentLanguageSelectionDisabled = false;
  selectedProjectId = undefined;

  region: Region;
  industry: DiscriminatorIndustry;
  estimateWbsTreeList: WorkBreakdownTree[] = [];

  measurementLookup = {
    US: MeasurementSystem.UsScale,
    UK: MeasurementSystem.MetricScale,
    CA: undefined,
    CH: MeasurementSystem.MetricScale,
  };

  featureScheduleItems = false;
  featureNewTakeoff = false;
  featureNewTakeoffNAMech = false;
  isNewEstimatesFeatureEnabled = false;
  dateFns: DateFnsType = { isValid, parse, toDate };

  @Input() estimateViewModel: EstimateViewModel;
  @Output() saved: EventEmitter<boolean> = new EventEmitter();
  @Output() canceled: EventEmitter<boolean> = new EventEmitter();

  options = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' } as const;

  dateFormatter = {
    formatter: (date) => {
      const value = new Intl.DateTimeFormat(this.localizationLanguage, this.options).format(date);
      return value;
    },
    parser: (value) => {
      const date = this.dateFns.parse(value, 'LL, kk:mm', new Date());
      return this.dateFns.isValid(date) ? this.dateFns.toDate(date) : '';
    },
  };

  constructor(
    private estimateFacade: EstimatesFacade,
    private logsFacade: LogsFacade,
    private estimateStateService: StateService,
    private dateUtilsService: DateutilsService,
    private translocoService: TranslocoService
  ) {
    this.translationEstimates = translocoService.translateObject('estimates');
    //devnote: needed so devextreme callback method can see the component properties
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.validateCallBackDateRangeValid = this.validateCallBackDateRangeValid.bind(this);
    this.validateCallBackContentLanguageSet = this.validateCallBackContentLanguageSet.bind(this);
    this.mcaaAuthDetails$ = this.estimateStateService.mcaaAuthDetails$;
    this.mcaaLaborFeatureFlag$ = this.estimateStateService.featureMCAALabor$;

    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));

    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));

    this.estimateStateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.region = companySettings.region;
      this.industry = companySettings.industry;
    });

    //set the estimate WbsTreeList from estimateWbsReferenceTrees$ that keeps the WbsReferenceData based on Tier
    this.estimateStateService.estimateWbsReferenceTrees$?.pipe(take(1)).subscribe((estimateWbsTrees) => {
      this.estimateWbsTreeList = estimateWbsTrees.map((wbsTree) => {
        return <WorkBreakdownTree>{
          id: wbsTree.treeId,
          name: wbsTree.treeName,
          color: wbsTree.color,
        };
      });
    });

    this.isExistingEstimate = this.estimateViewModel && this.estimateViewModel.id !== undefined;

    // show Mcaa Labor in list but disabled if the Mcaa feature flag is set, the user has expired authentication token and it is a new estimate (HON-1926)
    this.showDisabledMcaaLabor$ = combineLatest([this.mcaaLaborFeatureFlag$, this.mcaaAuthDetails$]).pipe(
      map(([mcaaLaborFeatureFlag, mcaaAuthDetails]) => {
        if (
          mcaaLaborFeatureFlag &&
          mcaaAuthDetails.mcaaTokenExpired &&
          !this.isExistingEstimate &&
          !this.isUkLicense &&
          !this.isCHLicense
        ) {
          return true;
        }
        return false;
      })
    );

    this.allowedLaborUnits$ = combineLatest(
      this.mcaaLaborFeatureFlag$,
      this.mcaaAuthDetails$,
      this.showDisabledMcaaLabor$,
      of(this.laborUnits)
    ).pipe(
      map(([mcaaLaborFeatureFlag, mcaaAuthDetails, disableMcaaLabor, laborUnits]) => {
        // Default new estimates to "Trimble Labor" (for US) and "UK Labour" (for UK) if "MCAA Labour" is unavailable
        if (!mcaaLaborFeatureFlag || !mcaaAuthDetails.mcaaToken || mcaaAuthDetails.mcaaTokenExpired) {
          if (this.estimateViewModel && !this.isExistingEstimate) {
            if (this.isUkLicense) {
              this.estimateViewModel.laborUnits = LaborUnits.UKLabour;
            } else if (this.isCHLicense) {
              this.estimateViewModel.laborUnits = LaborUnits.CHLabour;
            } else {
              this.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
            }
          }
        }

        const showMcaaLaborUnits =
          (mcaaLaborFeatureFlag && mcaaAuthDetails.mcaaToken && !this.isExistingEstimate) || // new estimate and user has the feature flag and a token (expired or otherwise - expired token shows as disabled HON-1926)
          (this.isExistingEstimate &&
            this.estimateViewModel &&
            this.estimateViewModel.laborUnits === LaborUnits.MCAALabor) || // existing estimate and estimate has McaaLabor already set
          (this.isExistingEstimate && this.estimateViewModel && this.estimateViewModel.mcaaLaborChosen) || // existing estimate and Mcaa Labor had been chosen at some point for the estimate (HON-2111)
          (mcaaLaborFeatureFlag &&
            this.isExistingEstimate &&
            mcaaAuthDetails.mcaaToken &&
            mcaaAuthDetails.mcaaTokenExpired === false); // user has feature flag, it is an existing estimate and user has a valid mcaaToken

        return laborUnits
          .filter((laborUnit) => {
            if (laborUnit === LaborUnits.MCAALabor && !showMcaaLaborUnits) {
              return false;
            }
            if (laborUnit === LaborUnits.UKLabour || laborUnit === LaborUnits.CHLabour) {
              return false;
            }
            return true;
          })
          .map((unit) => {
            return unit === LaborUnits.MCAALabor && disableMcaaLabor ? { text: unit, disabled: true } : unit; // makes McaaLabor disabled in list
          });
      })
    );

    this.localizationLanguage = translocoService.getActiveLang();
    locale(this.localizationLanguage);

    this.estimateStateService.selectedProjectId$.pipe(
      takeWhile(() => this.alive))
    .subscribe((projectId) => {
      this.selectedProjectId = projectId;
    });
  }

  ngOnInit() {
    this.estimateViewModelClone = { ...this.estimateViewModel };
    this.isExistingEstimate = this.estimateViewModelClone.id !== undefined;
    this.buttonText = this.isExistingEstimate
      ? this.translationEstimates.saveEstimateButton
      : this.translationEstimates.createEstimateButton;

    this.estimateFacade.allEstimates$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      this.estimates = data;
    });

    this.estimateStateService.featureFlagData$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      this.featureScheduleItems = data.TruEst_Schedule_Items;
      this.featureNewTakeoff = data.TruEst_NewTakeoff;
      this.featureNewTakeoffNAMech = data.TruEst_Dev_NewTakeoffNAMech;
      this.isNewEstimatesFeatureEnabled = data.TruEst_NewEstimates;
    });

    if (this.estimateViewModel && !this.isExistingEstimate) {
      if (this.isUkLicense) {
        this.estimateViewModel.laborUnits = LaborUnits.UKLabour;
      } else if (this.isCHLicense) {
        this.estimateViewModel.laborUnits = LaborUnits.CHLabour;
      } else {
        this.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
      }
      this.estimateViewModel.measurementSystem = this.getMeasurementSystemFromRegion(this.region);
    }

    this.spyCreateEstimatePopupVisible();
    this.spyEditEstimatePopupVisible();

    // defoult the content language based on browser locale only when a new estimate is created
    if (!this.isExistingEstimate) {
      switch (this.localizationLanguage) {
        case 'de':
          this.preselectedContentLanguage = this.germanContentLanguage.key;
          this.estimateViewModel.contentLanguage = this.germanContentLanguage.key;
          break;
        case 'fr':
          this.preselectedContentLanguage = this.frenchContentLanguage.key;
          this.estimateViewModel.contentLanguage = this.frenchContentLanguage.key;
          break;
      }
    } else {
      this.preselectedContentLanguage = this.estimateViewModelClone.contentLanguage;
      this.isContentLanguageSelectionDisabled = true;
    }
  }

  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    if (e.value) {
      const selectedJobIndex = this.estimates.findIndex(
        (p) => p.estimateid === e.value.trim() && p.id !== this.estimateViewModel.id
      );
      if (selectedJobIndex !== -1 && e.value !== null) {
        e.isValid = false;
      }
    }
    return e.isValid;
  }

  validateCallBackEstimateNameNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      (p) => p.name.toLowerCase().trim() === e.value.toLowerCase().trim() && p.id !== this.estimateViewModel.id
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  validateCallBackDateRangeValid(e) {
    e.isValid = true;
    let mindate = new Date();
    mindate.setHours(0, 0, 0, 0); // last midnight

    let maxdate = this.dateUtilsService.addDays(mindate, 365);
    const dateTooLittle = this.translationEstimates.invalidDateTooLittle;
    if (e.value) {
      //verify biddate not greater than maxDate
      if (this.dateUtilsService.compareDate(e.value, maxdate) === 1) {
        e.isValid = false;
        this.dateInvalidMessage = this.translationEstimates.invalidDateMessage;
      }
      //verify biddate not less than bid createDate if editing an estimate, can be equal
      else if (this.estimateViewModel.id) {
        //means we're editing an existing estimate
        if (this.dateUtilsService.compareDate(e.value, this.estimateViewModel.createdDate) === -1) {
          e.isValid = false;
          this.dateInvalidMessage = dateTooLittle;
        }
      }
      //verify biddate not less than minDate when creating an estimate
      else if (this.dateUtilsService.compareDate(e.value, mindate) === -1) {
        //means we're creating new estimate
        e.isValid = false;
        this.dateInvalidMessage = dateTooLittle;
      }
    }
    this.estimateViewModel.dueDate = e.value;
    return e.isValid;
  }

  validateCallBackContentLanguageSet(e) {
    e.isValid = e.value === this.frenchContentLanguage.key || e.value === this.germanContentLanguage.key;
    return e.isValid;
  }

  onFormSubmit(e) {
    const result = this.estimateForm.instance.validate().isValid;
    this.setEstimateBasedOnRegion();

    if (this.estimateViewModel.laborUnits === LaborUnits.MCAALabor) {
      this.estimateViewModel.mcaaLaborChosen = true;
    }

    this.estimateViewModel.region = this.region;
    this.estimateViewModel.industry = this.industry;

    // UPDATE
    if (result) {
      //eliminate leading/trailing spaces
      if (this.estimateViewModel.estimateid) {
        this.estimateViewModel.estimateid = this.estimateViewModel.estimateid.trim();
        // Convert empty string to null. Avoids dupe estimate ID bug where orig estimateid was empty string.
        if (this.estimateViewModel.estimateid === '') {
          this.estimateViewModel.estimateid = null;
        }
      }
      if (this.estimateViewModel.name) {
        this.estimateViewModel.name = this.estimateViewModel.name.trim();
      }
      if (this.estimateViewModel.id) {
        this.estimateFacade.editEstimate(this.estimateViewModel, this.featureScheduleItems, this.isNewEstimatesFeatureEnabled);
        this.logsFacade.saveLog(this.translocoService.translate('estimates.estimateUpdated'), 'success');
      }
      // INSERT
      else {
        //devnote: keep this console log as we're using it to determine why
        //multiple estimates can sometimes get created on a single create estimate
        //console.log('Form Submit New Estimate created temp log:' + this.estimateViewModel.name);
        this.estimateViewModel.status = draft;

        if (this.selectedProjectId){
          this.estimateViewModel.projectId = this.selectedProjectId;
        }

        // Flag new estimates as "Version 2" to allow access to new graphical-takeoff and new estimate-takeoff features
        const isMechanicalNA =
          ['US', 'CA'].includes(this.estimateViewModel.region) &&
          this.estimateViewModel.industry === DiscriminatorIndustry.Mechanical;
        if ((isMechanicalNA && this.featureNewTakeoffNAMech) || (!isMechanicalNA && this.featureNewTakeoff)) {
          this.estimateViewModel.version = 2;
        }
        this.estimateViewModel.workBreakdownTreeList = this.estimateWbsTreeList;

        this.estimateFacade.createEstimate(
          this.estimateViewModel,
          this.featureScheduleItems,
          this.isNewEstimatesFeatureEnabled
        );
        this.logsFacade.saveLog(this.translocoService.translate('estimates.estimateCreated'), 'success');
      }
      this.saved.emit(true);
    }
  }

  onCancel() {
    this.estimateForm.instance.resetValues();
    this.canceled.emit(true);
  }

  spyCreateEstimatePopupVisible() {
    this.estimateFacade.estimateCreatePopupVisibleStatus$
      .pipe(
        watch('Create Estimate Popup Visible', 500),
        takeWhile(() => this.alive)
      )
      .subscribe((searchPopupVisible) => {
        if (searchPopupVisible) {
          setTimeout(() => {
            this.nameTextBoxInstance.instance.focus();
          }, 1000);
        }
      });
  }

  spyEditEstimatePopupVisible() {
    this.estimateFacade.estimateEditPopupVisibleStatus$
      .pipe(
        watch('Edit Estimate Popup Visible', 500),
        takeWhile(() => this.alive)
      )
      .subscribe((searchPopupVisible) => {
        if (searchPopupVisible) {
          setTimeout(() => {
            this.nameTextBoxInstance.instance.focus();
          }, 1000);
        }
      });
  }

  setEstimateBasedOnRegion() {
    if (this.isUkLicense) {
      this.estimateViewModel.currency = Currency.GBP;
      this.estimateViewModel.laborUnits = LaborUnits.UKLabour;
    } else if (this.isCHLicense) {
      this.estimateViewModel.currency = Currency.CHF;
      this.estimateViewModel.laborUnits = LaborUnits.CHLabour;
    } else {
      this.estimateViewModel.currency = Currency.USD;
    }
    this.estimateViewModel.measurementSystem =
      this.estimateViewModel.measurementSystem || this.getMeasurementSystemFromRegion(this.region);
  }

  getMeasurementSystemFromRegion = (region: string) => this.measurementLookup[region];

  resetLocale(language) {
    locale(language);
  }

  ngOnDestroy() {
    this.alive = false;
    // moved this line from resetLocale to be able to test the default case
    const language = this.estimateStateService.regionLocales[this.region] || 'en-US';
    this.resetLocale(language);
  }
}
