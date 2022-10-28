import { waitForAsync, TestBed } from '@angular/core/testing';
import { BuildingDataDataAccessConfig } from './config/building-data-access.config';
import { SharedContentProvidersBuildingDataDataAccessModule } from './shared-content-providers-building-data-data-access.module';

describe('SharedContentProvidersBuildingDataDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersBuildingDataDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersBuildingDataDataAccessModule).toBeDefined();
  });

  it('should provide the module configuration file', () => {
    const config = TestBed.inject(BuildingDataDataAccessConfig);
    expect(config).toBeDefined();
  });
});
