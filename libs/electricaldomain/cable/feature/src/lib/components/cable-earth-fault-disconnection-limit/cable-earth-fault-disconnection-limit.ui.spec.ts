import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableEarthFaultDisconnectionLimitUiComponent } from './cable-earth-fault-disconnection-limit.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { EarthFaultDisconnectionTimeOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableEarthFaultDisconnectionLimitUiComponent', () => {
  let component: CableEarthFaultDisconnectionLimitUiComponent;
  let fixture: ComponentFixture<CableEarthFaultDisconnectionLimitUiComponent>;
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
  let cableFacade: Partial<CableFacade> = {
    fetchedCable$: of(fetchedCable),
    fetchedEarthFaultDisconnectionTimeOptions$: of(efDiscTimeOpts),
    inputEnabledSignal: signal(true)
  }
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableEarthFaultDisconnectionLimitUiComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideMockStore({}),
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableEarthFaultDisconnectionLimitUiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
