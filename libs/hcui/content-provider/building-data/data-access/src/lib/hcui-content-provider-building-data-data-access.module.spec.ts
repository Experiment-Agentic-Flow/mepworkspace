import { waitForAsync, TestBed } from '@angular/core/testing';
import { BuildingDataDataAccessConfig } from './config/building-data-access.config';
import { HcuiContentProviderBuildingDataDataAccessModule } from './shared-content-providers-building-data-data-access.module';

describe('HcuiContentProviderBuildingDataDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProviderBuildingDataDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProviderBuildingDataDataAccessModule).toBeDefined();
  });

  it('should provide the module configuration file', () => {
    const config = TestBed.inject(BuildingDataDataAccessConfig);
    expect(config).toBeDefined();
  });
});
