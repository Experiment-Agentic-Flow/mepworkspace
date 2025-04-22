import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Router } from '@angular/router';
import {
  DEFAULT_RECORD_COUNT,
  DEFAULT_SEARCH_PLACEHOLDER,
  SearchViewModes,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';

@Component({
  selector: 'mep-manufacturers',
  templateUrl: './manufacturers.component.html',
  styleUrls: ['./manufacturers.component.scss'],
  standalone: false
})
export class ManufacturersComponent implements OnInit {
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
  redirectLink = '/search';
  manufacturersPageNum = 1;
  manufacturersPageSize = 100;

  constructor(
    private router: Router,
    private searchFacade: Vendorweb3dSearchFacade,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit() {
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
  }

  startSearchProcess(searchQuery: string) {
    if (searchQuery.trim()) {
      this.searchFacade.loadProducts(SearchLoadTypes.New, searchQuery, 1, DEFAULT_RECORD_COUNT);

      this.router.navigateByUrl(`/search?searchKey=${searchQuery}&mode=${SearchViewModes.Filter}`);
    }
  }
}
