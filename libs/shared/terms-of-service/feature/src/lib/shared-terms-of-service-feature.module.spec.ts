import { async, TestBed } from '@angular/core/testing';
import { SharedTermsOfServiceFeatureModule } from './shared-terms-of-service-feature.module';

describe('SharedTermsOfServiceFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedTermsOfServiceFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedTermsOfServiceFeatureModule).toBeDefined();
  });
});
