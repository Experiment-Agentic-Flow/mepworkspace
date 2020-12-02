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
      providers: [{ provide: SitesConfig, useFactory: () => config }]
    });
    config.sitesURI = uri;
  });

  it('should be created', () => {
    const service: SitesService = TestBed.inject(SitesService);
    expect(service).toBeTruthy();
  });

  describe('get sites', () => {
    it('should return an Observable<Contact>', () => {
      const dummySites: Site[] = [
        {
          id: '2000',
          Name: '__Test1__',
          AddressLine1: '__TestAddressLine1__',
          AddressLine2: '__TestAddressLine12__',
          City: '__TestCity1__',
          Country: '__TestCountry1__',
          StateProvince: '__TestProvince1__',
          PostalCode: '__TestPostalCode1__'
        },
        {
          id: '5000',
          Name: '__Test2__',
          AddressLine1: '__TestAddressLine12__',
          AddressLine2: '__TestAddressLine22__',
          City: '__TestCity2__',
          Country: '__TestCountry2__',
          StateProvince: '__TestProvince2__',
          PostalCode: '__TestPostalCode2__'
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

    it('should receive an error on getting contacts', () => {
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
});
