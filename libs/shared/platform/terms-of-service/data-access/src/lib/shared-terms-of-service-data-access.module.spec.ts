import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedTermsOfServiceDataAccessModule } from './shared-terms-of-service-data-access.module';

describe('SharedTermsOfServiceDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTermsOfServiceDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedTermsOfServiceDataAccessModule).toBeDefined();
  });
});
