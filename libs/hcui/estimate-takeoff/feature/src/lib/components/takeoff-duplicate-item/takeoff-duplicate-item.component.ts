import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { TakeoffItemBasicDetail } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { combineLatest, Observable, of, Subject } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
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
  isWbsEnabled: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isManageWbsSliderOpened$: Observable<boolean>;

  private isSelectedWbsNodeSet = false;
  private unsubscribe = new Subject();

  get quantity() {
    return this.duplicateAuditTrailForm.get('quantity');
  }
  get duplicateDisabled() {
    return this.duplicateAuditTrailForm.invalid || this.quantity.value === null;
  }
  constructor(private stateService: StateService, private formBuilder: FormBuilder) {
    this.duplicateAuditTrailForm = this.formBuilder.group({});
  }

  ngOnChanges(changes) {
    if (changes.duplicateItem && changes.duplicateItem.currentValue) {
      this.mapItemDetails(changes.duplicateItem.currentValue);
      this.mapItemPriceLabor(changes.duplicateItem.currentValue);
    }
  }

  ngOnInit(): void {
    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.duplicateAuditTrailForm.addControl(
      'quantity',
      new FormControl(this.duplicateItem.quantity, [Validators.min(-9999999999.999), Validators.max(9999999999.999)])
    );
    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.isWbsEnabled = featureWBS;
      this.duplicateAuditTrailForm.addControl('workBreakdown', new FormControl(null));
      if (this.isWbsEnabled) {
        this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;
        this.stateService.customerWbsNodes$.pipe(takeUntil(this.unsubscribe)).subscribe((wbsNodes) => {
          this.wbsNodes$ = of(wbsNodes);
          if (!this.isSelectedWbsNodeSet) {
            wbsNodes.some((node) =>
              node.nodeName === this.duplicateItem.workBreakdown1 ? (this.selectedWbsNode$ = of(node)) : null
            );
            this.isSelectedWbsNodeSet = true;
          }
        });
      }
    });
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  onDuplicateButtonClicked() {}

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

  private mapItemPriceLabor(item: EstimateLineItem) {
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

  onQuantityChanged(e: { value: number }) {
    this.quantity.setValue(e.value);
    this.duplicateItem.quantity = e.value;
    this.mapItemPriceLabor(this.duplicateItem);
  }
  onManageWbsClicked() {
    this.stateService.toggleManageWbsSlider(true);
  }
  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }
  ngOnDestroy() {
    this.unsubscribe.next();
    this.toggleManageWbsSlider(false);
  }
}
