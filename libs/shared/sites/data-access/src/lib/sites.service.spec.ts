import { TestBed } from '@angular/core/testing';
import { Site, SitesConfig } from '..';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SitesService } from './sites.service';

describe('SitesService', () => {
  const config: SitesConfig = <any>{};
  const uri = 'http://sitesUri';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SitesService, { provide: SitesConfig, useFactory: () => config }]
    });
    config.sitesURI = uri;
  });

  it('should be created', () => {
    const service: SitesService = TestBed.inject(SitesService);
    expect(service).toBeTruthy();
  });

  describe('get sites', () => {
    it('should return an Observable<Site>', () => {
      const dummySites: Site[] = [
        {
          id: '2000',
          name: '__Test1__',
          addressLine1: '__TestAddressLine1__',
          addressLine2: '__TestAddressLine12__',
          city: '__TestCity1__',
          country: '__TestCountry1__',
          stateProvince: '__TestProvince1__',
          postalCode: '__TestPostalCode1__'
        },
        {
          id: '5000',
          name: '__Test2__',
          addressLine1: '__TestAddressLine12__',
          addressLine2: '__TestAddressLine22__',
          city: '__TestCity2__',
          country: '__TestCountry2__',
          stateProvince: '__TestProvince2__',
          postalCode: '__TestPostalCode2__'
        }
      ];

      const sitesService: SitesService = TestBed.inject(SitesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      sitesService.getSites().subscribe(data => {
        emits = data;
      });

      const req = httpTestingController.expectOne(uri);
      req.flush(dummySites);

      httpTestingController.verify();
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummySites);
    });

    it('should be a GET call to sites uri with "No-Toast-On-Error" in headers', () => {
      const sitesService: SitesService = TestBed.inject(SitesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      sitesService.getSites().subscribe();

      const req = httpTestingController.expectOne(uri);

      httpTestingController.verify();
      expect(req.request.method).toEqual('GET');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });

    it('should receive an error on getting sites', () => {
      const sitesService: SitesService = TestBed.inject(SitesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      sitesService.getSites().subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(uri);
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      httpTestingController.verify();

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(uri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
    });
  });

  describe('saveContact()', () => {
    it('should return an Observable<Site>', () => {
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const sitesService: SitesService = TestBed.inject(SitesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedSite;
      sitesService.saveSite(site).subscribe(data => (receivedSite = data));

      const request = httpTestingController.expectOne(uri);
      request.flush(site);
      expect(receivedSite).toEqual(site);
      httpTestingController.verify();
    });

    it('should be a PUT call to save site uri with "No-Toast-On-Error" in headers', () => {
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const sitesService: SitesService = TestBed.inject(SitesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      sitesService.saveSite(site).subscribe();

      const saveSiteRequest = httpTestingController.expectOne(uri);
      expect(saveSiteRequest.request.method).toEqual('PUT');
      expect(saveSiteRequest.request.headers.get('No-Toast-On-Error')).toEqual('true')
      httpTestingController.verify();
    });

    it('should receive an error on saving contact', () => {
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const sitesService: SitesService = TestBed.inject(SitesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];

      sitesService.saveSite(site).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const siteSaveRequest = httpTestingController.expectOne(uri);
      const message = 'Server Error';
      const code = 401;
      siteSaveRequest.flush(null, { status: code, statusText: message });

      expect(siteSaveRequest.request.method).toEqual('PUT');
      expect(siteSaveRequest.request.url).toEqual(uri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });
});
