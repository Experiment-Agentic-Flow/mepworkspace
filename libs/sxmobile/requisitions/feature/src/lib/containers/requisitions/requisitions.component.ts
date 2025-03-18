import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, takeUntil, tap } from 'rxjs';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Router } from '@angular/router';
import { requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-requisitions',
  templateUrl: './requisitions.component.html',
  styleUrl: './requisitions.component.scss',
  standalone: false,
})
export class RequisitionsComponent implements OnDestroy, OnInit {
  private unsubscribe$ = new Subject<void>();
  protected readonly RequisitionStatuses = RequisitionStatuses;
  showSpinner: boolean;
  tabs = [
    {
      id: requisitionTabsConst.Submitted.id,
      label: RequisitionStatuses.Submitted,
    },
    {
      id: requisitionTabsConst.Approved.id,
      label: RequisitionStatuses.Approved,
    },
    {
      id: requisitionTabsConst.Rejected.id,
      label: RequisitionStatuses.Rejected,
    },
  ];
  paginationDetails: { pageNumber: number; pageSize: number } = { pageNumber: 1, pageSize: 10 };
  activeTabId: number;
  activeTabName: string = this.tabs.find((tab) => tab.id === this.activeTabId)?.label;
  requisitionItems$: Observable<Paginated<RequisitionDetails>>;
  productImageLoadStateMap = {};

  constructor(
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private projectFacade: SxmobileProjectsFacade,
    private router: Router
  ) {
    this.requisitionItems$ = this.requisitionsFacade.getRequisitionItems$;
  }

  ngOnInit() {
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

    this.requisitionsFacade.getActiveTabId$.pipe(takeUntil(this.unsubscribe$)).subscribe((tabId: number) => {
      this.activeTabId = tabId ?? requisitionTabsConst.Submitted.id;
      this.loadRequisitionsHandler(this.activeTabId);
    });
  }

  ngOnDestroy() {
    this.projectFacade.setActiveMainRoute('projects');
    this.unsubscribe$.next();
  }

  onTabChange(index: number) {
    if (this.activeTabId !== index) {
      this.activeTabId = index;
      this.requisitionsFacade.setActiveTabId(index);
      this.clearProductImageLoadStateMap();

      const selectedTab = this.tabs.find((tab) => tab.id === index);

      if (selectedTab) {
        this.activeTabName = selectedTab.label;
      }
    }
  }

  loadRequisitionsHandler(index: number) {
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

    this.clearProductImageLoadStateMap();
    this.loadRequisitions(this.activeTabName?.toLowerCase());
  }

  onItemClick(requisitionId: string) {
    this.requisitionsFacade.setSelectedRequisitionId(requisitionId);

    this.router.navigate(['requisitions', requisitionId]);
  }

  setImageLoadedState(id: string): void {
    this.productImageLoadStateMap[id] = true;
  }

  clearProductImageLoadStateMap(): void {
    this.productImageLoadStateMap = {};
  }
}
