import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, LOCALE_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, RouterModule } from '@angular/router';
import { SupplyEntity, SupplyFacade, ViewSupply, initializeSupply, updateSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { isConnectionType3Phase, provideUiConfig, } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { Observable, of } from 'rxjs';
import { loader, providerUiConfig } from '../../transloco.scope';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { LocaleService } from 'libs/electricaldomain/common/data-access/src/lib/i18n/locale.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { NavigationServiceAction } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

defineCustomElements();

@Component({
    selector: 'mep-supply',
    templateUrl: './supply.component.html',
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        MatToolbarModule,
        MatSidenavModule,
        MatListModule,
        MatProgressSpinnerModule,
        TranslocoDirective,
        UiconfigDirective
    ],
    styleUrls: ['./supply.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
        provideTranslocoScope({
            scope: 'supply',
            loader: loader,
        }),
        provideTranslocoScope({
            scope: 'common',
            loader: loader,
        }),
        provideUiConfig(...providerUiConfig),
        LocaleService,
        {
            provide: LOCALE_ID,
            useFactory: (localeService: LocaleService) => localeService.getLocale(),
            deps: [LocaleService]
        }
    ]
})
export class SupplyComponent {

  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>,
    route: ActivatedRoute, private saveService: ProtectivedeviceSaveService, translocoService: TranslocoService,
    private uiConfigReaderService : UiConfigReaderService, private applyService: ApplyStateService,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    this.supplies = [];
    this.supply = {};
    this.supplyEntity = {};
    this.isLoaded$ = of(false);
    this.supplyId = route.snapshot.paramMap.get('supplyId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';

    translocoService.setFallbackLangForMissingTranslation({ fallbackLang: 'en' });
    translocoService.setDefaultLang('en');
    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    if (!translocoService.isLang(lang)) {
      console.log("Language does not exist:", lang);
      lang = 'en';
    }
    translocoService.setActiveLang(lang);
    console.log("Language set to: ", lang);

    // Proprieties used for Validation
    this.isValidPhase = true;
    this.isValidFrequency = true;
    this.isValid3pVoltage = true;
    this.isValid1pVoltage = true;
    this.isValidPhaseConductorSizingMode = true;
    this.isValidNumberInParallel = true;
    this.isValidVoltageDropLimit = true;
    this.isValidSystemEarthing = true;
    this.isValidPhaseFaultLevels = true;
    this.isValidEarthFaultLevels = true;
    this.loaded = false;

    this.hasConnectionAndVoltageValidationErrorsSignal = supplyFacade.hasConnectionAndVoltageValidationErrorsSignal;
    this.hasFaultConditionsValidationErrorsSignal = supplyFacade.hasFaultConditionsValidationErrorsSignal;
    
    this.isApplyEnabledSignal = supplyFacade.isApplyEnabledSignal;   
    this.isApplying$ = supplyFacade.applying$;
    //TODO: Move this to service?
    let configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
    if (configKey.length > 0) {
      this.uiConfigReaderService.setClientConfiguration(configKey);
    } 

    this.supplyFacade.isLoaded$.pipe(takeUntilDestroyed()).subscribe(isloaded => this.loaded = isloaded);
    route.params.pipe(takeUntilDestroyed()).subscribe(routeParams => this.routeChangedHandler(routeParams));
  }

  supplies: SupplyEntity[];
  selectedSupply: SupplyEntity | undefined;
  acquiredSupply: SupplyEntity | undefined;
  public supplyId: string;
  public projectId: string;

  supply: ViewSupply;
  supplyEntity: SupplyEntity;
  isLoaded$: Observable<boolean>;
  loaded: boolean;

  // Proprieties used for Validation
  isValidPhase: boolean;
  isValidFrequency: boolean;
  isValid3pVoltage: boolean;
  isValid1pVoltage: boolean;
  isValidPhaseConductorSizingMode: boolean;
  isValidNumberInParallel: boolean;
  isValidVoltageDropLimit: boolean;
  isValidSystemEarthing: boolean;
  isValidPhaseFaultLevels: boolean;
  isValidEarthFaultLevels: boolean;

  hasConnectionAndVoltageValidationErrorsSignal: Signal<boolean>;
  hasFaultConditionsValidationErrorsSignal: Signal<boolean>;

  isApplyEnabledSignal: Signal<boolean>;
  isApplying$: Observable<boolean>;

  private routeChangedHandler(params: Params): void {
    this.isLoaded$ = this.supplyFacade.isLoaded$;
      this.projectId = params['projectId'];
      this.supplyId = params['supplyId'];
      console.log('InitializeSupply Params:' + 'ProjectId:', this.projectId + ' SupplyId:' + this.supplyId);
      this.initializeSupply(this.projectId, this.supplyId);
  }

  initializeSupply(prjId: string, supId: string): void {
    if (this.navigationService.action !== NavigationServiceAction.Select && this.navigationService.action !== NavigationServiceAction.Cancel) {
        this.store.dispatch(initializeSupply({ projectId: prjId, supplyId: supId }));
    }
    this.supplyFacade.fetchedSupply$.pipe().subscribe((supply => {
      console.log('%cIn onFetchedSupply$.pipe()', 'background: black; color: LightGreen');
      if (supply !== null && supply !== undefined) {
        this.supply = supply;
      }
    }));
  }

  saveSupply(projectId: string, supplyId: string, supply: ViewSupply): void {
    console.log("Saving supply..")
    console.log(supply);
    this.store.dispatch(updateSupply({ projectId: projectId, supplyId: supplyId, viewSupply: supply }));

    this.saveService.emitSaveProtectionEvent();
  }

  isFormValid(): boolean {
    var isFormValid = this.isValidPhase && this.isValidFrequency && this.isValid1pVoltage && this.isValidPhaseConductorSizingMode &&
      this.isValidNumberInParallel && this.isValidVoltageDropLimit && this.isValidSystemEarthing && this.isValidPhaseFaultLevels && this.isValidEarthFaultLevels;

    if (isConnectionType3Phase(this.supply.connectionType!)) {
      isFormValid = isFormValid && this.isValid3pVoltage;
    }
    return isFormValid;
  }
  
  onMouseOverApply() {
    this.applyService.mouseOverApplyState = true;
  }

  onMouseOutApply() {
    this.applyService.mouseOverApplyState = false;
  }
}
