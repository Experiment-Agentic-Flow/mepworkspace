import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, takeUntil, tap } from 'rxjs';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-requisitions',
  templateUrl: './requisitions.component.html',
  styleUrl: './requisitions.component.scss',
})
export class RequisitionsComponent implements OnDestroy, OnInit {
  private unsubscribe$ = new Subject<void>();
  protected readonly RequisitionStatuses = RequisitionStatuses;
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

  constructor(
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private projectFacade: SxmobileProjectsFacade,
    private router: Router
  ) {
    this.requisitionItems$ = this.requisitionsFacade.getRequisitionItems$;
  }

  ngOnInit() {
    this.loadRequisitions();

    this.requisitionsFacade.isRequisitionsLoadSuccess$
      .pipe(
        takeUntil(this.unsubscribe$),
        tap(() => (this.showSpinner = false))
      )
      .subscribe();

    this.requisitionsFacade.isRequisitionsLoadFailure$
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

  onTabChange(index: number) {
    this.activeTabId = index;

    const selectedTab = this.tabs.find((tab) => tab.id === index);

    if (selectedTab) {
      this.activeTabName = selectedTab.label;
    }
    this.paginationDetails = { ...this.paginationDetails, pageNumber: 1 };

    this.loadRequisitions(this.activeTabName?.toLowerCase());
  }

  loadRequisitions(
    activeTabName: string = RequisitionStatuses.Submitted.toLowerCase(),
    paginationDetails: {
      pageNumber: number;
      pageSize: number;
    } = this.paginationDetails
  ) {
    this.showSpinner = true;

    this.requisitionsFacade.loadRequisitions(
      activeTabName as RequisitionStatuses,
      paginationDetails.pageSize,
      paginationDetails.pageNumber
    );
  }

  onPageChange(event: CustomEvent) {
    this.paginationDetails.pageNumber = event.detail;

    this.loadRequisitions();
  }

  onItemClick(requisitionId: string) {
    this.requisitionsFacade.setSelectedRequisitionId(requisitionId);

    this.router.navigate(['requisitions', requisitionId]);
  }
}
