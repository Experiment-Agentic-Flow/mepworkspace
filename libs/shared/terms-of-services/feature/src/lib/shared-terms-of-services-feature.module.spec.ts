import { async, TestBed } from '@angular/core/testing';
import { SharedTermsOfServicesFeatureModule } from './shared-terms-of-services-feature.module';

describe('SharedTermsOfServicesFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedTermsOfServicesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedTermsOfServicesFeatureModule).toBeDefined();
  });
});
