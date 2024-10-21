import { Component, OnDestroy, OnInit } from '@angular/core';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject, takeUntil, tap } from 'rxjs';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-requsitions',
  templateUrl: './requsitions.component.html',
  styleUrl: './requsitions.component.scss',
})
export class RequsitionsComponent implements OnDestroy, OnInit {
  private unsubscribe$ = new Subject<void>();
  showSpinner: boolean;
  tabs = [
    {
      id: 1,
      label: RequisitionStatuses.Submitted,
    },
    {
      id: 2,
      label: RequisitionStatuses.Approved,
    },
    {
      id: 3,
      label: RequisitionStatuses.Rejected,
    },
  ];
  paginationDetails: { pageNumber: number; pageSize: number } = { pageNumber: 1, pageSize: 25 };

  activeTabId: number = 1;
  activeTabName: string = this.tabs.find((tab) => tab.id === this.activeTabId)?.label;
  requisitionItems$: Observable<Paginated<RequisitionDetails>>;

  onTabChange(index: number) {
    this.activeTabId = index;

    const selectedTab = this.tabs.find((tab) => tab.id === index);

    if (selectedTab) {
      this.activeTabName = selectedTab.label;
    }
    this.paginationDetails = { ...this.paginationDetails, pageNumber: 1 };

    this.loadRequisitions(this.activeTabName?.toLowerCase());
  }

  constructor(private projectFacade: SxmobileProjectsFacade) {
    this.requisitionItems$ = this.projectFacade.getRequisitionItems$;
  }

  ngOnInit() {
    this.loadRequisitions();

    this.projectFacade.isRequisitionsLoadSuccess$
      .pipe(
        takeUntil(this.unsubscribe$),
        tap(() => (this.showSpinner = false))
      )
      .subscribe();

    this.projectFacade.isRequisitionsLoadFailure$
      .pipe(
        takeUntil(this.unsubscribe$),
        tap(() => (this.showSpinner = false))
      )
      .subscribe();
  }

  ngOnDestroy() {
    this.projectFacade.setActiveMainRoute('projects');
    this.unsubscribe$.next();
  }

  loadRequisitions(
    activeTabName: string = RequisitionStatuses.Submitted.toLowerCase(),
    paginationDetails: {
      pageNumber: number;
      pageSize: number;
    } = this.paginationDetails
  ) {
    this.showSpinner = true;

    this.projectFacade.loadRequisitions(
      activeTabName as RequisitionStatuses,
      paginationDetails.pageSize,
      paginationDetails.pageNumber
    );
  }

  onPageChange(event: CustomEvent) {
    this.paginationDetails.pageNumber = event.detail;

    this.loadRequisitions();
  }

  protected readonly RequisitionStatuses = RequisitionStatuses;
}
