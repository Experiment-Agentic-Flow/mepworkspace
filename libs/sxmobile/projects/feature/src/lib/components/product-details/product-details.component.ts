import { Component, OnDestroy, OnInit } from '@angular/core';
import { combineLatest, map, Observable, skip, Subject, takeUntil } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { MOCK_PRODUCT_MATERIALS, MOCK_PRODUCT_SIZES } from '../../assets/constants/product-info.contstans';
import { Urls } from '../../assets/constants/project.constants';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  PresetList,
  ProcurementProject,
  ProductItem,
  PurchaseList,
  QuantityUom,
} from '@hcworkspace/sxmobile/projects/model';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { filter } from 'rxjs/operators';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/quick-list/data-access';

@Component({
  selector: 'mep-product-details',
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss',
})
export class ProductDetailsComponent implements OnInit, OnDestroy {
  showSpinner = true;
  breadCrumbs$: Observable<Breadcrumb[]>;
  unsubscribe$ = new Subject<void>();
  selectedList: PurchaseList | PresetList;
  selectedProject: ProcurementProject;
  selectedProduct: ProductItem;
  addedToQuickList = false;
  form: FormGroup;
  quickList = [];

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    // TODO Create hierarchy store in future and get rid of this declaration
    private quickListFacade: SxmobileQuickListFacade,
    private fb: FormBuilder,
    private toastService: MepToastService
  ) {}

  ngOnInit() {
    this.projectsFacade.navigateFromProductDetails$.next(true);
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;

    this.projectsFacade.allUserProjectsItems$.pipe(takeUntil(this.unsubscribe$), skip(1)).subscribe(() => {
      this.showSpinner = false;
    });

    this.projectsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });

    this.projectsFacade.selectedProduct$.pipe(takeUntil(this.unsubscribe$)).subscribe((product) => {
      this.selectedProduct = product;
      this.initForm();
      this.patchProductFacets();
    });

    this.setBreadcrumbs();

    this.handleProductsAddedToQuickList();
  }

  handleProductsAddedToQuickList() {
    this.showSpinner = true;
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
          name: this.selectedList?.name,
          path: `${this.selectedProject?.id}/${Urls.purchaseList}/${this.selectedList?.id}`,
        },
        {
          id: 'productDetails',
          name: this.selectedProduct?.productName,
          path: `${this.selectedProject?.id}/${Urls.purchaseList}/${this.selectedList?.id}/${this.selectedProduct?.id}`,
        },
      ]);
    });
  }

  onBreadcrumbChange($event: number) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  addToQuickList() {
    this.addedToQuickList = true;
    // TODO Create hierarchy store in future and use only shared or project store
    this.quickListFacade.addToQuickList(this.selectedProject?.id, this.selectedProduct);
    this.toastService.success('Product was added to the Quick List successfully', null, 750);
  }

  removeFromQuickList() {
    this.addedToQuickList = false;
    // TODO Create hierarchy store in future and use only shared or project store
    this.quickListFacade.removeFromQuickList(this.selectedProject?.id, this.selectedProduct.id);
    this.toastService.success('Product was removed from Quick List successfully', null, 750);
  }

  findProductInQuickList(product: ProductItem) {
    return this.quickList.find((item) => product.id === item.id);
  }

  getCounterConfig(product: ProductItem) {
    const quickListProduct = this.findProductInQuickList(product);
    if (!quickListProduct) {
      return {
        counter: this.selectedProduct?.quantity || 1,
        uom: this.selectedProduct?.quantityUom || QuantityUom.EA,
        step: 1,
      };
    }
    const { quantity, quantityUom } = quickListProduct;
    return { counter: quantity, uom: quantityUom, step: 1 };
  }

  handleCounterChange(quantity: number, product: ProductItem) {
    // TODO Create hierarchy store in future and use only shared or project store
    this.quickListFacade.changeProductQuantity(this.selectedProject?.id, product.id, quantity);
  }

  initForm(): void {
    this.form = this.fb.group({
      size: new FormControl(MOCK_PRODUCT_SIZES[0].id),
      material: new FormControl(MOCK_PRODUCT_MATERIALS[0].id),
    });
  }

  patchProductFacets() {
    if (this.selectedProduct?.material) {
      this.form.get('material')?.patchValue(this.selectedProduct.material);
    } else {
      this.form.get('material')?.patchValue('N/A');
    }
    if (this.selectedProduct?.size) {
      this.form.get('size')?.patchValue(this.selectedProduct.size);
    } else {
      this.form.get('size')?.patchValue('N/A');
    }
    this.form.get('size')?.disable();
    this.form.get('material')?.disable();
  }
}
