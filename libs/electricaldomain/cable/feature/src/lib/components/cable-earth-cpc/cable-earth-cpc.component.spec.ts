import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableEarthCpcComponent } from './cable-earth-cpc.component';
import {
  GenericCpcConductor,
  GenericCpcConductorOptions,
  CableFacade,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableEarthCpcComponent', () => {
  let component: CableEarthCpcComponent;
  let fixture: ComponentFixture<CableEarthCpcComponent>;
  let earCpc: GenericCpcConductor = { isUsed: true };
  let earCpcOpts: GenericCpcConductorOptions = { isUsed: { available: true, notAvailableReason: '' } };
  let cableFacade: Partial<CableFacade> = {
    earthCpc$: of(earCpc),
    earthCpcOpts$: of(earCpcOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        CableEarthCpcComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    });
    fixture = TestBed.createComponent(CableEarthCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
