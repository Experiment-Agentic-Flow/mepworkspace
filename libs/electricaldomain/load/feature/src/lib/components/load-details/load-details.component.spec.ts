import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadDetailsComponent } from './load-details.component';
import { LoadFacade } from '../../../../../data-access/src';
import { ElectricalConnectionType, SelectionOptions } from '../../../../../../common/data-access/src/lib/common.models';
import { StoreModule } from '@ngrx/store';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';

describe('LoadDetailComponent', () => {
  let component: LoadDetailsComponent;
  let fixture: ComponentFixture<LoadDetailsComponent>;
  let connectionTypeOptions: SelectionOptions<ElectricalConnectionType> = {
    availableOptions: [
      {
        available: true,
        displayValue: 'AcThreePhaseNeutral',
        value: ElectricalConnectionType.AcThreePhaseNeutral,
        notAvailableReason: '',
      },
      {
        available: true,
        displayValue: 'AcThreePhase',
        value: ElectricalConnectionType.AcThreePhase,
        notAvailableReason: '',
      },
      {
        available: true,
        displayValue: 'AcSinglePhaseNeutral',
        value: ElectricalConnectionType.AcSinglePhaseNeutral,
        notAvailableReason: '',
      },
    ],
    available: true,
    notAvailableReason: '',
  };

  let loadFacade: Partial<LoadFacade> = {
    connectionType$: of(ElectricalConnectionType.AcThreePhaseNeutral),
    connectionTypeOptions$: of(connectionTypeOptions),
    inputEnabledSignal: signal(true),
    fetchedLoad$: of(undefined),
    fetchedLoadTypeOptions$: of(undefined),
    fetchedRegulation$: of(undefined),
    is30mARcdRequired$: of(undefined),
    isAfddRequired$: of(undefined),
    fetchedLoadingOptions$: of(undefined),
    truePowerOptions$: of(undefined),
    diversityOptions$: of(undefined),
    earthFaultDisconnectionTimeOptions$: of(undefined),
    updateDetailsValidationErrors: () => {},
    updateDesignCurrent: () => {},
    updateTruePower: () => {},
    updatePowerFactor: () => {},
    updateThirdHarmonic: () => {},
    updateDiversityFactor: () => {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot(),
        LoadDetailsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: LoadFacade, useValue: loadFacade }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(LoadDetailsComponent);
    component = fixture.componentInstance;
    fixture = TestBed.createComponent(LoadDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
