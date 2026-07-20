import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedTermsOfServiceUiModule } from './shared-terms-of-service-ui.module';

describe('SharedTermsOfServiceUiModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTermsOfServiceUiModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedTermsOfServiceUiModule).toBeDefined();
  });
});
