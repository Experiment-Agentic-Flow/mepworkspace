import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
  PresetList,
  ProcurementProject,
  ProductItem,
  ProductTileType,
  PurchaseList,
  VirtualProduct,
} from '@hcworkspace/sxmobile/projects/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Router } from '@angular/router';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { combineLatest, map, Subject, takeUntil } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/quick-list/data-access';

// TODO Create hierarchy store in future and use only shared or project store

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
})
export class ProductTileComponent implements OnInit, OnDestroy {
  @Input() item: VirtualProduct;
  @Input() type: string;
  @Input() itemHeight: number;
  @Input() position: string;
  @Input() margin: number;
  @Input() cardView: boolean;
  @Input() mobileView: boolean;
  @Input() cardImageWrapperHeight: number;
  private readonly unsubscribe$ = new Subject<void>();
  protected readonly ProductTileType = ProductTileType;
  selectedProject: ProcurementProject;
  selectedList: PurchaseList | PresetList;
  quickList = [];

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    // TODO Create hierarchy store in future and get rid of this declaration
    private quickListFacade: SxmobileQuickListFacade,
    private router: Router,
    private toastService: MepToastService
  ) {}

  ngOnInit() {
    this.projectsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = project;
    });
    this.handleProductsAddedToQuickList();
  }

  navigateToDetails(item: ProductItem): void {
    this.projectsFacade.setSelectedProduct(item);
    this.router.navigate([`projects/${this.selectedProject.id}/purchaselist/${this.selectedList.id}/${item.id}`]);
  }

  isInQuickList(product) {
    return !!this.quickList.find((item) => product.id === item.id);
  }

  handleProductsAddedToQuickList() {
    // TODO Create hierarchy store in future and use only shared or project store
    combineLatest([this.quickListFacade.getQuickLists$, this.projectsFacade.selectedProject$])
      .pipe(
        filter(([quickLists, selectedProject]) => {
          return quickLists !== undefined && selectedProject !== undefined;
        }),
        map(([quickLists, selectedProject]) => {
          return quickLists[selectedProject.id]?.items || [];
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((entries) => {
        this.quickList = entries;
      });
  }

  addToQuickList(productItem) {
    // TODO Create hierarchy store in future and use only shared or project store
    this.quickListFacade.addToQuickList(this.selectedProject?.id, productItem);
    this.toastService.success('Product was added to the Quick List successfully', null, 750);
  }

  removeFromQuickList(productItem) {
    // TODO Create hierarchy store in future and use only shared or project store
    this.quickListFacade.removeFromQuickList(this.selectedProject?.id, productItem.id);
    this.toastService.success('Product was removed from Quick List successfully', null, 750);
  }

  findProductInQuickList(product: ProductItem) {
    return this.quickList.find((item) => product.id === item.id);
  }

  getCounterConfig(product: ProductItem) {
    const quickListProduct = this.findProductInQuickList(product);
    if (!quickListProduct) {
      return undefined;
    }
    const { quantity, quantityUom } = quickListProduct;
    return { counter: quantity, uom: quantityUom, step: 1 };
  }

  handleCounterChange(quantity: number, product: ProductItem) {
    // TODO Create hierarchy store in future and use only shared or project store
    this.quickListFacade.changeProductQuantity(this.selectedProject?.id, product.id, quantity);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
