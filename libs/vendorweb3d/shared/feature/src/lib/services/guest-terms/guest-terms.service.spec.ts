import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { GuestTermsService } from './guest-terms.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('GuestTermsService', () => {
  let service: GuestTermsService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [GuestTermsService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(GuestTermsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set guest terms complete', () => {
    service.guestTermsComplete.subscribe((value) => {
      expect(value).toBe(true);
    });
    service.setTermsComplete(true);
  });

  it('should set guest terms popup type', () => {
    service.guestTermsPopupType.subscribe((value) => {
      expect(value).toBe('info');
    });
    service.setTermsPopupType('info');
  });
});
