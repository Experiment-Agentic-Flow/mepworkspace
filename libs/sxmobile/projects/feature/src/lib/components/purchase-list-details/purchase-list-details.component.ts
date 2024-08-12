import { Component, HostListener, OnDestroy, OnInit } from "@angular/core";
import { Urls } from "@hcworkspace/sxmobile/projects/feature";
import { Observable, Subject, takeUntil } from "rxjs";
import { Breadcrumb } from "@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { Router } from "@angular/router";
import { PurchaseList } from "@hcworkspace/sxmobile/projects/model";
import { ToggleConfigItem } from "../toggle-button/toggle-config-item";
import { ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

@Component({
  selector: 'mep-purchase-list-details',
  templateUrl: './purchase-list-details.component.html',
  styleUrl: './purchase-list-details.component.scss',
})
export class PurchaseListDetailsComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  toggleConfigs: ToggleConfigItem[] = [
    {
      btnId: 'cardViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/images/card-view-white.svg',
      imgBlack: '/assets/images/card-view-black.svg',
    },
    {
      btnId: 'listViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/images/list-view-white.svg',
      imgBlack: '/assets/images/list-view-black.svg',
    },
  ];
  innerWidth: any;
  toggleVisible = false;
  purchaseListItems = [
    {
      img: 'yellow',
      title: 'Copper Building Wire Thw -300-yel-37str cu-500r',
      manufacturer: 'Manufacturer: Cooper Building...',
      catalogCode: 'Catalog Code: THW-300-YEL-37S...',
      addedToQuickList: false,
      amount: 0
    },
    {
      img: 'brown',
      title: 'Copper Building Wire Thw -300-yel-37str cu-500r',
      manufacturer: 'Manufacturer: Cooper Building...',
      catalogCode: 'Catalog Code: THW-300-BRN-37S...',
      addedToQuickList: false,
      amount: 0
    },
    {
      img: 'silver',
      title: 'Copper Building Wire Thw -300-yel-37str cu-500r',
      manufacturer: 'Manufacturer: Cooper Building...',
      catalogCode: 'Catalog Code: THW-300-GRY-37S...',
      addedToQuickList: false,
      amount: 0
    },
    {
      img: 'red',
      title: 'Copper Building Wire Thw -300-yel-37str cu-500r',
      manufacturer: 'Manufacturer: Cooper Building...',
      catalogCode: 'Catalog Code: THW-300-RED-37S...',
      addedToQuickList: false,
      amount: 0
    },
    {
      img: 'green',
      title: 'Copper Building Wire Thw -300-yel-37str cu-500r',
      manufacturer: 'Manufacturer: Cooper Building...',
      catalogCode: 'Catalog Code: THW-300-GRN-37S...',
      addedToQuickList: false,
      amount: 0
    },
  ];
  cardView = true;
  selectedProject: ProcurementProject;
  showSpinner: boolean;
  selectedPurchaseList: PurchaseList;

  constructor(private projectsFacade: SxmobileProjectsFacade,
              private router: Router) {}

  ngOnInit() {
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.projectsFacade.setProjectBreadcrumbs([
      {
        id: 'projects',
        name: 'Projects',
        path: Urls.projects,
      },
      {
        id: 'projectName',
        name: this.selectedProject?.projectName,
        path: `${Urls.projects}/${this.selectedProject?.id}`,
      },
      {
        id: 'purchaseList',
        name: this.selectedPurchaseList?.name,
        path: `${Urls.purchaseList}/1`,
      },
    ]);

    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.toggleVisible = this.isToggleVisible();
    this.projectsFacade.selectedPurchaseList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedPurchaseList) => {
      this.selectedPurchaseList = selectedPurchaseList;
    });
    this.handleProjectChange();
  }

  handleProjectChange() {
    this.showSpinner = true;
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {

      this.selectedProject = project;

      this.projectsFacade.setProjectBreadcrumbs([
        {
          id: 'projects',
          name: 'Projects',
          path: Urls.projects,
        },
        {
          id: 'projectName',
          name: this.selectedProject?.projectName,
          path: `${Urls.projects}/${this.selectedProject?.id}`,
        },
        {
          id: 'purchaseList',
          name: this.selectedPurchaseList?.name,
          path: `${Urls.purchaseList}/1`,
        },
      ]);
      this.showSpinner = false;

    });
  }

  onItemSelected($event: any) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  sortDirectionChanged($event: boolean) {
  }

  handleToggleChange($event: boolean) {
    this.cardView = $event;
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.toggleVisible = this.isToggleVisible();
  }

  isToggleVisible() {
    this.innerWidth = window.innerWidth;
    return this.innerWidth > 767;
  }

  addToQuickList(item, i) {
    this.purchaseListItems[i].addedToQuickList = true;
    this.purchaseListItems[i].amount = 1;
  }

  removeFromQuickList(item, i) {
    this.purchaseListItems[i].addedToQuickList = false;
    this.purchaseListItems[i].amount = 0;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
