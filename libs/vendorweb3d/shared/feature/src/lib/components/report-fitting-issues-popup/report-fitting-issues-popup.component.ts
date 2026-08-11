import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PopupResponse, PopupType, ReportFittingIssueProductInfo } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { Vendorweb3dFittingIssuesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-report-fitting-issues-popup',
  templateUrl: './report-fitting-issues-popup.component.html',
  styleUrl: './report-fitting-issues-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReportFittingIssuesPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  reportFittingIssueProductInfo: ReportFittingIssueProductInfo;
  fileDetails: string = '';
  popupConfig = {
    class: '',
    width: '516px',
    height: '535px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
  };

  constructor(
    private readonly popupControlService: PopupControlService,
    private readonly fittingIssuesFacade: Vendorweb3dFittingIssuesFacade
  ) {}

  ngOnInit(): void {
    this.fittingIssuesFacade.reportFittingIssueProductInfo$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((reportFittingIssueProductInfo) => {
        this.reportFittingIssueProductInfo = reportFittingIssueProductInfo;
        this.fileDetails = reportFittingIssueProductInfo.applicationVersion
          ? `${reportFittingIssueProductInfo.fileType.toUpperCase()}, ${reportFittingIssueProductInfo.applicationVersion}`
          : `${reportFittingIssueProductInfo.fileType.toUpperCase()}`;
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
