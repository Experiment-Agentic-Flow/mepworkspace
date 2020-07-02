import { TranslocoService, DefaultFallbackStrategy } from '@ngneat/transloco';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { takeWhile, map, take } from 'rxjs/operators';
import { of, combineLatest } from 'rxjs';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { LogsFacade } from '@hcworkspace/logger';
import { watch } from 'rxjs-watcher';
import { DateutilsService, Currency } from '@hcworkspace/utils-common';
import moment = require('moment');
import { EstimateViewModel, LaborUnits, MeasurementSystem, Estimate, Region, draft, AuthState, McaaAuthDetails, Industry, ContentLanguage } from '@hcworkspace/data-models/estimate-models';
import { EstimatesFacade, AuthFacade } from '@hcworkspace/persist';
import { StateService } from '../../application-services/state.service';
import { locale } from 'devextreme/localization';
import { ApplicationSettingsFacade, ApplicationSettingsConfig } from '@hcworkspace/application-settings';
import { ApplicationSettingsConfigService } from 'libs/application-settings/src/lib/config/application-settings-config.service';

@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit, OnDestroy {

  @ViewChild(DxFormComponent, { static: true }) estimateForm: DxFormComponent;
  @ViewChild("nameTextBox", { static: true }) nameTextBoxInstance: DxSelectBoxComponent;
  @ViewChild("mcaaExpiredWarning", { static: true }) mcaaExpiredWarning;

  alive = true;
  authState: Observable<AuthState>;

  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  mcaaLaborFeatureFlag$: Observable<boolean>;

  estimateIdIsUnique: false;
  estimateViewModelClone: EstimateViewModel;
  isExistingEstimate = false;

  dateInvalidMessage: string;

  laborUnits: Array<LaborUnits | { text: string, disabled: boolean }> = [...Object.values(LaborUnits)];
  allowedLaborUnits$;
  showDisabledMcaaLabor$: Observable<boolean>;
  uoms: string[] = [...Object.values(MeasurementSystem)];
  estimates: Estimate[];
  buttonText: string;
  isUkLicense: boolean;
  isCHLicense: boolean;

  translationEstimates: any;
  localizationLanguage = "en-US";

  frenchContentLanguage: ContentLanguage = {key: 'fr-CH', displayName: this.translocoService.translate('estimates.languageFrenchSwitzerland')};
  germanContentLanguage: ContentLanguage = {key: 'de-CH', displayName: this.translocoService.translate('estimates.languageGermanSwitzerland')};
  preselectedContentLanguage: ContentLanguage = {key: 'en'};
  contentLanguages: ContentLanguage[] = [this.frenchContentLanguage, this.germanContentLanguage];
  isContentLanguageSelectionDisabled = false;

  region: Region;
  industry: Industry;

  measurementLookup = {
    'US': MeasurementSystem.UsScale,
    'UK': MeasurementSystem.MetricScale,
    'CA': undefined,
    'CH': MeasurementSystem.MetricScale
  };

  @Input() estimateViewModel: EstimateViewModel;
  @Output() saved: EventEmitter<boolean> = new EventEmitter();
  @Output() canceled: EventEmitter<boolean> = new EventEmitter();


  dateFormatter = {
    formatter: (date) => {
      const options = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" };
      const value = new Intl.DateTimeFormat(this.localizationLanguage, options).format(date);
      return value;
    },
    parser: (value) => {
      const date: moment.Moment = moment(value, "L, kk:mm", this.localizationLanguage, true);  return date.isValid() ? date.toDate() : '';
    }
  };

  constructor(private estimateFacade: EstimatesFacade, private logsFacade: LogsFacade,
    private authFacade: AuthFacade, estimateStateService: StateService, private dateUtilsService: DateutilsService, private translocoService: TranslocoService,
    private appSettingsFacade: ApplicationSettingsFacade, @Inject(ApplicationSettingsConfigService) private appSettingsConfig: ApplicationSettingsConfig) {
    this.translationEstimates = translocoService.translateObject('estimates');
    //devnote: needed so devextreme callback method can see the component properties
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.validateCallBackDateRangeValid = this.validateCallBackDateRangeValid.bind(this);
    this.validateCallBackContentLanguageNotTaken = this.validateCallBackContentLanguageNotTaken.bind(this);
    this.mcaaAuthDetails$ = authFacade.mcaaAuthDetails$;
    this.mcaaLaborFeatureFlag$ = estimateStateService.featureMCAALabor$;

    estimateStateService.isUkLicense$.pipe(
      take(1)).subscribe((isUkLicense) => this.isUkLicense = isUkLicense);

    estimateStateService.isCHLicense$.pipe(
      take(1)).subscribe(result => this.isCHLicense = result);

    appSettingsFacade.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.region = companySettings.region;

      /// NOTE: Remove this hardcoded 'Mechanical' string here after fully wired-up to App Settings service ///
      this.industry = companySettings.industry || 'Mechanical';

    });

    this.isExistingEstimate = this.estimateViewModel && this.estimateViewModel.id !== undefined;

    // show Mcaa Labor in list but disabled if the Mcaa feature flag is set, the user has expired authentication token and it is a new estimate (HON-1926)
    this.showDisabledMcaaLabor$ = combineLatest(this.mcaaLaborFeatureFlag$, this.mcaaAuthDetails$).pipe
      (map(([mcaaLaborFeatureFlag, mcaaAuthDetails]) => {

        if (mcaaLaborFeatureFlag && mcaaAuthDetails.mcaaTokenExpired && !this.isExistingEstimate && !this.isUkLicense && !this.isCHLicense) {
          return true;
        }
        return false;

      }));

    this.allowedLaborUnits$ = combineLatest(this.mcaaLaborFeatureFlag$, this.mcaaAuthDetails$, this.showDisabledMcaaLabor$, of(this.laborUnits)).pipe(
      map(([mcaaLaborFeatureFlag, mcaaAuthDetails, disableMcaaLabor, laborUnits]) => {

        // Default new estimates to "Trimble Labor" (for US) and "UK Labour" (for UK) if "MCAA Labour" is unavailable
        if (!mcaaLaborFeatureFlag || !mcaaAuthDetails.mcaaToken || mcaaAuthDetails.mcaaTokenExpired) {
          if (this.estimateViewModel && !this.isExistingEstimate) {
            if (this.isUkLicense) {
              this.estimateViewModel.laborUnits = LaborUnits.UKLabour;
            } else if(this.isCHLicense) {
                this.estimateViewModel.laborUnits = LaborUnits.CHLabour;
              } else {
                this.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
            }
          }
        }

        const showMcaaLaborUnits =
          (mcaaLaborFeatureFlag && mcaaAuthDetails.mcaaToken && !this.isExistingEstimate) || // new estimate and user has the feature flag and a token (expired or otherwise - expired token shows as disabled HON-1926)
          (this.isExistingEstimate && this.estimateViewModel && this.estimateViewModel.laborUnits === LaborUnits.MCAALabor) || // existing estimate and estimate has McaaLabor already set
          (this.isExistingEstimate && this.estimateViewModel && this.estimateViewModel.mcaaLaborChosen) ||  // existing estimate and Mcaa Labor had been chosen at some point for the estimate (HON-2111)
          (mcaaLaborFeatureFlag && this.isExistingEstimate && mcaaAuthDetails.mcaaToken && mcaaAuthDetails.mcaaTokenExpired === false); // user has feature flag, it is an existing estimate and user has a valid mcaaToken

        return laborUnits.filter(laborUnit => {
          if (laborUnit === LaborUnits.MCAALabor && !showMcaaLaborUnits) {
            return false;
          }
          if (laborUnit === LaborUnits.UKLabour || laborUnit === LaborUnits.CHLabour) {
            return false;
          }
          return true;
        }).map((unit) => {
          return unit === LaborUnits.MCAALabor && disableMcaaLabor ? { text: unit, disabled: true } : unit; // makes McaaLabor disabled in list
        })
      }));

    this.localizationLanguage = translocoService.getActiveLang();
    locale(this.localizationLanguage);
  }

  ngOnInit() {
    this.estimateViewModelClone = { ...this.estimateViewModel };
    this.isExistingEstimate = this.estimateViewModelClone.id !== undefined;
    this.buttonText = this.isExistingEstimate
      ? this.translationEstimates.saveEstimateButton
      : this.translationEstimates.createEstimateButton;

    this.estimateFacade.allEstimates$.pipe(
      takeWhile(() => this.alive)
    ).subscribe(data => {
      this.estimates = data;
    });

    if (this.estimateViewModel && !this.isExistingEstimate) {
      if (this.isUkLicense) {
        this.estimateViewModel.laborUnits = LaborUnits.UKLabour;
      } else if(this.isCHLicense) {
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
          this.preselectedContentLanguage = this.germanContentLanguage;
          break;
        case 'fr':
          this.preselectedContentLanguage = this.frenchContentLanguage;
          break;
      }
    } else {
      this.preselectedContentLanguage = this.estimateViewModelClone.contentLanguage;
      this.isContentLanguageSelectionDisabled = true;
    }
  }

  addDays(date, daysToAdd) {
    const _24HoursInMilliseconds = 86400000;
    return new Date(date.getTime() + daysToAdd * _24HoursInMilliseconds);
  }

  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    if (e.value) {
      const selectedJobIndex = this.estimates.findIndex(
        p => p.estimateid === e.value.trim() && p.id !== this.estimateViewModel.id
      );
      if (selectedJobIndex !== -1 && e.value !== null) { e.isValid = false; }
    }
    return e.isValid;
  }

  validateCallBackEstimateNameNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      p => p.name.toLowerCase().trim() === e.value.toLowerCase().trim() && p.id !== this.estimateViewModel.id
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

    let maxdate = this.addDays(mindate, 365);
    const dateTooLittle = this.translationEstimates.invalidDateTooLittle;
    if (e.value) {
      //verify biddate not greater than maxDate
      if (this.dateUtilsService.compareDate(e.value, maxdate) === 1) {
        e.isValid = false;
        this.dateInvalidMessage = this.translationEstimates.invalidDateMessage;
      }
      //verify biddate not less than bid createDate if editing an estimate, can be equal
      else if (this.estimateViewModel.id)//means we're editing an existing estimate
      {

        if (this.dateUtilsService.compareDate(e.value, this.estimateViewModel.createdDate) === -1) {
          e.isValid = false;
          this.dateInvalidMessage = dateTooLittle;
        }
      }
      //verify biddate not less than minDate when creating an estimate
      else if (this.dateUtilsService.compareDate(e.value, mindate) === -1) //means we're creating new estimate
      {
        e.isValid = false;
        this.dateInvalidMessage = dateTooLittle;
      }
    }
    this.estimateViewModel.dueDate = e.value;
    return e.isValid;
  }

  //this is required because dx does not detect that the field is changed when using a default value in the template
  validateCallBackContentLanguageNotTaken(e) {
    e.isValid = true;

    switch (e.value) {
      case 'de-CH':
      this.estimateViewModel.contentLanguage = this.germanContentLanguage;
        break;
      case 'fr-CH':
      this.estimateViewModel.contentLanguage = this.frenchContentLanguage;
        break;
      default:
      this.estimateViewModel.contentLanguage = e.value;
    }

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
        if ( this.estimateViewModel.estimateid === "" ) { this.estimateViewModel.estimateid = null; }
      }
      if (this.estimateViewModel.name) {
        this.estimateViewModel.name = this.estimateViewModel.name.trim();
      }
      if (this.estimateViewModel.id) {
        this.estimateFacade.editEstimate(this.estimateViewModel);
        this.logsFacade.saveLog(this.translocoService.translate('estimates.estimateUpdated'), 'success');
      }
      // INSERT
      else {
        //devnote: keep this console log as we're using it to determine why
        //multiple estimates can sometimes get created on a single create estimate
        console.log('Form Submit New Estimate created temp log:' + this.estimateViewModel.name);
        this.estimateViewModel.status = draft;
        this.estimateFacade.createEstimate(this.estimateViewModel);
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
    this.estimateFacade.estimateCreatePopupVisibleStatus$.pipe(
      watch('Create Estimate Popup Visible', 500),
      takeWhile(() => this.alive)
    ).subscribe(searchPopupVisible => {
      if (searchPopupVisible) {
        setTimeout(() => {
          this.nameTextBoxInstance.instance.focus();
        }, 1000);
      }
    })
  }

  spyEditEstimatePopupVisible() {
    this.estimateFacade.estimateEditPopupVisibleStatus$.pipe(
      watch('Edit Estimate Popup Visible', 500),
      takeWhile(() => this.alive)
    ).subscribe(searchPopupVisible => {
      if (searchPopupVisible) {
        setTimeout(() => {
          this.nameTextBoxInstance.instance.focus();
        }, 1000);
      }
    })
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
    this.estimateViewModel.measurementSystem = this.estimateViewModel.measurementSystem || this.getMeasurementSystemFromRegion(this.region);
  }

  getMeasurementSystemFromRegion = (region: string) => this.measurementLookup[region];

  resetLocale(language) {
    locale(language);
  }

  ngOnDestroy() {
    this.alive = false;
    // moved this line from resetLocale to be able to test the default case
    const language = this.appSettingsConfig.regionLocales[this.region] || 'en-US';
    this.resetLocale(language);
  }

  ngAfterViewInit() {
    if (this.isUkLicense || this.isCHLicense) {
      this.estimateForm.instance.itemOption("laborUnits", "visible", false);
      this.estimateForm.instance.itemOption("measurementSystem", "visible", false);
    }
  }
}
