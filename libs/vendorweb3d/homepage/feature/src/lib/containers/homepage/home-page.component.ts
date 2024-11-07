import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { DEFAULT_SEARCH_PLACEHOLDER, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import {
  selectManufacturersError,
  selectManufacturersItems,
  selectManufacturersLoading,
  Vendorweb3dManufacturersFacade,
} from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import {
  selectCategoriesError,
  selectCategoriesItems,
  selectCategoriesLoading,
  Vendorweb3dHomePageFacade,
} from '@hcworkspace/vendorweb3d/homepage/data-access';
import { Category } from '@hcworkspace/vendorweb3d/homepage/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';

@Component({
  selector: 'mep-homepage',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
})
export class HomePageComponent implements OnInit {
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  manufacturersItems$: Observable<Manufacturer[]>;
  areManufacturersLoading$: Observable<boolean>;
  manufacturersLoadingError$: Observable<any>;
  manufacturersRedirectLink = '/search';
  manufacturersPageNum = 1;
  manufacturersPageSize = 16;

  categoriesItems$: Observable<Category[]>;
  areCategoriesLoading$: Observable<boolean>;
  categoriesLoadingError$: Observable<any>;
  isDownloadsPopupVisible$: Observable<boolean>;
  isSignInPopupVisible$: Observable<boolean>;
  isGuestPopupVisible$: Observable<boolean>;
  isRoutePopupVisible$: Observable<boolean>;
  isFileReplacePopupVisible$: Observable<boolean>;
  categoriesRedirectLink = '/search';
  categoriesPageNum = 1;
  categoriesPageSize = 8;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private homePageFacade: Vendorweb3dHomePageFacade,
    private store: Store,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit() {
    this.searchFacade.clearSearchResults();

    this.manufacturersFacade.loadManufacturersData(this.manufacturersPageNum, this.manufacturersPageSize);
    this.homePageFacade.loadCategoriesData(this.categoriesPageNum, this.categoriesPageSize);

    this.manufacturersItems$ = this.store.select(selectManufacturersItems);
    this.areManufacturersLoading$ = this.store.select(selectManufacturersLoading);
    this.manufacturersLoadingError$ = this.store.select(selectManufacturersError);

    this.categoriesItems$ = this.store.select(selectCategoriesItems);
    this.areCategoriesLoading$ = this.store.select(selectCategoriesLoading);
    this.categoriesLoadingError$ = this.store.select(selectCategoriesError);

    this.isDownloadsPopupVisible$ = this.popupControlService.showDownloadsPopup;
    this.isSignInPopupVisible$ = this.popupControlService.showSignInPopup;
    this.isGuestPopupVisible$ = this.popupControlService.showGuestPopup;
    this.isRoutePopupVisible$ = this.popupControlService.showRouteFolderPopup;
    this.isFileReplacePopupVisible$ = this.popupControlService.showFileReplacePopup;
  }

  startSearchProcess(searchKey: string) {
    if (searchKey.trim()) {
      this.router.navigateByUrl(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
    }
  }
}
