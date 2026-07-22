import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { of } from 'rxjs';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DistributionBoardDetailsComponent } from './distributionboard-details.component';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('DistributionboardDetailsComponent', () => {
  let component: DistributionBoardDetailsComponent;
  let fixture: ComponentFixture<DistributionBoardDetailsComponent>;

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
    connectionTypeOptions$: of(connectionTypeOptions),
    updateDetailsValidationErrors: jest.fn(),
    isInputEnabledSignal: signal(true),
  };

  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade> = {
    getBulkCombinationOptions: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionBoardDetailsComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DistributionBoardFacade, useFactory: () => dbFacade },
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
