import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableArmouredCpcComponent } from './cable-armoured-cpc.component';
import { GenericCpcConductor, GenericCpcConductorOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableArmouredCpcComponent', () => {
  let component: CableArmouredCpcComponent;
  let fixture: ComponentFixture<CableArmouredCpcComponent>;
  let armCpc : GenericCpcConductor = { isUsed : true };
  let armCpcOpts : GenericCpcConductorOptions = { isUsed: {available: true, notAvailableReason: ""} };
  let cableFacade : Partial<CableFacade> = {
    armouredCpc$: of(armCpc),
    armouredCpcOpts$: of(armCpcOpts),
    inputEnabledSignal: signal(true),
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableArmouredCpcComponent,TranslocoTestingModule.forRoot({langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }})		],
      providers: [{provide: CableFacade, useValue: cableFacade},
        provideZoneChangeDetection()
      ]
    });
    fixture = TestBed.createComponent(CableArmouredCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
