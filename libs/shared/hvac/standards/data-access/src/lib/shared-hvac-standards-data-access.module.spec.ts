import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedHvacStandardsDataAccessModule } from './shared-hvac-standards-data-access.module';
import { HvacStandardsConfig } from './config/hvac-standards.config';

describe('SharedTermsOfServiceDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedHvacStandardsDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedHvacStandardsDataAccessModule).toBeDefined();
  });

  it('should check forRoot', () => {
    const config = <HvacStandardsConfig>{};
    const result = SharedHvacStandardsDataAccessModule.forRoot(config);

    expect(result.ngModule).toBe(SharedHvacStandardsDataAccessModule);
    expect(result.providers.length).toBe(3);
    expect((<any>result.providers[0]).provide).toBe(HvacStandardsConfig);
    expect((<any>result.providers[0]).useValue).toBe(config);
  });
});
