import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableEntity, CableFacade, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import {
  EarthFaultDisconnectionTimeOptions,
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { CableConnectionComponent } from './cable-connection.component';

describe('CableConnectionComponent', () => {
  let component: CableConnectionComponent;
  let fixture: ComponentFixture<CableConnectionComponent>;
  let fetchedCable: ViewCable = {};
  let efDiscTimeOpts: EarthFaultDisconnectionTimeOptions = {
    maxDisconnectionTimeMode: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
    disconnectionTime: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
    autoDisconnectionTime: null,
    autoDisconnectionTimeString: '',
    earthFaultDisconnectionLimitInfo: null,
  };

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

  let cableFacade: Partial<CableFacade> = {
    fetchedEarthFaultDisconnectionTimeOptions$: of(efDiscTimeOpts),
    fetchedCable$: of(fetchedCable),
    connectionTypeOptions$: of(connectionTypeOptions),
    inputEnabledSignal: signal(true),
    updateEarthFaultDisconnectionLimit: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableConnectionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: [languageEnglish], defaultLang: languageEnglish },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        provideMockStore<CableEntity>({}),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableConnectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
