import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import {
  AssemblyType,
  EstimateLineItem,
  Origin,
  WbsNode,
  WbsNodeExtended,
} from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffItemBasicDetail } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { LengthCountAssemblyComponent, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, merge, Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { catchError, distinctUntilChanged, filter, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';

@Component({
  selector: 'mep-takeoff-duplicate-assembly-item',
  templateUrl: './takeoff-duplicate-assembly-item.component.html',
  styleUrls: ['./takeoff-duplicate-assembly-item.component.scss'],
})
export class TakeoffDuplicateAssemblyItemComponent implements OnInit, OnChanges, OnDestroy, AfterViewInit {
  @ViewChild(LengthCountAssemblyComponent) lengthCountAssemblyComponent: LengthCountAssemblyComponent;

  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() duplicateItem: EstimateLineItem;
  @Input() topPosition: string;
  @Input() isDrawingSelectionEnabled = false;
  @Output() duplicationSuccess = new EventEmitter();

  assemblyType$: Observable<AssemblyType>;
  itemDetails: TakeoffItemBasicDetail;
  priceLabor: PriceLaborQuantity;
  currencySymbol$: Observable<string>;
  duplicateAuditTrailForm: FormGroup;
  selectedWbsNode$: Observable<WbsNode>;
  isLengthCountFormInvalid$: Observable<boolean>;
  isSelectedWbsNodeSet = false;
  showBusy = false;
  itemChange$ = new ReplaySubject<EstimateLineItem>(1);
  itemBasicDetails$: Observable<TakeoffItemBasicDetail>;
  unsubscribe$ = new Subject();
  isFormDisabled = false;
  selectedItems: WbsNode[];
  isSplitPriceAndLaborUnitEnabled$: Observable<boolean>;
  private formReady$ = new BehaviorSubject(false);

  get countControl() {
    return this.lengthCountAssemblyComponent?.lengthCountForm?.get('count');
  }

  get lengthControl() {
    return this.lengthCountAssemblyComponent?.lengthCountForm?.get('length');
  }

  constructor(
    private stateService: StateService,
    private formBuilder: FormBuilder,
    private estimateLineItemService: EstimateLineItemService,
    private cd: ChangeDetectorRef,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private takeoffWbsService: TakeoffWbsBuilderService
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
        switchMap((item) =>
          item.isAssembly && !item.children && item.quantity > 0 ? this.loadAssemblyContents(item) : of(item)
        ),
        switchMap((item: EstimateLineItem) =>
          item.isAssembly && item.quantity > 0 ? this.calculateAssemblyTotals(item) : of(item)
        ),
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
          this.showBusy = false;
          this.cd.markForCheck();
        }
      );

    this.itemBasicDetails$ = this.itemChange$.pipe(
      distinctUntilChanged(),
      map((item) => this.mapItemDetails(item))
    );

    this.currencySymbol$ = this.stateService.currencySymbol$;

    this.stateService.customerWbsNodes$.pipe(takeUntil(this.unsubscribe$)).subscribe((wbsNodes) => {
      if (!this.isSelectedWbsNodeSet) {
        if (this.duplicateItem.wbsMetadata != null) {
          this.selectedItems = wbsNodes.filter(
            (node) =>
              node.id === this.duplicateItem.wbsMetadata['workBreakdown1']?.nodeId ||
              node.id === this.duplicateItem.wbsMetadata['workBreakdown2']?.nodeId ||
              node.id === this.duplicateItem.wbsMetadata['workBreakdown3']?.nodeId ||
              node.id === this.duplicateItem.wbsMetadata['workBreakdown4']?.nodeId
          );
        }
        this.duplicateAuditTrailForm.addControl('workBreakdowns', new FormGroup({}));
        this.isSelectedWbsNodeSet = true;
      }
    });

    this.isSplitPriceAndLaborUnitEnabled$ = this.stateService.splitPriceAndLaborUnitEnabled$;

    this.isLengthCountFormInvalid$ = this.formReady$.asObservable().pipe(
      switchMap(() => {
        const countStatusChanges$ = this.countControl?.statusChanges ?? of(undefined);
        const lengthStatusChanges$ = this.lengthControl?.statusChanges ?? of(undefined);
        return merge(this.duplicateAuditTrailForm.statusChanges, countStatusChanges$, lengthStatusChanges$).pipe(
          map(() => {
            return this.isFormDisabled || this.isCountControlInvalid() || this.isLengthControlInvalid();
          })
        );
      })
    );
  }

  ngAfterViewInit(): void {
    this.formReady$.next(true);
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
      priceUnit: item.priceQuantity,
      laborUnit: item.laborQuantity,
      priceLaborUnit: item.priceLaborUnit,
      priceLaborUnitDisplayValue: item.priceLaborUnitDisplayValue,
    };
  }

  private updateDuplicateLineItem(estimateLineItem: EstimateLineItem) {
    estimateLineItem.id = Guid.create().toString();
    estimateLineItem.annotationGroupId = null;
    estimateLineItem.origin = Origin.Manual;

    //reset wbs values for the duplicated item
    this.initializeWbsFields(estimateLineItem);

    let wbsNodes: WbsNodeExtended[] = [];
    if (this.duplicateAuditTrailForm.value.workBreakdowns != null) {
      wbsNodes = Object.values(this.duplicateAuditTrailForm.value.workBreakdowns);
    }
    if (estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        item.id = Guid.create().toString();
        item.annotationGroupId = null;
        this.initializeWbsFields(item);
      });
    }
    //set any wbs tags on estimate line item
    this.takeoffWbsService.setWbsPropertiesForLineItem(estimateLineItem, wbsNodes);
  }

  //reset the metdatada and workbreakdowns properties
  private initializeWbsFields(lineItem: EstimateLineItem) {
    lineItem.wbsMetadata = {};
    lineItem.workBreakdown1 = lineItem.workBreakdown2 = lineItem.workBreakdown3 = lineItem.workBreakdown4 = null;
  }

  private isCountControlInvalid() {
    return (
      !this.countControl ||
      this.countControl.invalid ||
      (this.countControl.value == null && !this.countControl.disabled)
    );
  }

  private isLengthControlInvalid() {
    return (
      !this.lengthControl ||
      this.lengthControl.invalid ||
      (this.lengthControl.value == null && !this.lengthControl.disabled)
    );
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
