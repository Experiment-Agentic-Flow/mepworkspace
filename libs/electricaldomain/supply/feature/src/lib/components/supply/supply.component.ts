import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SupplyEntity, SupplyFacade, ViewSupply, initializeSupply, updateSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { isConnectionType3Phase, } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FaultLevelOptions, NumberOptions, PhaseConductorSizingMode, SelectionOptions, SystemEarthing, VoltageDropSettingsOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { Observable, of } from 'rxjs';
import { loader } from '../../transloco.scope';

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
    TranslocoDirective
  ],
  styleUrls: ['./supply.component.scss'],
  standalone: true,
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
  ]
})
export class SupplyComponent implements OnInit {

  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>,
    private route: ActivatedRoute, private saveService: ProtectivedeviceSaveService, translocoService: TranslocoService) {
    this.supplies = [];
    this.supply = {};
    this.supplyEntity = {};
    this.frequencyOptions = {} as SelectionOptions<number>;
    this.isLoaded$ = of(false);
    this.systemEarthingOptions = {} as SelectionOptions<SystemEarthing>;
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
  }

  supplies: SupplyEntity[];
  selectedSupply: SupplyEntity | undefined;
  acquiredSupply: SupplyEntity | undefined;
  public supplyId: string;
  public projectId: string;

  supply: ViewSupply;
  supplyEntity: SupplyEntity;
  frequencyOptions: SelectionOptions<number> | undefined;
  isLoaded$: Observable<boolean>;
  nominalThreePhaseVoltageOptions: NumberOptions | undefined;
  nominalSinglePhaseVoltageOptions: NumberOptions | undefined;
  phaseConductorSizingModeOptions: SelectionOptions<PhaseConductorSizingMode> | undefined;
  voltageDropSettingsOptions: VoltageDropSettingsOptions | undefined;
  numberInParallelOptions: NumberOptions | undefined;
  systemEarthingOptions: SelectionOptions<SystemEarthing> | undefined;
  phaseFaultLevelsOptions: FaultLevelOptions | undefined;
  earthFaultLevelsOptions: FaultLevelOptions | undefined;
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

  ngOnInit(): void {

    this.supplyFacade.isLoaded$.pipe().subscribe(isloaded => this.loaded = isloaded);
    this.route.params.subscribe(routeParams => {
      this.isLoaded$ = this.supplyFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.supplyId = routeParams['supplyId'];
      console.log('InitializeSupply Params:' + 'ProjectId:', this.projectId + ' SupplyId:' + this.supplyId);
      this.initializeSupply(this.projectId, this.supplyId);
    });


  }

  initializeSupply(prjId: string, supId: string): void {
    this.store.dispatch(initializeSupply({ projectId: prjId, supplyId: supId }));
    this.supplyFacade.fetchedSupply$.pipe().subscribe((supply => {
      console.log('%cIn onFetchedSupply$.pipe()', 'background: black; color: LightGreen');
      if (supply !== null && supply !== undefined) {
        this.supply = supply;
      }
    }));

    this.supplyFacade.fetchedFrequencyOptions$.pipe().subscribe(frqOpts => { this.frequencyOptions = frqOpts });
    this.supplyFacade.fetchedNominalThreePhaseVoltageOptions$.pipe().subscribe(nominal3pVoltageOpts => { this.nominalThreePhaseVoltageOptions = nominal3pVoltageOpts });
    this.supplyFacade.fetchedNominalSinglePhaseVoltageOptions$.pipe().subscribe(nominal1pVoltageOpts => { this.nominalSinglePhaseVoltageOptions = nominal1pVoltageOpts });
    this.supplyFacade.fetchedPhaseConductorSizingModeOptions$.pipe().subscribe(phaseConductorSizingModeOpts => { this.phaseConductorSizingModeOptions = phaseConductorSizingModeOpts });
    this.supplyFacade.fetchedVoltageDropSettingOptions$.pipe().subscribe(voltageDropSettingsOpt => { this.voltageDropSettingsOptions = voltageDropSettingsOpt });
    this.supplyFacade.fetchedNumberInParallelOptions$.pipe().subscribe(numberInParallelOpts => { this.numberInParallelOptions = numberInParallelOpts });
    this.supplyFacade.fetchedSystemEarthingOptions$.pipe().subscribe(sysEarth => { this.systemEarthingOptions = sysEarth });
    this.supplyFacade.fetchedPhaseFaultLevelsOptions$.pipe().subscribe(phaseFaultLevelsOpts => { this.phaseFaultLevelsOptions = phaseFaultLevelsOpts });
    this.supplyFacade.fetchedEarthFaultLevelsOptions$.pipe().subscribe(earthFaultLevelsOpts => { this.earthFaultLevelsOptions = earthFaultLevelsOpts });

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
}
