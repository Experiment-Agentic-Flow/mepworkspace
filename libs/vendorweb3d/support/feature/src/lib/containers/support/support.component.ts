import { Component, OnInit } from '@angular/core';
import { DEFAULT_SEARCH_PLACEHOLDER, PopupState, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { Router } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';

@Component({
  selector: 'mep-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss'],
  standalone: false,
})
export class SupportComponent implements OnInit {
  private unsubscribe$ = new Subject<void>();
  isProductPopupVisible$: Observable<boolean>;
  isDownloadsPopupVisible$: Observable<boolean>;
  isSignInPopupVisible$: Observable<boolean>;
  isGuestPopupVisible$: Observable<boolean>;
  isFileReplacePopupVisible$: Observable<boolean>;
  isReportFittingIssuesPopupVisible$: Observable<boolean>;
  isRequestStatusPopupVisible$: Observable<boolean>;
  isDownloadInProgressPopupVisible$: Observable<boolean>;
  routePopupData: PopupState;

  constructor(
    private router: Router,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit() {
    this.subscribeToRouteFolderPopup();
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
