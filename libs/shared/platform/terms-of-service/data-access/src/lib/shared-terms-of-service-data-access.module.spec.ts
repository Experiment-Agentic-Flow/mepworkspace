import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedTermsOfServiceDataAccessModule } from './shared-terms-of-service-data-access.module';
import { TermsConfig } from './config/termsConfig';

describe('SharedTermsOfServiceDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTermsOfServiceDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedTermsOfServiceDataAccessModule).toBeDefined();
  });

  it('should check forRoot', () => {
    const config = <TermsConfig>{};
    const result = SharedTermsOfServiceDataAccessModule.forRoot(config);

    expect(result.ngModule).toBe(SharedTermsOfServiceDataAccessModule);
    expect(result.providers.length).toBe(1);
    expect((<any>result.providers[0]).provide).toBe(TermsConfig);
    expect((<any>result.providers[0]).useValue).toBe(config);
  });
});
