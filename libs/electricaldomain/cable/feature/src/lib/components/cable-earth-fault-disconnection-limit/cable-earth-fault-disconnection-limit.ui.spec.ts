import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableFacade, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { EarthFaultDisconnectionTimeOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { CableEarthFaultDisconnectionLimitUiComponent } from './cable-earth-fault-disconnection-limit.ui';
import { EVENT_ED_EARTH_FAULT_DISCONNECTION_LIMIT_MODE_TOGGLED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableEarthFaultDisconnectionLimitUiComponent', () => {
  let component: CableEarthFaultDisconnectionLimitUiComponent;
  let fixture: ComponentFixture<CableEarthFaultDisconnectionLimitUiComponent>;
  let fetchedCable: ViewCable = {
    earthFaultDisconnectionTime: {
      maxDisconnectionTimeMode: 1,
      disconnectionTime: 30,
    }
  };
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
  let cableFacade: Partial<CableFacade> = {
    fetchedCable$: of(fetchedCable),
    fetchedEarthFaultDisconnectionTimeOptions$: of(efDiscTimeOpts),
    inputEnabledSignal: signal(true),
    updateEarthFaultDisconnectionLimit: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
  }
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  beforeEach(async () => {

    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [CableEarthFaultDisconnectionLimitUiComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideMockStore({}),
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableEarthFaultDisconnectionLimitUiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('updateMaxDisconnectionTimeMode', () => {  

    it('should send Gainsight event and update facade when updateMaxDisconnectionTimeMode is called', () => {
    
      component.updateMaxDisconnectionTimeMode();

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_EARTH_FAULT_DISCONNECTION_LIMIT_MODE_TOGGLED, { 
        projectId: 'test-project-id', 
        cableId: 'test-cable-id',
        maxDisconnectionTimeMode: 'Auto' });
      expect(cableFacade.updateEarthFaultDisconnectionLimit).toHaveBeenCalledWith(component.earthFaultDisconnectionTime!.maxDisconnectionTimeMode);
    });
  });
});
