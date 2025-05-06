import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, take, takeUntil, tap, withLatestFrom } from 'rxjs';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Router } from '@angular/router';
import { ProcurementProject, requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';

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
  showSmallSpinner: boolean;
  pageToLoad: number = 1;
  tabs = [
    {
      id: requisitionTabsConst.All.id,
      label: RequisitionStatuses.All,
      active: true
    },
    {
      id: requisitionTabsConst.Submitted.id,
      label: RequisitionStatuses.Submitted,
      active: false
    },
    {
      id: requisitionTabsConst.Approved.id,
      label: RequisitionStatuses.Approved,
      active: false
    },
    {
      id: requisitionTabsConst.Rejected.id,
      label: RequisitionStatuses.Rejected,
      active: false
    },
  ];
  paginationDetails: { pageNumber: number; pageSize: number } = { pageNumber: 1, pageSize: 10 };
  activeTabId: number;
  activeTabName: string = this.tabs.find((tab) => tab.id === this.activeTabId)?.label;
  requisitionItems: Paginated<RequisitionDetails>;
  productImageLoadStateMap = {};
  projects: ProcurementProject[];
  totalItems: number = 0;
  currentTab: string = RequisitionStatuses.All;

  constructor(
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private projectFacade: SxmobileProjectsFacade,
    private router: Router
  ) {
  }

  ngOnInit() {

    this.requisitionsFacade.resetRequisitionSummary();

    this.projectFacade.allUserProjectsItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((projects) => {
      this.projects = projects;
    })

    this.requisitionsFacade.isRequisitionsLoadSuccess$
      .pipe(
        takeUntil(this.unsubscribe$),
        tap(() => {
          this.showSpinner = false;
          this.showSmallSpinner = false;

        })
      )
      .subscribe();

    this.requisitionsFacade.isRequisitionsLoadFailure$
      .pipe(
        takeUntil(this.unsubscribe$),
        tap(() => {
          this.showSpinner = false;
          this.showSmallSpinner = false;
        })
      )
      .subscribe();

    this.requisitionsFacade.getActiveTabId$.pipe(takeUntil(this.unsubscribe$)).subscribe((tabId: number) => {
      this.activeTabId = tabId ?? requisitionTabsConst.All.id;
      this.setActiveTab(this.activeTabId);
      this.showSpinner = true;
      this.loadRequisitionsHandler();
    });
  }

  onScroll(event: Event) {
    const target = event.target as HTMLElement;

    if (this.isUserNearBottom(target) && !this.areSpinnersVisible() && !this.isLastPage()) {
      this.showSmallSpinner = true;
      this.loadRequisitionsHandler();
    }
  }

  private areSpinnersVisible():boolean {
    return this.showSpinner || this.showSmallSpinner;
  }

  private isLastPage():boolean {
    return this.requisitionItems?.totalPages < this.pageToLoad;
  }


  private isUserNearBottom(target: HTMLElement): boolean {
    const threshold = 150;
    const position = target.scrollTop + target.clientHeight; // <- Measure position differently
    const height = target.scrollHeight; // <- Measure height differently
    return position > height - threshold;
  }

  onTabChange(event: any) {

    if (this.activeTabId !== event.detail) {
      this.totalItems = 0;
      this.requisitionItems = null;
      this.setActiveTab(event.detail);
      this.requisitionsFacade.setActiveTabId(event.detail);
      this.requisitionsFacade.resetRequisitionSummary();
      this.clearProductImageLoadStateMap();
    }
  }

  setActiveTab(index: number){
    this.tabs.forEach((tab) => tab.active = false);
    let activeTab =  this.tabs.find(tab => tab.id === index);
    activeTab.active = true;
    this.activeTabName = activeTab.label;
  }


  loadRequisitionsHandler() {

    //is the users changes the tab, we need to begin from the first page
    if(this.currentTab !== this.activeTabName) {
      this.pageToLoad = 1;
      this.currentTab = this.activeTabName;
    }

    this.showSpinner = true;
    this.requisitionsFacade.loadRequisitions(this.activeTabName as RequisitionStatuses, this.paginationDetails.pageSize, this.pageToLoad);

    this.requisitionsFacade.isRequisitionsLoadSuccess$.pipe(take(1), withLatestFrom(this.requisitionsFacade.getRequisitionItems$)).subscribe(([response, requisitionItems]) => {
      this.pageToLoad++;
      this.requisitionItems = this.requisitionItems ? {
        ...this.requisitionItems,
        items: [...this.requisitionItems.items, ...requisitionItems.items],
      } : requisitionItems;

    })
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


  ngOnDestroy() {
    this.projectFacade.setActiveMainRoute('projects');
    //we need to reset the summary, so next time when we enter, to not have dublicates. Maybe we can improve in the future?????
    this.requisitionsFacade.resetRequisitionSummary();
    this.unsubscribe$.next();
  }
}
