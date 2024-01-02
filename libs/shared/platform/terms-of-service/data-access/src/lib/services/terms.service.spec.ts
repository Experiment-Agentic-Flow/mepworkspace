import { TestBed } from '@angular/core/testing';
import { TermsService } from './terms.service';
import { TermsConfig } from '../config/termsConfig';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Terms } from '../models/terms.model';
import { HttpResponse } from '@angular/common/http';
import { DistributorConfig } from "@hcworkspace/shared/content/distributor/management/data-access";

describe('TermsService', () => {
  const config: TermsConfig = <any>{};
  const distributorConfig: DistributorConfig = <any>{};

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TermsService,
        { provide: TermsConfig, useFactory: () => config },
        { provide: DistributorConfig, useFactory: () => distributorConfig },
      ],
    });
  });

  it('should get latest terms by sku', () => {
    config.termsURI = 'https://TermsOfServiceTest';

    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const languageSpy = spyOn(service, '_getBrowserCultureLang').and.returnValue('en-US');
    const PRODUCT_SKU = 'sku';
    const emissions = [];
    service.getTermsOfService(PRODUCT_SKU, false).subscribe((e) => emissions.push(e));

    const req = httpTestController.expectOne({
      url: config.termsURI + `/terms/${PRODUCT_SKU}/en-US`,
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
    config.termsURI = 'https://TermsOfServiceTest';
    config.termsCommonTag = 'termsCommonTag';

    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const languageSpy = spyOn(service, '_getBrowserCultureLang').and.returnValue('en-US');
    const PRODUCT_SKU = 'sku';
    const termsTag = 'termsCommonTag';
    const emissions = [];
    service.getTermsOfService(PRODUCT_SKU, true).subscribe((e) => emissions.push(e));

    const req = httpTestController.expectOne({
      url: config.termsURI + `/terms/${termsTag}/en-US`,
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
    config.termsURI = 'https://TermsOfServiceTest';
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    service.acceptTermsOfService(<any>{}).subscribe(e => emissions.push(e));

    const req = httpTestController.expectOne({
      url: config.termsURI + '/terms/accepted',
      method: 'PUT'
    });

    req.flush(<any>{});

    expect(req.request.method).toEqual('PUT');
    expect(req.request.url).toEqual(config.termsURI + '/terms/accepted');
    expect(emissions[0]).toEqual(<any>{});
  });

  it('should call correct endpoint on initializeCustomerId()', () => {
    distributorConfig.distributorURI = 'http://distributorServiceUrl/distributor';
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    service.initializeCustomerId().subscribe(e => emissions.push(e));

    const req = httpTestController.expectOne({
      url: distributorConfig.distributorURI + '/v1/initialSetup',
      method: 'PUT'
    });

    req.flush(<any>{});

    expect(req.request.method).toEqual('PUT');
    expect(req.request.url).toEqual(distributorConfig.distributorURI + '/v1/initialSetup');
    expect(emissions[0]).toEqual(<any>{});
  });

  it('should call the /status GET endpoint with sku on getAcceptanceTermsStatus() when getByTag is false', () => {
    config.termsURI = 'https://TermsOfServiceTest';
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    const sku = 'sku';
    service.getAcceptanceTermsStatus(sku, false).subscribe((e) => emissions.push(e));

    const expectedUrl = `${config.termsURI}/terms/status/${sku}`;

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
    const termsCommonTag = 'termsCommonTag';
    config.termsURI = 'https://TermsOfServiceTest';
    config.termsCommonTag = termsCommonTag;

    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: TermsService = TestBed.inject(TermsService);
    const emissions = [];
    const sku = 'sku';
    service.getAcceptanceTermsStatus(sku, true).subscribe((e) => emissions.push(e));

    const expectedUrl = `${config.termsURI}/terms/status/${sku}/${termsCommonTag}`;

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
