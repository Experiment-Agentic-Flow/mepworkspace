import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, take, takeUntil, tap } from 'rxjs';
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
  requisitionItems$: Observable<Paginated<RequisitionDetails>>;
  productImageLoadStateMap = {};
  projects: ProcurementProject[];

  constructor(
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private projectFacade: SxmobileProjectsFacade,
    private router: Router
  ) {
    this.requisitionItems$ = this.requisitionsFacade.getRequisitionItems$;
  }

  ngOnInit() {

    this.projectFacade.allUserProjectsItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((projects) => {
      this.projects = projects;
    })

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
      this.activeTabId = tabId ?? requisitionTabsConst.All.id;
      this.loadRequisitionsHandler(this.activeTabId);
    });
  }

  ngOnDestroy() {
    this.projectFacade.setActiveMainRoute('projects');
    this.unsubscribe$.next();
  }


  onTabChange(event: any) {
    this.tabs.forEach((tab) => tab.active = false);

    let activeTab =  this.tabs.find(tab => tab.id === event.detail);
    activeTab.active = true;
    this.activeTabName = activeTab.label;

    this.requisitionsFacade.setActiveTabId(event.detail);
    this.clearProductImageLoadStateMap();

    this.loadRequisitionsHandler(event.detail);
  }

  loadRequisitionsHandler(index: number) {
    const selectedTab = this.tabs.find((tab) => tab.id === index);

    if (selectedTab) {
      this.activeTabName = selectedTab.label;
    }

    //we don't have All status in the backend, so when the user is on the All tab, we need to load all the statuses
    if(this.activeTabName === RequisitionStatuses.All) {

      const loadAllTabs$ = this.tabs
        .filter((tab) => tab.label !== RequisitionStatuses.All)
        .map((tab) => this.loadAllPagesForRequisitions(tab.label.toLowerCase()));

        Promise.all(loadAllTabs$).then(() => {
          this.showSpinner = false;
        })
      
    } else {

      this.loadAllPagesForRequisitions(this.activeTabName.toLowerCase()).then(() => {
        this.showSpinner = false;
      });

    }
  }

  loadAllPagesForRequisitions(tabName: string): Promise<void>{
    // const response = await this.getRequisitions(1, 100, tabName);

    // //Load additional pages if there are 
    // for (let pageIndex = 2; pageIndex <= response.totalPages; pageIndex++) {
    //   await this.getRequisitions(pageIndex, 100, tabName);
    // }

    return new Promise((resolve) => {
      this.getRequisitions(1, 100, tabName).then((response) => {
        const pageRequests = [];
  
        for (let pageIndex = 2; pageIndex <= response.totalPages; pageIndex++) {
          pageRequests.push(this.getRequisitions(pageIndex, 100, tabName));
        }
  
        Promise.all(pageRequests).then(() => resolve());
      });
    });
  }


  getRequisitions(pageNumber: number, pageSize: number, requisitionStatus: string): Promise<{ totalPages: number }>{
    // return new Promise((resolve) => {
    //   this.requisitionsFacade.loadRequisitions(requisitionStatus as RequisitionStatuses, pageSize, pageNumber)
    //   this.requisitionsFacade.getRequisitionItems$.subscribe((response) => {
    //     if(response?.totalPages) {
    //       resolve({ totalPages: response.totalPages });
    //     }
    //   })
    // })

    return new Promise((resolve) => {
      this.requisitionsFacade.loadRequisitions(
        requisitionStatus as RequisitionStatuses,
        pageSize,
        pageNumber
      );
  
      this.requisitionsFacade.getRequisitionItems$
        .pipe(take(1)) // Automatically unsubscribe after the first emission
        .subscribe((response) => {
          resolve({ totalPages: response?.totalPages || 0 });
        });
    });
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
