import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyConnectionVoltageComponent } from './supply-connection-voltage.component';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyFacade, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ElectricalConnectionType, SpecificPhase, SelectionOptions, NumberOptions, PhaseConductorSizingMode, VoltageDropMode, VoltageDropSupplyType, VoltageDropSettingsOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal } from '@angular/core';

describe('SupplyConnectionVoltageComponent', () => {
  let component: SupplyConnectionVoltageComponent;
  let fixture: ComponentFixture<SupplyConnectionVoltageComponent>;
  let supplyFacade: SupplyFacade;
  let connectionTypeOpts: SelectionOptions<ElectricalConnectionType> = {
    available: true,
    availableOptions: [],
    notAvailableReason: '',
  } 
  let specificPhaseOpts: SelectionOptions<SpecificPhase> = {
    available: true,
    availableOptions: [],
    notAvailableReason: '',
  }

  let dummyNumberOpts: NumberOptions = {
    available: true,
    additionalInfo: '',
    decimalPlaces: 1,
    maxValue: 440,
    maxValueInclusive: true,
    minValue: 230,
    minValueInclusive: true,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 230, 
    notAvailableReason: ''
  }

  let supply: ViewSupply = {
    nominalSinglePhaseVoltage: 100,
    nominalThreePhaseVoltage: 200,
    voltageDropSettings: { addAdditionalDropAllowance: false, limitsPercent: 5, voltageDropMode: VoltageDropMode.Standard, supplyType: VoltageDropSupplyType.Private}
  }

  let phaseCondSizeOpts: SelectionOptions<PhaseConductorSizingMode> = {
    available: true,
    availableOptions: [],
    notAvailableReason: ''
  }

  let voltageDropSettingsOpts : VoltageDropSettingsOptions = {
    addAdditionalDropAllowance: {available: true, notAvailableReason: ''},
    limitsPercent: dummyNumberOpts,
    minVoltageDropLimits: dummyNumberOpts,
    supplyType: {available: true, availableOptions: [], notAvailableReason: ''},
    voltageDropLimits: dummyNumberOpts,
    voltageDropMode: {available: true, availableOptions: [], notAvailableReason: ''}
  }

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.connectionTypeOptions$ = of(connectionTypeOpts);
    supplyFacade.specificPhaseOptions$ = of(specificPhaseOpts);
    supplyFacade.fetchedSupply$ = of(supply);
    supplyFacade.fetchedVoltageDropSettingOptions$ = of(voltageDropSettingsOpts);
    supplyFacade.fetchedFrequencyOptions$ = EMPTY;
    supplyFacade.fetchedPhaseConductorSizingModeOptions$ = of(phaseCondSizeOpts);
    supplyFacade.fetchedNumberInParallel$ = EMPTY;
    supplyFacade.fetchedNominalSinglePhaseVoltageOptions$ = of(dummyNumberOpts);
    supplyFacade.fetchedNominalThreePhaseVoltageOptions$ = of(dummyNumberOpts);
    supplyFacade.inputEnabledSignal = signal(true);

    await TestBed.configureTestingModule({
      imports: [SupplyConnectionVoltageComponent,TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      }),],
      providers:[provideMockStore({}), {provide: SupplyFacade, useValue: supplyFacade} ]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyConnectionVoltageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
