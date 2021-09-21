import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffItemBasicDetail } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Observable, of } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-duplicate-item',
  templateUrl: './takeoff-duplicate-item.component.html',
  styleUrls: ['./takeoff-duplicate-item.component.scss'],
})
export class TakeoffDuplicateItemComponent implements OnInit {
  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() duplicateItem: EstimateLineItem;
  @Input() topPosition: string;
  @Input() isDrawingSelectionEnabled = false;

  itemDetails: TakeoffItemBasicDetail;
  priceLabor: PriceLaborQuantity;
  currencySymbol$: Observable<string>;
  duplicateAuditTrailForm: FormGroup;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isSelectedWbsNodeSet = false;
  isAlive = true;
  isManageWbsSliderOpened$: Observable<boolean> = this.stateService.isManageWbsSliderOpened$;
  showBusy = false;

  get quantity() {
    return this.duplicateAuditTrailForm.get('quantity');
  }

  get duplicateDisabled() {
    return this.duplicateAuditTrailForm.invalid || this.quantity.value === null;
  }

  constructor(
    private stateService: StateService,
    private formBuilder: FormBuilder,
    private estimateLineItemService: EstimateLineItemService,
    private cd: ChangeDetectorRef,
    private translocoService: TranslocoService,
    private toastService: ToastService
  ) {
    this.duplicateAuditTrailForm = this.formBuilder.group({});
  }

  ngOnChanges(changes) {
    if (changes.duplicateItem && changes.duplicateItem.currentValue) {
      this.mapItemDetails(changes.duplicateItem.currentValue);
      this.mapItemPriceLabor(changes.duplicateItem.currentValue);
    }
  }

  ngOnInit(): void {
    if (this.duplicateItem.isAssembly) {
      this.showBusy = true;
      this.getAssemblyContents();
    }
    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.duplicateAuditTrailForm.addControl(
      'quantity',
      new FormControl(this.duplicateItem.quantity, [
        this.zeroQuantityValidator.bind(this),
        Validators.min(-9999999999.999),
        Validators.max(9999999999.999),
      ])
    );
    this.duplicateAuditTrailForm.addControl('workBreakdown', new FormControl(null));
    this.stateService.customerWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((wbsNodes) => {
      this.wbsNodes$ = of(wbsNodes);
      if (!this.isSelectedWbsNodeSet) {
        wbsNodes.some((node) =>
          node.nodeName === this.duplicateItem.workBreakdown1 ? (this.selectedWbsNode$ = of(node)) : null
        );
        this.isSelectedWbsNodeSet = true;
      }
    });
  }

  getAssemblyContents() {
    this.estimateLineItemService
      .getAssemblyContents(this.duplicateItem.estimateId, this.duplicateItem.id)
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(
        (assemblyComponents) => {
          this.duplicateItem.children = assemblyComponents as EstimateLineItem[];
          this.getAssemblyPriceLabor(this.duplicateItem);
          this.showBusy = false;
        },
        (error) => {
          //We need to show end user a proper message says that Failed to fetch assembly contents
          this.isOpen = false;
          this.isOpenChange.emit(this.isOpen);
        }
      );
  }

  zeroQuantityValidator(control: AbstractControl) {
    if (this.duplicateItem.isAssembly && control.value === 0) {
      return { equalsZero: true };
    }
    return null;
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  onDuplicateButtonClicked() {
    if (!this.duplicateAuditTrailForm?.valid || this.quantity.value === null) {
      return;
    }
    this.showBusy = true;
    const selectedNode: WbsNode = this.duplicateAuditTrailForm.value?.workBreakdown ?? {
      id: null,
      treeId: null,
      nodeName: null,
      forestId: null,
    };
    this.updateDuplicateLineItem(this.duplicateItem, selectedNode);
    
    const itemDescription = this.duplicateItem.itemDescription;
    this.estimateLineItemService
      .duplicateEstimateLineItem(this.duplicateItem)
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(
        () => {
          this.showBusy = false;
          this.toastService.success(
            this.translocoService.translate('estimateTakeoff.duplicateItem.successDuplicate', { itemDescription })
          );
          this.isOpen = false;
          this.isOpenChange.emit(this.isOpen);
          this.estimateLineItemService.reloadItems();
        },
        () => {
          this.showBusy = false;
          this.toastService.error(
            this.translocoService.translate('estimateTakeoff.duplicateItem.failureDuplicate', { itemDescription })
          );
          this.cd.markForCheck();
        }
      );
  }

  onSliderPanelClosed() {
    this.closePanel();
  }

  private closePanel() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }

