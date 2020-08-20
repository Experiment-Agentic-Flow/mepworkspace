import { async, TestBed } from '@angular/core/testing';
import { SharedTermsOfServicesDataAccessModule } from './shared-terms-of-services-data-access.module';

describe('SharedTermsOfServicesDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedTermsOfServicesDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedTermsOfServicesDataAccessModule).toBeDefined();
  });
});
