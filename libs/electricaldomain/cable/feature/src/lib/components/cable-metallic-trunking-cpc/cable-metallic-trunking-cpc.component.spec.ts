import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableMetallicTrunkingCpcComponent } from './cable-metallic-trunking-cpc.component';
import {
  GenericCpcConductor,
  GenericCpcConductorOptions,
  CableFacade,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableMetallicTrunkingCpcComponent', () => {
  let component: CableMetallicTrunkingCpcComponent;
  let fixture: ComponentFixture<CableMetallicTrunkingCpcComponent>;
  let mttCpc: GenericCpcConductor = { isUsed: true };
  let mttCpcOpts: GenericCpcConductorOptions = { isUsed: { available: true, notAvailableReason: '' } };
  let cableFacade: Partial<CableFacade> = {
    metallicTrunkingCpc$: of(mttCpc),
    metallicTrunkingCpcOpts$: of(mttCpcOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        CableMetallicTrunkingCpcComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    });
    fixture = TestBed.createComponent(CableMetallicTrunkingCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
