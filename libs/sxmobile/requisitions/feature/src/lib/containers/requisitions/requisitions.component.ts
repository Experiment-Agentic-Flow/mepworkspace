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
  paginationDetails: { pageNumber: number; pageSize: number } = { pageNumber: 1, pageSize: 15 };
  mockAllProject: ProcurementProject = { //this is needed for the first element in the dropdown
    id: 'all-project-id',
    projectName: 'All',
    formattedAddress: 'mock address',
    createdAt: '2023-01-01T00:00:00Z',
    startDate: '2023-01-01T00:00:00Z',

  }
  activeTabId: number;
  activeTabName: string = this.tabs.find((tab) => tab.id === this.activeTabId)?.label;
  requisitionItems: Paginated<RequisitionDetails>;
  productImageLoadStateMap = {};
  projects: ProcurementProject[];
  selectedProject: ProcurementProject = null;
  totalItems: number = 0;
  currentTab: string = RequisitionStatuses.All;
  displayHeaderContent = true;
  isDropDownOpen = false;
  hasFailed = false;

  constructor(
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private projectFacade: SxmobileProjectsFacade,
    private router: Router
  ) {
  }

  ngOnInit() {

    this.requisitionsFacade.resetRequisitionSummary();

    this.projectFacade.allUserProjectsItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((projects) => {
      this.projects = [this.mockAllProject, ...projects];
      this.selectedProject = this.projects[0]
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
          this.hasFailed = true;
        })
      )
      .subscribe();

    this.requisitionsFacade.getActiveTabId$.pipe(takeUntil(this.unsubscribe$)).subscribe((tabId: number) => {
      this.activeTabId = tabId ?? requisitionTabsConst.All.id;
      this.setActiveTab(this.activeTabId);
      this.loadRequisitionsHandler();
    });
  }

  onScroll(event: Event) {
    const target = event.target as HTMLElement;

    this.displayHeaderContent = target.scrollTop === 0;

    if (this.isUserNearBottom(target) && !this.areSpinnersVisible() && !this.isLastPage()) {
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
    const position = target.scrollTop + target.clientHeight;
    const height = target.scrollHeight;
    return position > height - threshold;
  }

  onTabChange(event: any) {

    if (this.activeTabId !== event.detail && !this.areSpinnersVisible()) {
      this.resetPage();
      this.setActiveTab(event.detail);
      this.requisitionsFacade.setActiveTabId(event.detail);
    }
  }

  private resetPage(){
    this.pageToLoad = 1;
    this.totalItems = 0;
    this.requisitionItems = null;
    this.requisitionsFacade.resetRequisitionSummary();
    this.clearProductImageLoadStateMap();
  }


  setActiveTab(index: number){
    this.tabs.forEach((tab) => tab.active = false);
    let activeTab =  this.tabs.find(tab => tab.id === index);
    activeTab.active = true;
    this.activeTabName = activeTab.label;
  }


  loadRequisitionsHandler() {

    this.setSpinner();

    const projectId = this.selectedProject?.id !== this.mockAllProject.id ? this.selectedProject.id : undefined;
    this.requisitionsFacade.loadRequisitions(
      this.activeTabName as RequisitionStatuses,
      this.paginationDetails.pageSize,
      this.pageToLoad,
      projectId
    );

    this.requisitionsFacade.isRequisitionsLoadSuccess$.pipe(take(1), withLatestFrom(this.requisitionsFacade.getRequisitionItems$)).subscribe(([response, requisitionItems]) => {
      this.pageToLoad++;
      this.requisitionItems = this.requisitionItems ? {
        ...this.requisitionItems,
        items: [...this.requisitionItems.items, ...requisitionItems.items],
      } : requisitionItems;

    })
  }

  private setSpinner(){
    if(this.pageToLoad === 1) {
      this.showSpinner = true;
    } else{
      this.showSmallSpinner = true;
    }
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

  toggleDropdown(event: Event) {
    //mep-button component emits twice the click event, so we need to check if the event is a boolean
    if(typeof event == "boolean"){
      this.isDropDownOpen = !this.isDropDownOpen;
    } 
  }

  selectItem(item: ProcurementProject){
    this.isDropDownOpen = false;
    this.selectedProject = item;
    this.resetPage();
    this.loadRequisitionsHandler();
  }


  ngOnDestroy() {
    this.projectFacade.setActiveMainRoute('projects');
    //we need to reset the summary, so next time when we enter, to not have dublicates. Maybe we can improve in the future?????
    this.requisitionsFacade.resetRequisitionSummary();
    this.unsubscribe$.next();
  }
}
