import { Component, forwardRef, OnDestroy, OnInit } from '@angular/core';
import { combineLatest, map, Observable, skip, Subject, takeUntil } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ProcurementProject, ProductItem, PurchaseList, QuantityUom } from '@hcworkspace/sxmobile/projects/model';
import { MOCK_PRODUCT_MATERIALS, MOCK_PRODUCT_SIZES } from '../../assets/constants/product-info.contstans';
import { FormBuilder, FormControl, FormGroup, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { filter } from "rxjs/operators";

@Component({
  selector: 'mep-product-details',
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss',
})
export class ProductDetailsComponent implements OnInit, OnDestroy {
  showSpinner = true;
  breadCrumbs$: Observable<Breadcrumb[]>;
  unsubscribe$ = new Subject<void>();
  selectedPurchaseList: PurchaseList;
  selectedProject: ProcurementProject;
  selectedProduct: ProductItem;
  addedToQuickList = false;
  form: FormGroup;
  quickList = [];

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    private fb: FormBuilder,
    private toastService: MepToastService,
  ) {}

  ngOnInit() {
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;

    this.projectsFacade.allUserProjectsItems$.pipe(takeUntil(this.unsubscribe$), skip(1)).subscribe(() => {
      this.showSpinner = false;
    });

    this.projectsFacade.selectedPurchaseList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedPurchaseList) => {
      this.selectedPurchaseList = selectedPurchaseList;
    });

    this.projectsFacade.selectedProduct$.pipe(takeUntil(this.unsubscribe$)).subscribe((product) => {
      this.selectedProduct = product;
    });

    this.setBreadcrumbs();

    this.initForm();
    this.handleProductsAddedToQuickList();
  }

  handleProductsAddedToQuickList() {
    this.showSpinner = true;
    combineLatest([this.projectsFacade.getQuickLists$, this.projectsFacade.selectedProject$])
      .pipe(
        filter(([quickLists, selectedProject]) => {
          return quickLists !== undefined && selectedProject !== undefined
        }),
        map(([quickLists, selectedProject]) => {
          return quickLists[selectedProject.id] || [];
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(entries => {
        this.quickList = entries;
        this.showSpinner = false;
        this.addedToQuickList = !!this.findProductInQuickList(this.selectedProduct);
      });
  }

  setBreadcrumbs() {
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
        {
          id: 'productDetails',
          name: this.selectedProduct?.productName,
          path: `${this.selectedProject?.id}/${Urls.purchaseList}/${this.selectedPurchaseList?.id}/${this.selectedProduct?.id}`,
        },
      ]);
    });
  }

  onBreadcrumbChange($event: number) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.projectsFacade.setSelectedProduct(null);
  }

  addToQuickList() {
    this.addedToQuickList = true;
    this.projectsFacade.addToQuickList(this.selectedProject?.id, this.selectedProduct);
    this.toastService.success(
      'Product was added to the Quick List successfully',
      null,
      750
    );
  }

  removeFromQuickList() {
    this.addedToQuickList = false;
    this.projectsFacade.removeFromQuickList(this.selectedProject?.id, this.selectedProduct.id);
    this.toastService.success(
      'Product was removed from Quick List successfully',
      null,
      750
    );
  }

  findProductInQuickList(product: ProductItem) {
    return this.quickList.find(item => product.id === item.id);
  }

  getCounterConfig(product: ProductItem) {
    const quickListProduct = this.findProductInQuickList(product);
    if (!quickListProduct) {
      return {
        counter: this.selectedProduct?.quantity || 100,
        uom: this.selectedProduct?.quantityUom || QuantityUom.EA,
        step: 100
      };
    }
    const { quantity, quantityUom } = quickListProduct;
    return { counter: quantity, uom: quantityUom, step: 100 };
  }

  handleCounterChange(quantity: number, product: ProductItem) {
    this.projectsFacade.changeProductQuantity(this.selectedProject?.id, product.id, quantity);
  }

  initForm(): void {
    this.form = this.fb.group({
      size: new FormControl(MOCK_PRODUCT_SIZES[0].id),
      material: new FormControl(MOCK_PRODUCT_MATERIALS[0].id),
    });
  }

  protected readonly MOCK_PRODUCT_SIZES = MOCK_PRODUCT_SIZES;
  protected readonly MOCK_PRODUCT_MATERIALS = MOCK_PRODUCT_MATERIALS;
}
