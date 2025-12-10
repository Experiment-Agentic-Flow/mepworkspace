import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TermsOfServiceApiService } from './terms-of-service-api.services';
import { TermsOfServiceFacade } from '../+state/terms-of-service.facade';

describe('TermsOfServiceApiService', () => {
  const facadeStub: Partial<TermsOfServiceFacade> = {
    isTermsAccepted$: of(true),
    termsDownloadUrl$: of('https://example.com/terms.pdf'),
  } as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TermsOfServiceApiService, { provide: TermsOfServiceFacade, useValue: facadeStub }],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(TermsOfServiceApiService);
    expect(service).toBeTruthy();
  });

  it('should delegate isTermsAccepted$ to facade', (done) => {
    const service = TestBed.inject(TermsOfServiceApiService);
    service.isTermsAccepted$.subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });

  it('should expose termsDownloadUrl$ from facade', (done) => {
    const service = TestBed.inject(TermsOfServiceApiService);
    service.termsDownloadUrl$.subscribe((url) => {
      expect(url).toBe('https://example.com/terms.pdf');
      done();
    });
  });
});
