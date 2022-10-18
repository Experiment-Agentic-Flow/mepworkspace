import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedMepLicenseModelModule } from './shared-mep-license-model.module';

describe('SharedMepLicenseModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedMepLicenseModelModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedMepLicenseModelModule).toBeDefined();
  });
});
