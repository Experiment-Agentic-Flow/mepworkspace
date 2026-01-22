import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableIntegralCpcComponent } from './cable-integral-cpc.component';
import { CableFacade, GenericCpcConductor, IntegralCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';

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
  }											  

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableIntegralCpcComponent,
        TranslocoTestingModule.forRoot({langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }})	
      ],
      providers: [{provide: CableFacade, useValue: cableFacade},
        provideZoneChangeDetection()
      ]
    });
    fixture = TestBed.createComponent(CableIntegralCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
