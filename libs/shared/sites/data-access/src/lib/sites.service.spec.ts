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
          stateProvinceRegion: '__TestProvince1__',
          zipPostalCode: '__TestPostalCode1__'
        },
        {
          id: '5000',
          name: '__Test2__',
          addressLine1: '__TestAddressLine12__',
          addressLine2: '__TestAddressLine22__',
          city: '__TestCity2__',
          country: '__TestCountry2__',
          stateProvinceRegion: '__TestProvince2__',
          zipPostalCode: '__TestPostalCode2__'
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
});
