import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedHvacSpecificationsDataAccessModule } from './shared-hvac-specifications-data-access.module';
import { HvacSpecificationsConfig } from './config/hvac-specifications.config';

describe('SharedTermsOfServiceDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedHvacSpecificationsDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedHvacSpecificationsDataAccessModule).toBeDefined();
  });

  it('should check forRoot', () => {
    const config = <HvacSpecificationsConfig>{};
    const result = SharedHvacSpecificationsDataAccessModule.forRoot(config);

    expect(result.ngModule).toBe(SharedHvacSpecificationsDataAccessModule);
    expect(result.providers.length).toBe(1);
    expect((<any>result.providers[0]).provide).toBe(HvacSpecificationsConfig);
    expect((<any>result.providers[0]).useValue).toBe(config);
  });
});
