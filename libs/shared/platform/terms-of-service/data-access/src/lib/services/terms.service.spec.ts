import { TestBed } from '@angular/core/testing';
import { TermsService } from './terms.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Terms } from '../models/terms.model';
import { HttpResponse } from '@angular/common/http';
import {
  TERMS_CONFIG_COMMON_TAG,
  TERMS_OF_SERVICE_BASE_URI,
} from '@hcworkspace/shared/platform/terms-of-service/tokens';

describe('TermsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TermsService,
        { provide: TERMS_OF_SERVICE_BASE_URI, useFactory: () => 'http://terms.of.service/terms-of-service' },
        { provide: TERMS_CONFIG_COMMON_TAG, useFactory: () => 'COMMON_TAG' },
      ],
    });
  });

  it('should get latest terms by sku', () => {
    const termsURI = 'http://terms.of.service/terms-of-service';

    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const languageSpy = jest.spyOn(service, '_getBrowserCultureLang').mockReturnValue('en-US');
    const PRODUCT_SKU = 'sku';
    const emissions = [];
    service.getTermsOfService(PRODUCT_SKU, false).subscribe((e) => emissions.push(e));

    const req = httpTestController.expectOne({
      url: termsURI + `/terms/${PRODUCT_SKU}/en-US`,
      method: 'GET',
    });

    const terms: Terms = {
      downloadUrl: 'downloadUrl',
      id: 'id',
      language: 'en-US',
      majorVersion: 0,
      minorVersion: 0,
      productSku: PRODUCT_SKU,
    };
    req.flush(terms);

    expect(emissions[0]).toEqual(terms);
    expect(languageSpy).toHaveBeenCalledTimes(1);
  });

  it('should get latest terms by termsTag', () => {
    const termsURI = 'http://terms.of.service/terms-of-service';
    const termsCommonTag = 'COMMON_TAG';

    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const languageSpy = jest.spyOn(service, '_getBrowserCultureLang').mockReturnValue('en-US');
    const PRODUCT_SKU = 'sku';
    const emissions = [];
    service.getTermsOfService(PRODUCT_SKU, true).subscribe((e) => emissions.push(e));

    const req = httpTestController.expectOne({
      url: termsURI + `/terms/${termsCommonTag}/en-US`,
      method: 'GET',
    });

    const terms: Terms = {
      downloadUrl: 'downloadUrl',
      id: 'id',
      language: 'en-US',
      majorVersion: 0,
      minorVersion: 0,
      productSku: PRODUCT_SKU,
    };
    req.flush(terms);

    expect(emissions[0]).toEqual(terms);
    expect(languageSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the /accepted PUT endpoint on acceptTermsOfService()', () => {
    const termsURI = 'http://terms.of.service/terms-of-service';
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    service.acceptTermsOfService(<any>{}).subscribe((e) => emissions.push(e));

    const req = httpTestController.expectOne({
      url: termsURI + '/terms/accepted',
      method: 'PUT',
    });

    req.flush(<any>{});

    expect(req.request.method).toEqual('PUT');
    expect(req.request.url).toEqual(termsURI + '/terms/accepted');
    expect(emissions[0]).toEqual(<any>{});
  });

  it('should call the /status GET endpoint with sku on getAcceptanceTermsStatus() when getByTag is false', () => {
    const termsURI = 'http://terms.of.service/terms-of-service';
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    const sku = 'sku';
    service.getAcceptanceTermsStatus(sku, false).subscribe((e) => emissions.push(e));

    const expectedUrl = `${termsURI}/terms/status/${sku}`;

    const req = httpTestController.expectOne({
      url: expectedUrl,
      method: 'GET',
    });

    req.event(new HttpResponse<boolean>({ body: false }));

    expect(req.request.method).toEqual('GET');
    expect(req.request.url).toEqual(expectedUrl);
    expect(emissions[0]).toEqual(false);
  });

  it('should call the /status GET endpoint with sku amd termsCommonTag on getAcceptanceTermsStatus() when getByTag is true', () => {
    const termsURI = 'http://terms.of.service/terms-of-service';
    const termsCommonTag = 'COMMON_TAG';

    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    const sku = 'sku';
    service.getAcceptanceTermsStatus(sku, true).subscribe((e) => emissions.push(e));

    const expectedUrl = `${termsURI}/terms/status/${sku}/${termsCommonTag}`;

    const req = httpTestController.expectOne({
      url: expectedUrl,
      method: 'GET',
    });

    req.event(new HttpResponse<boolean>({ body: false }));

    expect(req.request.method).toEqual('GET');
    expect(req.request.url).toEqual(expectedUrl);
    expect(emissions[0]).toEqual(false);
  });
});
