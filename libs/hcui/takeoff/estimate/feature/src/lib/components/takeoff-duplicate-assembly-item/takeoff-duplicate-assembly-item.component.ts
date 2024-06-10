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
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LengthCountAssemblyComponent, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AssemblyCalculationService, EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffItemBasicDetail } from '@hcworkspace/takeoff/estimate/ui';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { catchError, distinctUntilChanged, filter, map, switchMap, take, takeUntil, tap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';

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
  @Input() isDrawingSelectionEnabled = false;
  @Output() duplicationSuccess = new EventEmitter();

  itemDetails: TakeoffItemBasicDetail;
  priceLabor: PriceLaborQuantity;
  currencySymbol$: Observable<string>;
  duplicateAuditTrailForm: FormGroup;
  selectedWbsNode$: Observable<WbsNode>;
  isLengthCountFormInvalid$: Observable<boolean>;
  showBusy = false;
  itemChange$ = new ReplaySubject<EstimateLineItem>(1);
  itemBasicDetails$: Observable<TakeoffItemBasicDetail>;
  unsubscribe$ = new Subject<void>();
  isFormDisabled = false;
  selectedKeys: string[];
  countQuantity = 0;
  lengthQuantity = 0;
  isAssemblyItemsEnhancementsEnabled = false;

  get countControl() {
    return this.lengthCountAssemblyComponent?.lengthCountForm?.get('count');
  }

  get lengthControl() {
    return this.lengthCountAssemblyComponent?.lengthCountForm?.get('length');
  }

  get duplicateDisabled() {
    return this.isFormDisabled || this.isCountControlInvalid() || this.isLengthControlInvalid();
  }

  constructor(
    private stateService: StateService,
    private formBuilder: FormBuilder,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private estimateLineItemService: EstimateLineItemService,
    private cd: ChangeDetectorRef,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private takeoffWbsService: TakeoffWbsBuilderService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private assemblyCalculationService: AssemblyCalculationService
  ) {
    this.duplicateAuditTrailForm = this.formBuilder.group({});
  }
  ngAfterViewInit() {}

  ngOnChanges(changes) {
    if (changes.duplicateItem && changes.duplicateItem.currentValue) {
      this.itemChange$.next(this.duplicateItem);
    }

    this.stateService.featureAssemblyItemsEnhancements$.pipe(take(1)).subscribe((isAssemblyItemsEnhancementsEnabled) => {
      this.isAssemblyItemsEnhancementsEnabled = isAssemblyItemsEnhancementsEnabled;
    });
  }

  ngOnInit(): void {
    this.itemChange$
      .pipe(
        tap((item) => (this.showBusy = !item.children)),
        switchMap((item) => (!item.children ? this.loadAssemblyContents(item) : of(item))),
        switchMap((item: EstimateLineItem) => this.calculateAssemblyTotals(item)),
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

    if (this.duplicateItem.wbsMetadata != null) {
      this.selectedKeys = [
        this.duplicateItem.wbsMetadata['workBreakdown1']?.nodeId,
        this.duplicateItem.wbsMetadata['workBreakdown2']?.nodeId,
        this.duplicateItem.wbsMetadata['workBreakdown3']?.nodeId,
        this.duplicateItem.wbsMetadata['workBreakdown4']?.nodeId,
      ].filter((id) => !!id);
    }

    this.duplicateAuditTrailForm.addControl('workBreakdowns', new FormGroup({}));

    this.notifyDuplicateItemPanelOpened();
  }

  loadAssemblyContents(assembly: EstimateLineItem) {
    return this.assemblyTakeoffService.getAssemblyContents(assembly.estimateId, assembly.id).pipe(
      map((components) => {
        assembly.children = components;
        if (this.isAssemblyItemsEnhancementsEnabled) {
          //when an assembly item is duplicated we need to know each value of the how many/how often ratio
          //so we will store this ratio on the quantity property of line item
          //which will be used when the price and labor are calculated before changing them
          if (assembly.assemblyType != null) {
            components.forEach((lineItem) => {
              const calculationBase = this.assemblyCalculationService.getCalculationBase(lineItem);
              if (calculationBase === CalculationBaseType.Length) {
                lineItem.quantity = lineItem.quantity / assembly.assemblyLength;
              } else if (calculationBase === CalculationBaseType.Absolute ) {
                // Keep the quantity as is
              } else {
                lineItem.quantity = lineItem.quantity / assembly.assemblyCount;
              }
            });
          } else {
            // if the quantity has value and assemblyType is null, is an old assembly
            assembly.assemblyCount = assembly.quantity;
            assembly.assemblyType = AssemblyType.Count;
            assembly.children.forEach((item) => {
              item.measureType = ItemMeasureType.Count; //TODOSS - set also calculationBase? how to handle this case?
            });
          }
          return assembly;
        } else {
          //when an assembly item is duplicated we need to know each value of the how many/how often ratio
          //so we will store this ratio on the quantity property of line item
          //which will be used when the price and labor are calculated before changing them
          if (assembly.assemblyType != null) {
            components.forEach((lineItem) => {
              if (lineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
                lineItem.quantity = lineItem.quantity / assembly.assemblyLength;
              } else {
                lineItem.quantity = lineItem.quantity / assembly.assemblyCount;
              }
            });
          } else {
            // if the quantity has value and assemblyType is null, is an old assembly
            assembly.assemblyCount = assembly.quantity;
            assembly.assemblyType = AssemblyType.Count;
            assembly.children.forEach((item) => {
              item.measureType = ItemMeasureType.Count;
            });
          }
          return assembly;
        }        
      }),
      catchError((error) => {
        this.toastService.error(
          this.translocoService.translate('estimateTakeoffFeature.duplicateAssembly.assemblyDetailsRetrievalError')
        );
        return throwError(error);
      })
    );
  }

  calculateAssemblyTotals(assembly: EstimateLineItem) {
    const assemblyPriceLabor$ = this.estimateLineItemService.calculateLengthCountAssemblyPriceLabor(assembly).pipe(
      map((totals) => {
        assembly.labor = totals.unitLabor;
        assembly.laborTotal = totals.totalLabor;
        assembly.priceTotal = totals.totalPrice;
        assembly.unitPrice = totals.unitPrice;
        return assembly;
      }),
      catchError(() => {
        this.toastService.error(
          this.translocoService.translate('estimateTakeoffFeature.duplicateAssembly.assemblyPriceLaborCalculationError')
        );
        return of(assembly);
      })
    );

    return assemblyPriceLabor$;
  }

  onCountEdited(count: number) {
    this.countQuantity = count;
    this.duplicateItem.assemblyCount = count;
    this.itemChange$.next(this.duplicateItem);
  }

  onLengthEdited(length: number) {
    this.lengthQuantity = length;
    this.duplicateItem.assemblyLength = length;
    this.itemChange$.next(this.duplicateItem);
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  onDuplicateButtonClicked() {
    this.showBusy = true;
    this.updateDuplicateLineItem(this.duplicateItem);
  }

  onSliderPanelClosed() {
    this.closePanel();
  }

  onDrawingSelectionChanged(selectedDrawing) {
    this.duplicateItem.drawingId = selectedDrawing.id;
    this.duplicateItem.children?.forEach((item) => {
      item.drawingId = selectedDrawing.id;
    });
  }

  private notifyDuplicateItemPanelOpened() {
    this.isOpenChange.emit(true);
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
    };
  }

  private updateDuplicateLineItem(estimateLineItem: EstimateLineItem) {
    estimateLineItem.id = Guid.create().toString();
    estimateLineItem.annotationGroupId = null;
    estimateLineItem.origin = Origin.Manual;

    try {
      //reset wbs values for the duplicated item
      this.initializeWbsFields(estimateLineItem);

      if (this.duplicateAuditTrailForm.invalid || this.isCountControlInvalid() || this.isLengthControlInvalid()) {
        return;
      }

      let wbsNodes: WbsNodeExtended[] = [];
      if (this.duplicateAuditTrailForm.value.workBreakdowns != null) {
        wbsNodes = Object.values(this.duplicateAuditTrailForm.value.workBreakdowns);
      }
      estimateLineItem.children?.forEach((item) => {
        item.id = Guid.create().toString();
        item.annotationGroupId = null;
        this.initializeWbsFields(item);
      });
      this.takeoffWbsService.setWbsPropertiesForLineItem(estimateLineItem, wbsNodes);

      this.estimateTakeoffFacade.duplicateAssembly(estimateLineItem);
      this.assemblyDuplicateSuccess();
      this.assemblyDuplicateFailure();
    } catch (error) {
      this.showBusy = false;
      this.closePanel();
      const itemDescription = estimateLineItem.itemDescription;
      this.toastService.error(
        this.translocoService.translate('estimateTakeoffFeature.duplicateAssembly.failedDuplicate', { itemDescription })
      );
    }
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

  private assemblyDuplicateSuccess() {
    this.estimateTakeoffFacade.isLineItemDuplicated$
      .pipe(
        filter((success) => success),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.closePanel();
        this.duplicationSuccess.emit();
      });
  }

  private assemblyDuplicateFailure() {
    this.estimateTakeoffFacade.isLineItemError$
      .pipe(
        filter((isError) => isError),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.closePanel();
        this.showBusy = false;
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
