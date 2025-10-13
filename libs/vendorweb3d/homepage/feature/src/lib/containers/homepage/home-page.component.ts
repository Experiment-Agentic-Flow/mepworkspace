import { Component, OnDestroy, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { 
  DEFAULT_SEARCH_PLACEHOLDER,
  PopupState,
  SearchViewModes
} from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { Vendorweb3dHomePageFacade } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { Category } from '@hcworkspace/vendorweb3d/homepage/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { 
  Filters, 
  FiltersState
} from '@hcworkspace/vendorweb3d/search/model';
import { SearchSuggestionService } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-homepage',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
  standalone: false,
})
export class HomePageComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  manufacturersItems$: Observable<Manufacturer[]>;
  areManufacturersLoading$: Observable<boolean>;
  manufacturersRedirectLink = '/search';
  manufacturersPageNum = 1;
  manufacturersPageSize = 18;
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
  productSuggestions: string[] = [];

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private homePageFacade: Vendorweb3dHomePageFacade,
    private popupControlService: PopupControlService,
    private searchSuggestionService: SearchSuggestionService,
  ) {}

  ngOnInit() {
    this.searchFacade.clearSearchResults();
    this.loadItems();
    this.subscribeToRouteFolderPopup();
    this.subscribeToProductSuggestions();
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

  subscribeToProductSuggestions(): void {
    this.searchFacade.productSuggestions$
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe(suggestions => {
      this.productSuggestions = suggestions.map(item => item.description);
    });
  }

  findProductSuggestions(searchQuery: string): void {
    this.searchFacade.loadProductSuggestions(searchQuery.trim());
  }

  handleSuggestions(event: { suggestion: string, filters: Filters, filtersState: FiltersState }) {
    this.searchSuggestionService.handleSuggestionSelected(
      event.suggestion,
      event.filters,
      event.filtersState,
      (state) => this.searchFacade.setFiltersState(state),
      (key, value) => {
        this.router.navigate(['/search'], {
          queryParams: { searchKey: this.getSuggestionPrefix(event.suggestion), [key]: value, mode: SearchViewModes.Filter },
          queryParamsHandling: 'merge'
        });
      },
      (query) => this.startSearchProcess(query),
    );
  }

  private getSuggestionPrefix(suggestion: string): string {
    const idx = suggestion.indexOf('(');
    return idx > -1 ? suggestion.slice(0, idx).trim() : suggestion;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