  private mapItemDetails(item: EstimateLineItem) {
    this.itemDetails = {
      description: item.itemDescription,
      catalogNumber: item.catalogNumber,
      size: item.sizeString,
    };
  }

  mapItemPriceLabor(item: EstimateLineItem) {
    item.priceLaborUnit = item.priceLaborUnit || 1;
    item.quantity = item.quantity || 0;
    if (item.isAssembly && item.children?.length > 0) {
      this.getAssemblyPriceLabor(item);
    } else {
      this.setPriceLabor(item);
    }
  }

  onQuantityChanged(e: { value: number }) {
    this.quantity.setValue(e.value);
    this.duplicateItem.quantity = e.value;
    this.mapItemPriceLabor(this.duplicateItem);
  }

  onManageWbsClicked() {
    this.toggleManageWbsSlider(true);
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  ngOnDestroy() {
    this.isAlive = false;
    this.toggleManageWbsSlider(false);
  }

  getAssemblyPriceLabor(item: EstimateLineItem) {
    this.estimateLineItemService
      .calculateAssemblyPriceLabor(item.quantity, item)
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(
        (totals) => {
          item.unitPrice = totals.unitPrice;
          item.priceTotal = totals.totalPrice;
          item.labor = totals.unitLabor;
          item.laborTotal = totals.totalLabor;
          this.setPriceLabor(item);
          //As the parent component change detection stratergy is on push,
          //it requires an intimation or an event to check for data change
          this.cd.markForCheck();
        },
        (error) => {
          this.toastService.error(
            this.translocoService.translate('estimateTakeoff.duplicateItem.assemblyPriceLaborCalculationError')
          );
        }
      );
  }

  onSelectedDrawingChange(selectedDrawing) {
    this.duplicateItem.drawingId = selectedDrawing.id;
    this.duplicateItem.drawingName = selectedDrawing.name;
  }

  private setPriceLabor(item: EstimateLineItem) {
    this.priceLabor = {
      price: {
        price: item.unitPrice,
        totalPrice: item.priceTotal,
      },
      labor: {
        labor: item.labor,
        totalLabor: item.laborTotal,
      },
      quantity: item.quantity,
      priceLaborUnit: item.priceLaborUnit,
      priceLaborUnitDisplayValue: item.priceLaborUnitDisplayValue,
    };
  }

  private updateDuplicateLineItem(estimateLineItem: EstimateLineItem, node: WbsNode) {
    estimateLineItem.id = Guid.create().toString();
    estimateLineItem.annotationGroupId = null;
    estimateLineItem.labor = this.priceLabor.labor.labor;
    estimateLineItem.unitPrice = this.priceLabor.price.price;
    estimateLineItem.priceTotal = this.priceLabor.price.totalPrice;
    estimateLineItem.laborTotal = this.priceLabor.labor.totalLabor;
    estimateLineItem.priceLaborUnit = this.priceLabor.priceLaborUnit;
    estimateLineItem.priceLaborUnitDisplayValue = this.priceLabor.priceLaborUnitDisplayValue;
    this.buildWbsMetadata(estimateLineItem, node);
    if (estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        item.id = Guid.create().toString();
        this.buildWbsMetadata(item, node);
      });
    }
  }

  private buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    estimateLineItem.workBreakdown1 = node.nodeName;
    estimateLineItem.wbsMetadata = {};
    estimateLineItem.wbsMetadata['workBreakdown1'] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId,
    };
  }
}
