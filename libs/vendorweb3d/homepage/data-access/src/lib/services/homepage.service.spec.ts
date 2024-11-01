import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HomePageService } from '../services/homepage.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dHomePageDataAccessModule } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { of } from 'rxjs';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient } from '@angular/common/http';

describe('HomePageService', () => {
  let homePageService: HomePageService;
  let http: HttpClient;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dHomePageDataAccessModule)],
      providers: [
        HomePageService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
      ],
    });

    homePageService = TestBed.inject(HomePageService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    const homePageService: HomePageService = TestBed.inject(HomePageService);
    expect(homePageService).toBeTruthy();
  });

  it('getCategories should call appropriate end point without params', () => {
    jest.spyOn(http, 'get').mockReturnValue(of([]));

    homePageService.getCategories().subscribe(() => {
      expect(http.get).toHaveBeenCalledWith(`${baseUri}/categories`);
    });
  });

  it('getCategories should call appropriate end point with params', () => {
    jest.spyOn(http, 'get').mockReturnValue(of([]));

    homePageService.getCategories(1, 1, '2.0').subscribe(() => {
      expect(http.get).toHaveBeenCalledWith(`${baseUri}/categories?Pagination.PageNumber=1&Pagination.PageSize=1&api-version=2.0`);
    });
  });
});
