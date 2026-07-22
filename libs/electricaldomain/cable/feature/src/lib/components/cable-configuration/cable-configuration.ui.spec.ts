import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableConfigurationUi } from './cable-configuration.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CableConfig,
  CableFacade,
  ConduitTrunkingMaterialOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableConfigurationUi', () => {
  let component: CableConfigurationUi;
  let fixture: ComponentFixture<CableConfigurationUi>;
  let cableConfig: CableConfig = CableConfig.FlatTouching;
  let cableConfigOpts: SelectionOptions<CableConfig> = {
    available: true,
    availableOptions: [
      { available: true, displayValue: 'Flat touching', notAvailableReason: '', value: CableConfig.FlatTouching },
    ],
    notAvailableReason: '',
  };

  let cndTrnkMatOpts: ConduitTrunkingMaterialOptions = {
    available: true,
    conduitTrunkingMaterial: { available: true, availableOptions: [], notAvailableReason: '' },
    isConduitInstMethod: true,
    notAvailableReason: '',
  };

  let cableFacade: Partial<CableFacade> = {
    cableConfig$: of(cableConfig),
    fetchedConfigurationOptions$: of(cableConfigOpts),
    conduitTrunkingMaterialOpts$: of(cndTrnkMatOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableConfigurationUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableConfigurationUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
