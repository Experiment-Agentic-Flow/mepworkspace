import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageComponent } from './home-page.component';
import { HomePageHeaderComponent } from '../../components/home-page-header/home-page-header.component';
import { HomePageFooterComponent } from '../../components/home-page-footer/home-page-footer.component';
import { HomePageContentComponent } from '../../components/home-page-content/home-page-content.component';
import { HomePageBannerComponent } from '../../components/home-page-banner/home-page-banner.component';
import { SearchBarComponent } from '../../../../../../shared/feature/src/lib/components/search-bar/search-bar.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { MockComponent, MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  const routerStub: Router = <any>{
    navigateByUrl() {},
  };

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      clearSearchResults: jest.fn(),
      loadProducts: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [],
      declarations: [
        HomePageComponent,
        MockComponent(HomePageHeaderComponent),
        MockComponent(HomePageFooterComponent),
        MockComponent(HomePageContentComponent),
        MockComponent(SearchBarComponent),
        MockComponent(HomePageBannerComponent),
      ],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call "loadProducts" if searchQuery is empty string', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    const navigateByUrlSpy = jest.spyOn(routerStub, 'navigateByUrl');

    const searchQuery = ' ';

    component.startSearchProcess(searchQuery);

    expect(loadProductsSpy).not.toHaveBeenCalled();
    expect(navigateByUrlSpy).not.toHaveBeenCalled();
  });

  it('should call "loadProducts" if searchQuery is not empty string', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    const navigateByUrlSpy = jest.spyOn(routerStub, 'navigateByUrl');

    const searchQuery = 'test';

    component.startSearchProcess(searchQuery);

    expect(loadProductsSpy).toHaveBeenCalled();
    expect(navigateByUrlSpy).toHaveBeenCalled();
  });
});
