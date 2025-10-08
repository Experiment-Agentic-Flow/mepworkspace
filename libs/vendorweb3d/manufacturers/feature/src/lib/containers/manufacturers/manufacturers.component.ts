import { Component, OnInit } from '@angular/core';
import { 
  SearchSuggestionService,
  Vendorweb3dSearchFacade
} from '@hcworkspace/vendorweb3d/search/data-access';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Router } from '@angular/router';
import {
  DEFAULT_RECORD_COUNT,
  DEFAULT_SEARCH_PLACEHOLDER,
  PopupState,
  SearchViewModes,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { 
  Filters,
  FiltersState,
  SearchLoadTypes
} from '@hcworkspace/vendorweb3d/search/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';

@Component({
  selector: 'mep-manufacturers',
  templateUrl: './manufacturers.component.html',
  styleUrls: ['./manufacturers.component.scss'],
  standalone: false,
})
export class ManufacturersComponent implements OnInit {
  private unsubscribe$ = new Subject<void>();

  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  manufacturersItems$: Observable<Manufacturer[]>;
  areManufacturersLoading$: Observable<boolean>;
  isDownloadsPopupVisible$: Observable<boolean>;
  isProductPopupVisible$: Observable<boolean>;
  isSignInPopupVisible$: Observable<boolean>;
  isGuestPopupVisible$: Observable<boolean>;
  isFileReplacePopupVisible$: Observable<boolean>;
  isReportFittingIssuesPopupVisible$: Observable<boolean>;
  isRequestStatusPopupVisible$: Observable<boolean>;
  isDownloadInProgressPopupVisible$: Observable<boolean>;
  redirectLink = '/search';
  manufacturersPageNum = 1;
  manufacturersPageSize = 100;
  routePopupData: PopupState;
  productSuggestions: string[] = [];

  constructor(
    private router: Router,
    private searchFacade: Vendorweb3dSearchFacade,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private popupControlService: PopupControlService,
    private searchSuggestionService: SearchSuggestionService,
  ) {}

  ngOnInit() {
    this.subscribeToRouteFolderPopup();
    this.subscribeToProductSuggestions();

    this.manufacturersFacade.loadManufacturersData(this.manufacturersPageNum, this.manufacturersPageSize);

    this.manufacturersItems$ = this.manufacturersFacade.manufacturersItems$;
    this.areManufacturersLoading$ = this.manufacturersFacade.areManufacturersLoading$;

    this.isDownloadsPopupVisible$ = this.popupControlService.showDownloadsPopup;
    this.isProductPopupVisible$ = this.popupControlService.showProductPopup;
    this.isSignInPopupVisible$ = this.popupControlService.showSignInPopup;
    this.isGuestPopupVisible$ = this.popupControlService.showGuestPopup;
    this.isFileReplacePopupVisible$ = this.popupControlService.showFileReplacePopup;
    this.isReportFittingIssuesPopupVisible$ = this.popupControlService.showReportFittingIssuesPopup;
    this.isRequestStatusPopupVisible$ = this.popupControlService.showRequestStatusPopup;
    this.isDownloadInProgressPopupVisible$ = this.popupControlService.showDownloadInProgressPopup;
  }

  startSearchProcess(searchQuery: string) {
    if (searchQuery.trim()) {
      this.searchFacade.loadProducts(SearchLoadTypes.New, searchQuery, DEFAULT_RECORD_COUNT, 1);

      this.router.navigateByUrl(`/search?searchKey=${searchQuery}&mode=${SearchViewModes.Filter}`);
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
