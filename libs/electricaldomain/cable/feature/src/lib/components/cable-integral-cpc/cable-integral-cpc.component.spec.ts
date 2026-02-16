import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection, signal } from '@angular/core';
import { CableFacade, GenericCpcConductor, IntegralCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { CableIntegralCpcComponent } from './cable-integral-cpc.component';
import { EVENT_ED_INTEGRAL_CPC_TOGGLED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableIntegralCpcComponent', () => {
  let component: CableIntegralCpcComponent;
  let fixture: ComponentFixture<CableIntegralCpcComponent>;
  let intCpc : GenericCpcConductor = { isUsed : true };
  let intCpcOpts : IntegralCpcConductorOptions = { isUsed: {available: true, notAvailableReason: ''},
                                                   isInteractable: true, unInteractableReason: ''  }
	let cableFacade: Partial<CableFacade> = {
    integralCpc$: of(intCpc),
    integralCpcOpts$: of(intCpcOpts),
    inputEnabledSignal: signal(true),
    updateIntegralCpc: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
  }
  let aptrinsicService : jest.Mocked<AptrinsicService>;					  

  beforeEach(() => {

    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    TestBed.configureTestingModule({
      imports: [CableIntegralCpcComponent,
        TranslocoTestingModule.forRoot({langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }})	
      ],
      providers: [
        {provide: CableFacade, useValue: cableFacade},
        {provide: AptrinsicService, useValue: aptrinsicService},
        provideZoneChangeDetection()
      ]
    });
    fixture = TestBed.createComponent(CableIntegralCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('updateIntegralCpc', () => {  

    it('should send Gainsight event and update facade when updateIntegralCpc is called', () => {
    
      component.updateIntegralCpc(intCpc, true);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_INTEGRAL_CPC_TOGGLED, { 
        ProjectId: 'test-project-id', 
        CableId: 'test-cable-id',
        IsChecked: true });
      expect(cableFacade.updateIntegralCpc).toHaveBeenCalledWith(intCpc);
    });
  });
});
