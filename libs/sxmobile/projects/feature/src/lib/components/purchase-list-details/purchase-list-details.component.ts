import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { combineLatest, map, Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProcurementProject, ProductItem, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { ToggleConfigItem } from '../toggle-button/toggle-config-item';
import { DeviceWidth } from '../../assets/constants/device-width.constants';
import { DistributorIndustry } from '@hcworkspace/shared/content/distributor/management/model';
import { Router } from '@angular/router';
import { FILTER_BUTTONS } from '../../assets/constants/filter-buttons.constants';
import { PURCHASE_LIST_DROPDOWN_BUTTONS } from '../../assets/constants/purchase-list-dropdown-buttons.contants';
import { MOCK_PURCHASE_LIST_ITEMS } from '../../assets/constants/purchase-list-items.constants';
import { filter } from "rxjs/operators";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";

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
  purchaseListItems: ProductItem[] = MOCK_PURCHASE_LIST_ITEMS;
  cardView = true;
  selectedProject: ProcurementProject;
  showSpinner: boolean = true;
  selectedPurchaseList: PurchaseList;
  industrySwitcherVisible = false;
  selectedIndustry: string;
  productsVisible = true;
  filterButtons = FILTER_BUTTONS;
  dropdownButtons = PURCHASE_LIST_DROPDOWN_BUTTONS;
  quickList = [];

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    private router: Router,
    private toastService: MepToastService,
  ) {}

  ngOnInit() {
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.toggleVisible = this.isToggleVisible();
    this.projectsFacade.selectedPurchaseList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedPurchaseList) => {
      this.selectedPurchaseList = selectedPurchaseList;
    });
    this.setBreadcrumbs();
    this.setIndustry();
    this.handleProductsAddedToQuickList();
  }

  handleProductsAddedToQuickList() {
    this.showSpinner = true;
    combineLatest([this.projectsFacade.getQuickLists$, this.projectsFacade.selectedProject$])
      .pipe(
        filter(([quickLists, selectedProject]) => {
          return quickLists !== undefined && selectedProject !== undefined && typeof quickLists.get === 'function'
        }),
        map(([quickLists, selectedProject]) => {
          return quickLists.get(this.selectedProject?.id) || [];
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(entries => {
        this.quickList = entries;
        this.showSpinner = false;
      });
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
    this.projectsFacade.selectedPresetListsIndustry$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((industry: string) => {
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

  sortDirectionChanged($event: string) {}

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

  addToQuickList(productItem, i) {
    this.purchaseListItems = this.purchaseListItems.map((item, index) => {
      if (productItem.id === item.id) {
        return {
          ...item,
          addedToQuickList: true,
          amount: 1
        };
      }
      return item;
    });
    this.projectsFacade.addToQuickList(this.selectedProject?.id, this.purchaseListItems[i]);
    this.toastService.success(
      'Product was added to the Quick List successfully',
      null,
      750
    );
  }

  removeFromQuickList(productItem, i) {
    this.purchaseListItems = this.purchaseListItems.map((item, index) => {
      if (productItem.id === item.id) {
        return {
          ...item,
          addedToQuickList: false,
          amount: 0
        };
      }
      return item;
    });
    this.projectsFacade.removeFromQuickList(this.selectedProject?.id, this.purchaseListItems[i]);
    this.toastService.success(
      'Product was removed from Quick List successfully',
      null,
      750
    );
  }

  getAmount(product) {
    return this.quickList.find(item => product.id === item.id)?.amount;
  }

  handleCounterChange(amount, product) {
    this.projectsFacade.changeProductAmount(this.selectedProject?.id, product, amount);
  }


  isInQuickList(product) {
    return !!this.quickList.find(item => product.id === item.id);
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

  navigateToDetails(item: ProductItem): void {
    this.projectsFacade.setSelectedProduct(item);
    this.router.navigate([
      `projects/${this.selectedProject.id}/purchaselist/${this.selectedPurchaseList.id}/${item.id}`,
    ]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
