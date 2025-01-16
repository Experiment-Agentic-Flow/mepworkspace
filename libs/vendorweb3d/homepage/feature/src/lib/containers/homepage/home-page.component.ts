import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { DEFAULT_SEARCH_PLACEHOLDER, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { debounceTime, fromEvent, Observable, Subject, takeUntil, tap } from 'rxjs';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { Vendorweb3dHomePageFacade } from '@hcworkspace/vendorweb3d/homepage/data-access';
import {
  CATEGORIES_PAGE_SIZE_DEFAULT,
  CATEGORIES_PAGE_SIZE_ULTRA,
  Category,
  MANUFACTURERS_PAGE_SIZE_DEFAULT,
  MANUFACTURERS_PAGE_SIZE_ULTRA,
  ULTRA_RESOLUTION,
} from '@hcworkspace/vendorweb3d/homepage/model';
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
  manufacturersPageSize = MANUFACTURERS_PAGE_SIZE_DEFAULT;
  private unsubscribe$ = new Subject<void>();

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
  categoriesPageSize = CATEGORIES_PAGE_SIZE_DEFAULT;
  screenWidth: number;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private homePageFacade: Vendorweb3dHomePageFacade,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit() {
    this.searchFacade.clearSearchResults();

    if (window.innerWidth >= ULTRA_RESOLUTION) {
      this.setPageSize(MANUFACTURERS_PAGE_SIZE_ULTRA, CATEGORIES_PAGE_SIZE_ULTRA);
    }
    this.screenWidth = window.innerWidth;

    this.onWindowChange();
    this.loadItems();
    this.isDownloadsPopupVisible$ = this.popupControlService.showDownloadsPopup;
    this.isSignInPopupVisible$ = this.popupControlService.showSignInPopup;
    this.isGuestPopupVisible$ = this.popupControlService.showGuestPopup;
    this.isRoutePopupVisible$ = this.popupControlService.showRouteFolderPopup;
    this.isFileReplacePopupVisible$ = this.popupControlService.showFileReplacePopup;
  }

  loadItems(): void {
    this.manufacturersFacade.loadManufacturersData(this.manufacturersPageNum, this.manufacturersPageSize);
    this.homePageFacade.loadCategoriesData(this.categoriesPageNum, this.categoriesPageSize);

    this.manufacturersItems$ = this.manufacturersFacade.manufacturersItems$;
    this.areManufacturersLoading$ = this.manufacturersFacade.areManufacturersLoading$;
    this.manufacturersLoadingError$ = this.manufacturersFacade.manufacturersLoadingError$;

    this.categoriesItems$ = this.homePageFacade.categoriesItems$;
    this.areCategoriesLoading$ = this.homePageFacade.areCategoriesLoading$;
    this.categoriesLoadingError$ = this.homePageFacade.categoriesLoadingError$;
  }

  onWindowChange(): void {
    fromEvent(window, 'resize')
      .pipe(
        debounceTime(400),
        tap((event: UIEvent) => {
          const width = event.target['innerWidth'];
          if (width >= ULTRA_RESOLUTION && this.screenWidth < ULTRA_RESOLUTION) {
            this.setPageSize(MANUFACTURERS_PAGE_SIZE_ULTRA, CATEGORIES_PAGE_SIZE_ULTRA);
            this.loadItems();
          }
          if (width < ULTRA_RESOLUTION && this.screenWidth >= ULTRA_RESOLUTION) {
            this.setPageSize(MANUFACTURERS_PAGE_SIZE_DEFAULT, CATEGORIES_PAGE_SIZE_DEFAULT);
            this.loadItems();
          }
          this.screenWidth = width;
        }, takeUntil(this.unsubscribe$))
      )
      .subscribe();
  }

  setPageSize(manufacturersPageSize: number, categoriesPageSize: number): void {
    this.manufacturersPageSize = manufacturersPageSize;
    this.categoriesPageSize = categoriesPageSize;
  }

  startSearchProcess(searchKey: string) {
    if (searchKey.trim()) {
      this.router.navigateByUrl(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
