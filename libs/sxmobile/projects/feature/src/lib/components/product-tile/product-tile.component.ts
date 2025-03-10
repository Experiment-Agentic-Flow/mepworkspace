import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { PresetList, ProductTileType, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { combineLatest, map, Subject, takeUntil } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
  standalone: false,
})
export class ProductTileComponent implements OnInit, OnDestroy {
  @Input() item: ProductItem;
  @Input() isCompactView: boolean = false;
  private readonly unsubscribe$ = new Subject<void>();
  protected readonly ProductTileType = ProductTileType;
  selectedProject: ProcurementProject;
  selectedList: PurchaseList | PresetList;
  quickList = [];

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    private quickListFacade: SxmobileQuickListFacade,
    private toastService: MepToastService,
    private popupControlService: PopupControlService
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

  openProductPopup(item: ProductItem): void {
    this.projectsFacade.setSelectedProduct(item);
    this.popupControlService.switchPopup(true, PopupTypes.Product);
  }

  isInQuickList(product) {
    return !!this.quickList.find((item) => product.id === item.id);
  }

  handleProductsAddedToQuickList() {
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
    this.quickListFacade.addToQuickList(this.selectedProject?.id, productItem);
    this.toastService.success('Product was added to the Quick List successfully', null, 750);
  }

  removeFromQuickList(productItem) {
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
    this.quickListFacade.changeProductQuantity(this.selectedProject?.id, product.id, quantity);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
