import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PresetList, ProductTileType, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, ProductItem, CustomToastTypesEnum } from '@hcworkspace/sxmobile/shared/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { combineLatest, map, Subject, takeUntil } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { CustomToastControlService, PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  isProductImageLoaded = false;

  constructor(
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly quickListFacade: SxmobileQuickListFacade,
    private readonly popupControlService: PopupControlService,
    private readonly customToastControlService: CustomToastControlService,
    private readonly router: Router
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

    /* istanbul ignore next */
    this.customToastControlService.showToast({
      message: 'Item was added to Quick List.',
      duration: 7000,
      width: 295,
      height: 42,
      customType: CustomToastTypesEnum.CustomSuccess,
      showCloseButton: true,
      actionButton: {
        text: 'Review',
        callback: () => this.redirectToQuickList(),
      },
    });
  }

  removeFromQuickList(productItem) {
    this.quickListFacade.removeFromQuickList(this.selectedProject?.id, productItem.id);

    this.customToastControlService.showToast({
      message: 'Item was removed from Quick List.',
      duration: 7000,
      width: 261,
      height: 42,
      customType: CustomToastTypesEnum.CustomSuccess,
      showCloseButton: true,
    });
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

  redirectToQuickList(): void {
    this.router.navigate([`quick-list/${this.selectedProject.id}`]);
    this.popupControlService.switchPopup(false, PopupTypes.QuickSearch);
  }
}
