import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HomePageService } from '../services/homepage.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dHomePageDataAccessModule } from "@hcworkspace/vendorweb3d/homepage/data-access";

describe('HomePageService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        MockModule(Vendorweb3dHomePageDataAccessModule),
      ],
      providers: [
        HomePageService,
      ],
    });
  });

  it('should be created', () => {
    const homePageService: HomePageService = TestBed.inject(HomePageService);
    expect(homePageService).toBeTruthy();
  });
});