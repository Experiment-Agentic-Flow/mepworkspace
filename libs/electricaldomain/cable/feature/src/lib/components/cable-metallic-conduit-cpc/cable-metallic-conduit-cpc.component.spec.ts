import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableMetallicConduitCpcComponent } from './cable-metallic-conduit-cpc.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CableFacade,
  GenericCpcConductor,
  GenericCpcConductorOptions,
  metallicConduitCpc,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableMetallicConduitCpcComponent', () => {
  let component: CableMetallicConduitCpcComponent;
  let fixture: ComponentFixture<CableMetallicConduitCpcComponent>;
  let mtcCpc: GenericCpcConductor = { isUsed: true };
  let mtcCpcOpts: GenericCpcConductorOptions = { isUsed: { available: true, notAvailableReason: '' } };
  let cableFacade: Partial<CableFacade> = {
    metallicConduitCpc$: of(mtcCpc),
    metallicConduitCpcOpts$: of(mtcCpcOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        CableMetallicConduitCpcComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    });
    fixture = TestBed.createComponent(CableMetallicConduitCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
