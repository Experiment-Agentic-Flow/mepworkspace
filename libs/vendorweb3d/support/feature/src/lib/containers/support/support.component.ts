import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { DEFAULT_SEARCH_PLACEHOLDER, PopupState, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { Router } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SupportComponent implements OnInit {
  private readonly unsubscribe$ = new Subject<void>();

  isProductPopupVisible$: Observable<boolean>;
  isDownloadsPopupVisible$: Observable<boolean>;
  isSignInPopupVisible$: Observable<boolean>;
  isGuestPopupVisible$: Observable<boolean>;
  isFileReplacePopupVisible$: Observable<boolean>;
  isReportFittingIssuesPopupVisible$: Observable<boolean>;
  isRequestStatusPopupVisible$: Observable<boolean>;
  isDownloadInProgressPopupVisible$: Observable<boolean>;
  routePopupData: PopupState;
  productSuggestions: string[] = [];

  constructor(
    private readonly router: Router,
    private readonly popupControlService: PopupControlService,
    private readonly searchFacade: Vendorweb3dSearchFacade
  ) {}

  ngOnInit() {
    this.subscribeToRouteFolderPopup();
    this.subscribeToProductSuggestions();
    this.isProductPopupVisible$ = this.popupControlService.showProductPopup;
    this.isDownloadsPopupVisible$ = this.popupControlService.showDownloadsPopup;
    this.isSignInPopupVisible$ = this.popupControlService.showSignInPopup;
    this.isGuestPopupVisible$ = this.popupControlService.showGuestPopup;
    this.isFileReplacePopupVisible$ = this.popupControlService.showFileReplacePopup;
    this.isReportFittingIssuesPopupVisible$ = this.popupControlService.showReportFittingIssuesPopup;
    this.isRequestStatusPopupVisible$ = this.popupControlService.showRequestStatusPopup;
    this.isDownloadInProgressPopupVisible$ = this.popupControlService.showDownloadInProgressPopup;
  }

  protected readonly defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;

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
    this.searchFacade.productSuggestions$.pipe(takeUntil(this.unsubscribe$)).subscribe((suggestions) => {
      this.productSuggestions = suggestions.map((item) => item.description);
    });
  }

  findProductSuggestions(searchQuery: string): void {
    this.searchFacade.loadProductSuggestions(searchQuery.trim());
  }

  handleSuggestions(event: { suggestion: string }): void {
    this.startSearchProcess(event.suggestion);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
