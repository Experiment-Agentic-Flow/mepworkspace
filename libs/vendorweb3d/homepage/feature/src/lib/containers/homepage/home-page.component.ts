import { Component, OnDestroy, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { DEFAULT_SEARCH_PLACEHOLDER, PopupState, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { Vendorweb3dHomePageFacade } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { Category } from '@hcworkspace/vendorweb3d/homepage/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';

@Component({
  selector: 'mep-homepage',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
  standalone: false,
})
export class HomePageComponent implements OnInit, OnDestroy {
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  manufacturersItems$: Observable<Manufacturer[]>;
  areManufacturersLoading$: Observable<boolean>;
  manufacturersRedirectLink = '/search';
  manufacturersPageNum = 1;
  manufacturersPageSize = 18;
  private unsubscribe$ = new Subject<void>();

  categoriesItems$: Observable<Category[]>;
  areCategoriesLoading$: Observable<boolean>;
  isDownloadsPopupVisible$: Observable<boolean>;
  isSignInPopupVisible$: Observable<boolean>;
  isGuestPopupVisible$: Observable<boolean>;
  isFileReplacePopupVisible$: Observable<boolean>;
  isReportFittingIssuesPopupVisible$: Observable<boolean>;
  isRequestStatusPopupVisible$: Observable<boolean>;
  isDownloadInProgressPopupVisible$: Observable<boolean>;
  routePopupData: PopupState;
  categoriesRedirectLink = '/search';
  categoriesPageNum = 1;
  categoriesPageSize = 9;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private homePageFacade: Vendorweb3dHomePageFacade,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit() {
    this.searchFacade.clearSearchResults();
    this.loadItems();
    this.subscribeToRouteFolderPopup();
    this.isDownloadsPopupVisible$ = this.popupControlService.showDownloadsPopup;
    this.isSignInPopupVisible$ = this.popupControlService.showSignInPopup;
    this.isGuestPopupVisible$ = this.popupControlService.showGuestPopup;
    this.isFileReplacePopupVisible$ = this.popupControlService.showFileReplacePopup;
    this.isReportFittingIssuesPopupVisible$ = this.popupControlService.showReportFittingIssuesPopup;
    this.isRequestStatusPopupVisible$ = this.popupControlService.showRequestStatusPopup;
    this.isDownloadInProgressPopupVisible$ = this.popupControlService.showDownloadInProgressPopup;
  }

  loadItems(): void {
    this.manufacturersFacade.loadManufacturersData(this.manufacturersPageNum, this.manufacturersPageSize);
    this.homePageFacade.loadCategoriesData(this.categoriesPageNum, this.categoriesPageSize);

    this.manufacturersItems$ = this.manufacturersFacade.manufacturersItems$;
    this.areManufacturersLoading$ = this.manufacturersFacade.areManufacturersLoading$;

    this.categoriesItems$ = this.homePageFacade.categoriesItems$;
    this.areCategoriesLoading$ = this.homePageFacade.areCategoriesLoading$;
  }

  startSearchProcess(searchKey: string) {
    if (searchKey.trim()) {
      this.router.navigateByUrl(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
    }
  }

  subscribeToRouteFolderPopup(): void {
    this.popupControlService.showRouteFolderPopup
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => (this.routePopupData = data));
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
