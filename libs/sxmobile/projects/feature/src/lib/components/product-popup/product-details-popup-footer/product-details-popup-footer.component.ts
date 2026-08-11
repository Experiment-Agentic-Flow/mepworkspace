import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { CustomToastTypesEnum, ProcurementProject, ProductItem, QuantityUom } from '@hcworkspace/sxmobile/shared/model';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { combineLatest, map, Subject, takeUntil } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { CustomToastControlService, PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { Router } from '@angular/router';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';

@Component({
  selector: 'mep-product-details-popup-footer',
  templateUrl: './product-details-popup-footer.component.html',
  styleUrl: './product-details-popup-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProductDetailsPopupFooterComponent implements OnInit, OnDestroy {
  @Input() product: ProductItem;
  @Output() extendFooterEvent = new EventEmitter<boolean>();
  selectedProject: ProcurementProject;
  unsubscribe$ = new Subject<void>();
  addedToQuickList = false;
  quickList = [];
  isTablet: boolean = false;

  constructor(
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly quickListFacade: SxmobileQuickListFacade,
    private readonly customToastControlService: CustomToastControlService,
    private readonly popupControlService: PopupControlService,
    private readonly router: Router,
    private readonly breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit() {
    this.breakpointObserver.observe(['(min-width: 768px)']).subscribe((result: BreakpointState) => {
      this.isTablet = result.matches;
    });

    this.handleProductsAddedToQuickList();
    this.subscribeToProject();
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
        this.addedToQuickList = !!this.findProductInQuickList(this.product);
        this.extendFooterEvent.emit(this.addedToQuickList);
      });
  }

  subscribeToProject(): void {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = project;
    });
  }

  getCounterConfig(product: ProductItem) {
    const quickListProduct = this.findProductInQuickList(product);
    if (!quickListProduct) {
      return {
        counter: this.product?.quantity || 1,
        uom: this.product?.quantityUom || QuantityUom.EA,
        step: 1,
      };
    }
    const { quantity, quantityUom } = quickListProduct;
    return { counter: quantity, uom: quantityUom, step: 1 };
  }

  addToQuickList() {
    this.addedToQuickList = true;
    this.extendFooterEvent.emit(this.addedToQuickList);
    this.quickListFacade.addToQuickList(this.selectedProject?.id, this.product);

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
      position: this.createToastPositionConfig(),
    });
  }

  removeFromQuickList() {
    this.addedToQuickList = false;
    this.extendFooterEvent.emit(this.addedToQuickList);
    this.quickListFacade.removeFromQuickList(this.selectedProject?.id, this.product.id);

    this.customToastControlService.showToast({
      message: 'Item was removed from Quick List.',
      duration: 7000,
      width: 261,
      height: 42,
      customType: CustomToastTypesEnum.CustomSuccess,
      showCloseButton: true,
      position: this.createToastPositionConfig(),
    });
  }

  findProductInQuickList(product: ProductItem) {
    return this.quickList.find((item) => product.id === item.id);
  }

  handleCounterChange(quantity: number, product: ProductItem) {
    this.quickListFacade.changeProductQuantity(this.selectedProject?.id, product.id, quantity);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  redirectToQuickList(): void {
    this.router.navigate([`quick-list/${this.selectedProject.id}`]);
    this.popupControlService.switchPopup(false, PopupTypes.Product);
    this.popupControlService.switchPopup(false, PopupTypes.QuickSearch);
  }

  createToastPositionConfig() {
    const tabletOffset = -120;
    const mobileOffset = this.addedToQuickList ? -176 : -126;
    const offset = this.isTablet ? tabletOffset : mobileOffset;

    return { my: 'bottom center', at: 'bottom center', of: window, offset: `0 ${offset}` } as any;
  }
}
