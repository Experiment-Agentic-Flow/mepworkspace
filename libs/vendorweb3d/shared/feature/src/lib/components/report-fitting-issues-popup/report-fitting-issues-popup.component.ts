import { Component, OnDestroy, OnInit } from '@angular/core';
import { PopupResponse, PopupType, ReportFittingIssueProductInfo } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-report-fitting-issues-popup',
  templateUrl: './report-fitting-issues-popup.component.html',
  styleUrl: './report-fitting-issues-popup.component.scss',
  standalone: false,
})
export class ReportFittingIssuesPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  reportFittingIssueProductInfo: ReportFittingIssueProductInfo;
  popupConfig = {
    class: '',
    width: '516px',
    height: '475px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
  };

  constructor(
    private popupControlService: PopupControlService,
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade
  ) {}

  ngOnInit(): void {
    this.downloadFilesFacade.reportFittingIssueProductInfo$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((reportFittingIssueProductInfo) => {
        this.reportFittingIssueProductInfo = reportFittingIssueProductInfo;
      });
  }

  close() {
    this.popupControlService.setPopupResponse(PopupResponse.Cancel);
    this.popupControlService.switchPopup(false, PopupType.ReportFittingIssues);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
