import { TestBed } from '@angular/core/testing';
import { TermsService } from './terms.service';
import { TermsConfig } from '../config/termsConfig';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Terms } from '../models/terms.model';

describe('TermsService', () => {
  const config: TermsConfig = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TermsService, { provide: TermsConfig, useFactory: () => config }]
    });
  });

  it('should get latest terms by sku', () => {
    config.termsURI = 'https://TermsOfServiceTest';
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const languageSpy = spyOn(service, '_getBrowserCultureLang').and.returnValue('en-US');
    const PRODUCT_SKU = 'sku';
    const emissions = [];
    service.getTermsOfService(PRODUCT_SKU).subscribe(e => emissions.push(e));

    const req = httpTestController.expectOne({
      url: config.termsURI + `/terms/${PRODUCT_SKU}/en-US`,
      method: 'GET'
    });

    const terms: Terms = {
      downloadUrl: 'downloadUrl',
      id: 'id',
      language: 'en-US',
      majorVersion: 0,
      minorVersion: 0,
      productSku: 'sku'
    };
    req.flush(terms);

    expect(emissions[0]).toEqual(terms);
    expect(languageSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the '/accepted' PUT endpoint on acceptTermsOfService()', () => {
    config.termsURI = 'https://TermsOfServiceTest';
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    service.acceptTermsOfService(<any>{}).subscribe(e => emissions.push(e));

    const req = httpTestController.expectOne({
      url: config.termsURI + '/terms/accepted',
      method: 'PUT',
    });

    req.flush(<any>{});

    expect(req.request.method).toEqual('PUT');
    expect(req.request.url).toEqual(config.termsURI + '/terms/accepted');
    expect(emissions[0]).toEqual(<any>{});
  });
});
