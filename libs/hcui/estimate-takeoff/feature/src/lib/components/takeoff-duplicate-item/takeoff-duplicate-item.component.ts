import { combineLatest } from 'rxjs';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EstimateLineItem, WbsNode, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffItemBasicDetail } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { catchError, distinctUntilChanged, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-duplicate-item',
  templateUrl: './takeoff-duplicate-item.component.html',
  styleUrls: ['./takeoff-duplicate-item.component.scss'],
})
export class TakeoffDuplicateItemComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() duplicateItem: EstimateLineItem;
  @Input() topPosition: string;
  @Input() isDrawingSelectionEnabled = false;
  @Output() duplicationSuccess = new EventEmitter();

  itemDetails: TakeoffItemBasicDetail;
  priceLabor: PriceLaborQuantity;
  currencySymbol$: Observable<string>;
  duplicateAuditTrailForm: FormGroup;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isSelectedWbsNodeSet = false;
  isManageWbsSliderOpened$: Observable<boolean> = this.stateService.isManageWbsSliderOpened$;
  showBusy = false;
  itemChange$ = new ReplaySubject<EstimateLineItem>(1);
  itemBasicDetails$: Observable<TakeoffItemBasicDetail>;
  unsubscribe$ = new Subject();
  isFormDisabled = false;
  selectedItems: WbsNode[];
  isFeatureProWbsEnabled: boolean;

  get quantity() {
    return this.duplicateAuditTrailForm.get('quantity');
  }

  get duplicateDisabled() {
    return this.duplicateAuditTrailForm.invalid || this.isFormDisabled || this.quantity.value === null;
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
      this.itemChange$.next(this.duplicateItem);
    }
  }

  ngOnInit(): void {
    this.itemChange$
      .pipe(
        tap((item) => (this.showBusy = item.isAssembly && !item.children)),
        switchMap((item) => (item.isAssembly && !item.children ? this.loadAssemblyContents(item) : of(item))),
        switchMap((item: EstimateLineItem) => (item.isAssembly ? this.calculateAssemblyTotals(item) : of(item))),
        map((item) => this.mapItemPriceLabor(item)),
        tap(() => (this.showBusy = false)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(
        (priceLabor) => {
          this.priceLabor = priceLabor;
          this.cd.markForCheck();
        },
        (err) => {
          this.isFormDisabled = true;
          this.showBusy = false;
          this.cd.markForCheck();
        }
      );

    this.itemBasicDetails$ = this.itemChange$.pipe(
      distinctUntilChanged(),
      map((item) => this.mapItemDetails(item))
    );

    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.duplicateAuditTrailForm.addControl(
      'quantity',
      new FormControl(this.duplicateItem.quantity, [
        this.zeroQuantityValidator.bind(this),
        Validators.min(-9999999999.999),
        Validators.max(9999999999.999),
      ])
    );

    combineLatest([this.stateService.isFeatureProWbsEnabled$, this.stateService.customerWbsNodes$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isProWbsEnabled, wbsNodes]) => {
        this.isFeatureProWbsEnabled = isProWbsEnabled;
        this.wbsNodes$ = of(wbsNodes);
        if (!this.isSelectedWbsNodeSet) {
          if (isProWbsEnabled) {
            this.selectedItems = wbsNodes.filter(
              (node) =>
                node.id === this.duplicateItem.wbsMetadata['workBreakdown1']?.nodeId ||
                node.id === this.duplicateItem.wbsMetadata['workBreakdown2']?.nodeId ||
                node.id === this.duplicateItem.wbsMetadata['workBreakdown3']?.nodeId ||
                node.id === this.duplicateItem.wbsMetadata['workBreakdown4']?.nodeId
            );
            this.duplicateAuditTrailForm.addControl('workBreakdowns', new FormGroup({}));
          } else {
            wbsNodes.some((node) =>
              node.nodeName === this.duplicateItem.workBreakdown1 ? (this.selectedWbsNode$ = of(node)) : null
            );
            this.duplicateAuditTrailForm.addControl('workBreakdown', new FormControl(null));
          }
          this.isSelectedWbsNodeSet = true;
        }
      });
  }

  loadAssemblyContents(assembly: EstimateLineItem) {
    return this.estimateLineItemService.getAssemblyContents(assembly.estimateId, assembly.id).pipe(
      map((components) => {
        assembly.children = components;
        return assembly;
      }),
      catchError((error) => {
        this.toastService.error(
          this.translocoService.translate('estimateTakeoff.duplicateItem.assemblyDetailsRetrievalError')
        );
        return throwError(error);
      })
    );
  }

  calculateAssemblyTotals(assembly: EstimateLineItem) {
    const assemblyPriceLabor$ = this.estimateLineItemService
      .calculateAssemblyPriceLabor(assembly.quantity || 0, assembly)
      .pipe(
        map((totals) => {
          assembly.labor = totals.unitLabor;
          assembly.laborTotal = totals.totalLabor;
          assembly.priceTotal = totals.totalPrice;
          assembly.unitPrice = totals.unitLabor;
          return assembly;
        }),
        catchError(() => {
          this.toastService.error(
            this.translocoService.translate('estimateTakeoff.duplicateItem.assemblyPriceLaborCalculationError')
          );
          return of(assembly);
        })
      );

    return assemblyPriceLabor$;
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
    this.showBusy = true;
    this.updateDuplicateLineItem(this.duplicateItem);
    this.estimateLineItemService.duplicateEstimateLineItem(this.duplicateItem).subscribe(
      () => {
        this.toastService.success(
          this.translocoService.translate('estimateTakeoff.duplicateItem.successDuplicate', {
            itemDescription: this.duplicateItem.itemDescription,
          })
        );
        this.closePanel();
        this.duplicationSuccess.emit();
      },
      () => {
        this.showBusy = false;
        this.toastService.error(
          this.translocoService.translate('estimateTakeoff.duplicateItem.failureDuplicate', {
            itemDescription: this.duplicateItem.itemDescription,
          })
        );
        this.cd.markForCheck();
      }
    );
  }

  onSliderPanelClosed() {
    this.closePanel();
  }

  onQuantityChanged(e: { value: number }) {
    this.quantity.setValue(e.value);
    this.duplicateItem.quantity = e.value;
    this.itemChange$.next(this.duplicateItem);
  }

  onManageWbsClicked() {
    this.toggleManageWbsSlider(true);
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  onDrawingSelectionChanged(selectedDrawing) {
    this.duplicateItem.drawingId = selectedDrawing.id;
    this.duplicateItem.drawingName = selectedDrawing.name;
    this.duplicateItem.children?.forEach((item) => {
      item.drawingId = selectedDrawing.id;
      item.drawingName = selectedDrawing.name;
    });
  }

  private closePanel() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }

  private mapItemDetails(item: EstimateLineItem) {
    return {
      description: item.itemDescription,
      catalogNumber: item.catalogNumber,
      size: item.sizeString,
    };
  }

  private mapItemPriceLabor(item: EstimateLineItem) {
    item.priceLaborUnit = item.priceLaborUnit || 1;
    item.quantity = item.quantity || 0;
    return {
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

  private updateDuplicateLineItem(estimateLineItem: EstimateLineItem) {
    estimateLineItem.id = Guid.create().toString();
    estimateLineItem.annotationGroupId = null;
    if (this.isFeatureProWbsEnabled) {
      let wbsNodes: WbsNodeExtended[] = [];
      if (this.duplicateAuditTrailForm.value.workBreakdowns != null) {
        wbsNodes = Object.values(this.duplicateAuditTrailForm.value.workBreakdowns);
      }
      this.buildWbsMetadataForItems(estimateLineItem, wbsNodes);
      this.buildWbsMetadataForAssemblyItem(estimateLineItem, wbsNodes);
    } else {
      const selectedNode: WbsNodeExtended = this.duplicateAuditTrailForm.value?.workBreakdown ?? {
        id: null,
        treeId: null,
        nodeName: null,
        forestId: null,
      };

      this.buildWbsMetadataForItems(estimateLineItem, [selectedNode]);
      this.buildWbsMetadataForAssemblyItem(estimateLineItem, [selectedNode]);
    }
  }

  private buildWbsMetadataForAssemblyItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        item.id = Guid.create().toString();
        item.annotationGroupId = null;
        this.buildWbsMetadataForItems(item, nodes);
      });
    }
  }

  private buildWbsMetadataForItems(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    this.initializeWbsFields(estimateLineItem);
    nodes.forEach((node) => {
      this.buildWbsMetadata(estimateLineItem, node);
    });
  }

  private buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNodeExtended) {
    const wbsProperty =
    node.treeName === undefined || node.treeName === 'Work Breakdown'
        ? 'workBreakdown1'
        : node.treeName.charAt(0).toLowerCase() + node.treeName.slice(1);
    estimateLineItem[wbsProperty] = node.nodeName;
    estimateLineItem.wbsMetadata[wbsProperty] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId,
    };
  }

  //reset the metdatada and workbreakdowns properties
  private initializeWbsFields(lineItem: EstimateLineItem) {
    lineItem.wbsMetadata = {};
    lineItem.workBreakdown1 = lineItem.workBreakdown2 = lineItem.workBreakdown3 = lineItem.workBreakdown4 = null;
  }

  ngOnDestroy() {
    this.toggleManageWbsSlider(false);
    this.unsubscribe$.next();
  }
}
