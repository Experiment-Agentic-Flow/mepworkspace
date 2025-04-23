import { Component, OnDestroy, OnInit } from '@angular/core';
import {  map, Observable, Subject, take, takeUntil, tap } from 'rxjs';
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
  totalItems: number = 0;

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
      this.setActiveTab(this.activeTabId);
      this.showSpinner = true;
      this.loadRequisitionsHandler(this.activeTabId);
    });
  }

  ngOnDestroy() {
    this.projectFacade.setActiveMainRoute('projects');
    this.unsubscribe$.next();
  }


  onTabChange(event: any) {

    if(this.activeTabId !== event.detail) {
      this.totalItems = 0;

      this.setActiveTab(event.detail);
  
      this.requisitionsFacade.setActiveTabId(event.detail);
      this.clearProductImageLoadStateMap();
  
    }
  }

  setActiveTab(index: number){
    this.tabs.forEach((tab) => tab.active = false);
    let activeTab =  this.tabs.find(tab => tab.id === index);
    activeTab.active = true;
    this.activeTabName = activeTab.label;
  }


  loadRequisitionsHandler(index: number) {
    const selectedTab = this.tabs.find((tab) => tab.id === index);

    console.log('selectedTab', selectedTab.label);

    if (selectedTab) {
      this.activeTabName = selectedTab.label;
    }
  
    this.showSpinner = true;
  
    if (this.activeTabName === RequisitionStatuses.All) {

        this.tabs.forEach((tab) => {
          if (tab.label !== RequisitionStatuses.All) {
            this.loadAllPagesForRequisitions(tab.label.toLowerCase())
          }
        })
  
    } else {
      // Load a single status
      this.loadAllPagesForRequisitions(this.activeTabName.toLowerCase())
      
    }
  }

  loadAllPagesForRequisitions(tabName: string){

    this.getRequisitions(1, this.paginationDetails.pageSize, tabName).subscribe((response) => {

      console.log('first page loaded for ', tabName)
      console.log('total pages', response.totalPages)
    
      // Prepare requests for subsequent pages
      for (let pageIndex = 2; pageIndex <= response.totalPages; pageIndex++) {
      this.getRequisitions(pageIndex, this.paginationDetails.pageSize, tabName).pipe().subscribe(() =>{
        console.log('page number', pageIndex, 'loaded for ', tabName)
      });
      
      }
  
    })
    
  }


  getRequisitions(pageNumber: number, pageSize: number, requisitionStatus: string): Observable<{ totalPages: number }>{
    this.requisitionsFacade.loadRequisitions(requisitionStatus as RequisitionStatuses, pageSize, pageNumber);

    return this.requisitionsFacade.getRequisitionItems$.pipe(
         take(1), // Automatically unsubscribe after the first emission
         map((response) => ({ totalPages: response?.totalPages || 0 }))
       );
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
