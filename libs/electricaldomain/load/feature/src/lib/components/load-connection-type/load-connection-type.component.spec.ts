import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadConnectionTypeComponent } from './load-connection-type.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { ElectricalConnectionType, SelectionOptions } from '../../../../../../common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('LoadConnectionTypeComponent', () => {
  let component: LoadConnectionTypeComponent;
  let fixture: ComponentFixture<LoadConnectionTypeComponent>;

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
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoadConnectionTypeComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: LoadFacade, useValue: loadFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
