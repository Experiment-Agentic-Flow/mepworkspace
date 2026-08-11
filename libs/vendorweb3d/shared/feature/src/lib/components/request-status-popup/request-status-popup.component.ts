import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType, ReportFittingIssues } from '@hcworkspace/vendorweb3d/shared/model';
import { ItemClickEvent } from 'devextreme/ui/tabs';
import { getReportIssuesLoading, Vendorweb3dFittingIssuesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';

@Component({
  selector: 'mep-request-status-popup',
  templateUrl: './request-status-popup.component.html',
  styleUrl: './request-status-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RequestStatusPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  reportIssuesLoading$: Observable<boolean>;
  reportIssues: ReportFittingIssues[];
  popupConfig = {
    class: 'popup',
    width: '988px',
    height: '',
    popupPosition: {
      my: 'right top',
      at: 'right top',
      offset: '0 65',
    },
    titleClass: '',
    contentClass: '',
    enableBodyScroll: false,
  };

  selectedTabIndex: number = 0;
  selectedStatus: string = 'All';

  tabs = [
    {
      id: 0,
      text: 'All',
      icon: '/assets/images/icons/flag-outline-icon.svg',
    },
    {
      id: 1,
      text: 'Submitted',
      icon: '/assets/images/icons/send-icon.svg',
    },
    {
      id: 2,
      text: 'Under Review',
      icon: '/assets/images/icons/eye-icon.svg',
    },
    {
      id: 3,
      text: 'Complete',
      icon: '/assets/images/icons/check-circle-icon.svg',
    },
    {
      id: 4,
      text: 'Denied',
      icon: '/assets/images/icons/off-circle-icon.svg',
    },
  ];

  constructor(
    private readonly popupControlService: PopupControlService,
    private readonly fittingIssuesFacade: Vendorweb3dFittingIssuesFacade,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.reportIssuesLoading$ = this.store.select(getReportIssuesLoading);
    this.fittingIssuesFacade.loadReportIssues();
    this.fittingIssuesFacade.reportIssues$.pipe(takeUntil(this.unsubscribe$)).subscribe((reportIssues) => {
      this.reportIssues = reportIssues.items;
    });
  }

  closePopup(): void {
    this.popupControlService.switchPopup(false, PopupType.RequestStatus);
  }

  onTabSelect(event: ItemClickEvent): void {
    this.selectedStatus = event.itemData.text;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
