import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableInstallationMethodUi } from './cable-installation-method.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CableFacade,
  InstallationMethod,
  InstallationMethodOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableInstallationMethodUi', () => {
  let component: CableInstallationMethodUi;
  let fixture: ComponentFixture<CableInstallationMethodUi>;
  let instMethod: InstallationMethod = {
    id: 72,
  };
  let instMethodOpts: InstallationMethodOptions = {
    id: {
      availableOptions: [],
    },
  };
  let cableFacade: Partial<CableFacade> = {
    installMethod$: of(instMethod),
    fetchedInstallationMethodOptions$: of(instMethodOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableInstallationMethodUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableInstallationMethodUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
