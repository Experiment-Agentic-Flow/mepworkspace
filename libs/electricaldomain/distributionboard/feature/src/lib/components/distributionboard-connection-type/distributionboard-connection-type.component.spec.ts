import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardConnectionTypeComponent } from './distributionboard-connection-type.component';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('DistributionboardConnectionTypeComponent', () => {
  let component: DistributionboardConnectionTypeComponent;
  let fixture: ComponentFixture<DistributionboardConnectionTypeComponent>;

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

  let dbFacade: Partial<DistributionBoardFacade> = {
    connectionType$: of(ElectricalConnectionType.AcThreePhaseNeutral),
    connectionTypeOptions$: of(connectionTypeOptions),
    isInputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardConnectionTypeComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: DistributionBoardFacade, useValue: dbFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
