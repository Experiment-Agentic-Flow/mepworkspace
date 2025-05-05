import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableConfigurationUi } from './cable-configuration.ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { 
  CableConfig, 
  CableFacade, 
  ConduitTrunkingMaterial,
  ConduitTrunkingMaterialOptions 
} from '@hcworkspace/electricaldomain/cable/data-access';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { CableConduittrunkingMaterialComponent } from '../cable-conduittrunking-material/cable-conduittrunking-material.component';

describe('CableConfigurationUi', () => {
  let component: CableConfigurationUi;
  let fixture: ComponentFixture<CableConfigurationUi>;
  let cableConfig: CableConfig = CableConfig.FlatTouching;
  let cableConfigOpts: SelectionOptions<CableConfig> = {
    available: true,
    availableOptions: [{ available: true, displayValue: "Flat touching", notAvailableReason: "", value: CableConfig.FlatTouching }],
    notAvailableReason: ""
  }

  let cndTrnkMatOpts: ConduitTrunkingMaterialOptions = {
    available: true,
    conduitTrunkingMaterial: {
      available: true,
      availableOptions: [{ available: true, displayValue: 'Metal', value: ConduitTrunkingMaterial.Metal, notAvailableReason: '' }],
      notAvailableReason: ''
    },
    isConduitInstMethod: true,
    notAvailableReason: ''
  };

  let cableFacade: Partial<CableFacade> = {
    cableConfig$: of(cableConfig),
    fetchedConfigurationOptions$: of(cableConfigOpts),
    conduitTrunkingMaterial$: of(ConduitTrunkingMaterial.Metal),
    conduitTrunkingMaterialOpts$: of(cndTrnkMatOpts) // Updated mock
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableConfigurationUi, CableConduittrunkingMaterialComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
        providers: [{provide: CableFacade, useValue: cableFacade}],
        schemas:[NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(CableConfigurationUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
