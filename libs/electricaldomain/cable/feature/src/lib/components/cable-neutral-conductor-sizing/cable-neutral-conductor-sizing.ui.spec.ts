import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableNeutralConductorSizingUi } from './cable-neutral-conductor-sizing.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, CableNeutral, NeutralSizeConductorOptions, ReducedNeutral } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal } from '@angular/core';

describe('CableNeutralConductorSizingUi', () => {
  let component: CableNeutralConductorSizingUi;
  let fixture: ComponentFixture<CableNeutralConductorSizingUi>;
  let neutralSizing: CableNeutral = {
    reducedNeutral: ReducedNeutral.Auto,
    reducedNeutralSizeId: 6
  }
  let neutralSizingOpts: NeutralSizeConductorOptions = {
    reducedNeutral: {
      availableOptions: [],
      available: true,
      notAvailableReason: ''
    },
    reducedNeutralSizeId: {
      availableOptions: [],
      available: true,
      notAvailableReason: ''
    },
    showReducedNeutralSizeSettings: false
  }
  let cableFacade: Partial<CableFacade> = {
    neutralSizeSetting$: of(neutralSizing),
    fetchedCableNeutralSettingOptions$: of(neutralSizingOpts),
    inputEnabledSignal: signal(true),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableNeutralConductorSizingUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{ provide: CableFacade, useValue: cableFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(CableNeutralConductorSizingUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
