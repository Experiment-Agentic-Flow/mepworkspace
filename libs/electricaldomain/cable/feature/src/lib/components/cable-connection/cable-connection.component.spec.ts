import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableConnectionComponent } from './cable-connection.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CableEntity, CableFacade, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { EarthFaultDisconnectionTimeOptions, ElectricalConnectionType, Phase, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';

describe('CableConnectionComponent', () => {
  let component: CableConnectionComponent;
  let fixture: ComponentFixture<CableConnectionComponent>;
  let fetchedCable: ViewCable = {};
  let efDiscTimeOpts: EarthFaultDisconnectionTimeOptions = {
    maxDisconnectionTimeMode: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    disconnectionTime: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    autoDisconnectionTime: null,
    autoDisconnectionTimeString: '',
    earthFaultDisconnectionLimitInfo: null
  }

  let phaseOpts : SelectionOptions<Phase> = {
    availableOptions: [],
    available: true,
    notAvailableReason: ''
  }

  let connectionTypeOptions: SelectionOptions<ElectricalConnectionType> = {
    availableOptions: [
      { available: true, displayValue: "AcThreePhaseNeutral", value: ElectricalConnectionType.AcThreePhaseNeutral, notAvailableReason: "" },
      { available: true, displayValue: "AcThreePhase", value: ElectricalConnectionType.AcThreePhase, notAvailableReason: "" },
      { available: true, displayValue: "AcSinglePhaseNeutral", value: ElectricalConnectionType.AcSinglePhaseNeutral, notAvailableReason: "" }
    ],
    available: true,
    notAvailableReason: ''
  }

  let cableFacade: Partial<CableFacade> = {
    fetchedEarthFaultDisconnectionTimeOptions$: of(efDiscTimeOpts),
    fetchedCable$: of(fetchedCable),
    fetchedPhaseOptions$: of(phaseOpts),
    connectionTypeOptions$: of(connectionTypeOptions)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableConnectionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideMockStore<CableEntity>({})]
    }).compileComponents();

    fixture = TestBed.createComponent(CableConnectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
