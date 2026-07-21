import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableSheathedCpcComponent } from './cable-sheathed-cpc.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CableFacade,
  GenericCpcConductor,
  GenericCpcConductorOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableSheathedCpcComponent', () => {
  let component: CableSheathedCpcComponent;
  let fixture: ComponentFixture<CableSheathedCpcComponent>;
  let sheathCpc: GenericCpcConductor = { isUsed: true };
  let sheathCpcOpts: GenericCpcConductorOptions = { isUsed: { available: true, notAvailableReason: '' } };
  let cableFacade: Partial<CableFacade> = {
    sheathedCpc$: of(sheathCpc),
    sheathedCpcOpts$: of(sheathCpcOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        CableSheathedCpcComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    });
    fixture = TestBed.createComponent(CableSheathedCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
