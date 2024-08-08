import { Component, HostListener, OnDestroy, OnInit } from "@angular/core";
import { Urls } from "@hcworkspace/sxmobile/projects/feature";
import { Observable, Subject } from "rxjs";
import { Breadcrumb } from "@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { Router } from "@angular/router";
import { PurchaseList } from "../../../../../model/src/lib/models/purchase-list";
import { ToggleConfigItem } from "../toggle-button/toggle-config-item";

@Component({
  selector: 'mep-purchase-list-details',
  templateUrl: './purchase-list-details.component.html',
  styleUrl: './purchase-list-details.component.scss',
})
export class PurchaseListDetailsComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  mockPurchaseList: PurchaseList = {
    id: '1',
    name: 'Office Supplies',
    updatedAt: '2024-07-25T10:00:00Z',
    ownerName: 'Alice Johnson',
    itemCount: 15,
    description: 'A collection of office supplies including pens, notepads, and staplers.',
  };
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

  constructor(private projectsFacade: SxmobileProjectsFacade,
              private router: Router) {}

  ngOnInit() {
    //TODO: replace projectName and id from the selected project in the store
    this.projectsFacade.setProjectBreadcrumbs([
      {
        id: 'projects',
        name: 'Projects',
        path: Urls.projects,
      },
      {
        id: 'projectName',
        name: 'Westminster Building',
        path: `${Urls.projects}/1`,
      },
      {
        id: 'purchaseList',
        name: this.mockPurchaseList.name,
        path: `${Urls.purchaseList}/1`,
      },
    ]);

    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.toggleVisible = this.isToggleVisible();
  }

  onItemSelected($event: any) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  sortDirectionChanged($event: boolean) {
    console.log($event);
  }

  handleToggleChange($event: boolean) {
    this.cardView = $event;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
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
