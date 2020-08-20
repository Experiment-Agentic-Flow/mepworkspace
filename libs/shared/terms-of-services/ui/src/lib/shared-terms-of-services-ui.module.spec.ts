import { async, TestBed } from '@angular/core/testing';
import { SharedTermsOfServicesUiModule } from './shared-terms-of-services-ui.module';

describe('SharedTermsOfServicesUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedTermsOfServicesUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedTermsOfServicesUiModule).toBeDefined();
  });
});
