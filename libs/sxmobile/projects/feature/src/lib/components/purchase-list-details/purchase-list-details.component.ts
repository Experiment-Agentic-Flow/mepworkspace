import { Component, HostListener, OnDestroy, OnInit } from "@angular/core";
import { Urls } from "@hcworkspace/sxmobile/projects/feature";
import { Observable, Subject, takeUntil } from "rxjs";
import { Breadcrumb } from "@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { PurchaseList } from "@hcworkspace/sxmobile/projects/model";
import { ToggleConfigItem } from "../toggle-button/toggle-config-item";
import { ProcurementProject } from "@hcworkspace/sxmobile/projects/model";
import { DeviceWidth } from "../../assets/constants/device-width.constants";
import { DistributorIndustry } from "@hcworkspace/shared/content/distributor/management/model";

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
      active: true,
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
      active: false,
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
  innerWidth: number;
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
  industrySwitcherVisible = false;
  selectedIndustry: string;
  productsVisible = true;
  filterButtons = [
    {
      text: 'Wire, Cord & Cable',
      id: '0',
      active: false
    },
    {
      text: 'Conduit & Raceways',
      id: '1',
      active: false
    },
    {
      text: 'Conduit Accessories',
      id: '2',
      active: false
    },
    {
      text: 'Distribution Equipment',
      id: '3',
      active: false
    },
    {
      text: 'Plumbing',
      id: '4',
      active: false
    },
    {
      text: 'HVACR',
      id: '5',
      active: false
    },
    {
      text: 'Pipe, Tubing & Fittings',
      id: '6',
      active: false
    },
    {
      text: 'Motors & Controls',
      id: '7',
      active: false
    },
    {
      text: 'Pipe hangers & Strut/Channel',
      id: '8',
      active: false
    },
  ];

  dropdownButtons = [
    {
      text: 'Material',
      id: '0',
      items: [
        {
          text: 'Aluminium',
          active: true
        },
        {
          text: 'Copper',
          active: true
        },
        {
          text: 'Steel',
          active: true
        }
      ]
    },
    {
      text: 'Size',
      id: '0',
      items: [
        {
          text: 100,
          active: true
        },
        {
          text: 500,
          active: true
        },
        {
          text: 1000,
          active: true
        }
      ]
    },
  ];

  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.toggleVisible = this.isToggleVisible();
    this.projectsFacade.selectedPurchaseList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedPurchaseList) => {
      this.selectedPurchaseList = selectedPurchaseList;
    });
    this.setBreadcrumbs();
    this.setIndustry();
  }

  setBreadcrumbs() {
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
          path: `${this.selectedProject?.id}/${Urls.purchaseList}/${this.selectedPurchaseList?.id}`,
        },
      ]);
      this.showSpinner = false;

    });
  }

  setIndustry() {
    this.projectsFacade.selectedPresetListsIndustry$.pipe(takeUntil(this.unsubscribe$)).subscribe((industry: string) => {
      this.selectedIndustry = industry;
    });
    this.projectsFacade.presetListsIndustries$.pipe(takeUntil(this.unsubscribe$)).subscribe((industries: string[]) => {
      if (industries?.length > 1) {
        this.industrySwitcherVisible = true;
      }
    });
  }

  onItemSelected($event: number) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  sortDirectionChanged($event: string) {
  }

  handleToggleChange($event: string) {
    this.cardView = $event === this.toggleConfigs[0].btnId;
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.toggleVisible = this.isToggleVisible();
  }

  isToggleVisible() {
    this.innerWidth = window.innerWidth;
    return this.innerWidth > DeviceWidth.mobileMaxWidth;
  }

  addToQuickList(item, i) {
    this.purchaseListItems[i].addedToQuickList = true;
    this.purchaseListItems[i].amount = 1;
  }

  removeFromQuickList(item, i) {
    this.purchaseListItems[i].addedToQuickList = false;
    this.purchaseListItems[i].amount = 0;
  }

  handleIndustryChange($event: string) {
    this.projectsFacade.changeSelectedIndustry($event);
  }

  industryFirstBtn() {
    return this.selectedIndustry === DistributorIndustry.E ? DistributorIndustry.E : DistributorIndustry.P;
  }

  industrySecondBtn() {
    return this.selectedIndustry === DistributorIndustry.P ? DistributorIndustry.E : DistributorIndustry.P;
  }

  handleFilterButtonClick(button) {
    button.active = !button.active;
    // todo: temp functionality, will be replaced once api ready for products filtering
    // In case there are no matched products for users selected criteria, user should see empty screen
    const someItemsActive = this.filterButtons?.some((item) => item.active);
    this.productsVisible = !someItemsActive;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
