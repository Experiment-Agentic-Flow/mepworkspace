import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableConnectionTypeComponent } from './cable-connection-type.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, Signal, provideZoneChangeDetection } from '@angular/core';

describe('CableConnectionTypeComponent', () => {
  let component: CableConnectionTypeComponent;
  let fixture: ComponentFixture<CableConnectionTypeComponent>;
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
    connectionType$: of(ElectricalConnectionType.AcThreePhaseNeutral),
    connectionTypeOptions$: of(connectionTypeOptions),
    inputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableConnectionTypeComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
