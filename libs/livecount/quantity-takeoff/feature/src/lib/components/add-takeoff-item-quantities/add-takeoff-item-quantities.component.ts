import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType, QuantityTakeoffItemType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ColumnNames } from '../takeoff-item-grid/configuration/takeoff-item-grid-config';

@Component({
  selector: 'mep-add-takeoff-item-quantities',
  templateUrl: './add-takeoff-item-quantities.component.html',
  styleUrls: ['./add-takeoff-item-quantities.component.scss'],
})
export class AddTakeoffItemQuantitiesComponent implements OnInit, OnDestroy {
  @ViewChildren(DxNumberBoxComponent) dxNumberBoxComponents: QueryList<DxNumberBoxComponent>;

  @Input() takeoffItemForm: FormGroup;
  @Input() isOpen: boolean;
  @Input() isFormSubmitted: boolean;

  isWindowItemType: boolean;
  takeoffQuantitiesExpanded = true;
  readonly takeoffQuantitiesForm = this.formBuilder.group({
    count: new FormControl<number>(null),
    width: new FormControl<number>(null),
    height: new FormControl<number>(null),
    perimeter: new FormControl<number>(null),
    elementSurfaceArea: new FormControl<number>(null),
  });
  private withoutEmit = { emitEvent: true };
  readonly formControlName = 'takeoffItemQuantities';
  minCountValue = 0;
  currentAnnotationId: string = null;
  currentQuantityTakeoffId: string = null;
  hasAnnotation = false;
  private unsubscribe$ = new Subject();

  constructor(
    private canvasManager: CanvasManager,
    private formBuilder: FormBuilder,
    private itemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.takeoffItemForm.addControl(this.formControlName, this.takeoffQuantitiesForm, this.withoutEmit);
    
    this.itemQuantitiesFacade.updateQuantityTakeoffCount$
      .pipe(
        filter(() => this.takeoffQuantitiesForm.controls.count.enabled),
        map((count) => (count.quantity.value >= this.minCountValue ? count.quantity : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((count) => {
        this.hasAnnotation = true;

        this.currentQuantityTakeoffId = count.quantityTakeoffId;
        console.log("updateQuantityTakeoffCount", this.currentQuantityTakeoffId, count);
        this.takeoffQuantitiesForm.controls.count.setValue(count.value);
        this.onQuantityValueChange(count, "count");
      });

    this.itemQuantitiesFacade.updateQuantityTakeoffWidth$
      .pipe(
        filter(() => this.takeoffQuantitiesForm.controls.width.enabled),
        map((width) => (width.quantity.value >= this.minCountValue ? width.quantity : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((width) => {
        this.hasAnnotation = true;
    console.log("updateQuantityTakeoffWidth");

        this.currentQuantityTakeoffId = width.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls.width.setValue(width.value);
        this.onQuantityValueChange(width, "width");

      });

    this.itemQuantitiesFacade.updateQuantityTakeoffHeight$
      .pipe(
        filter(() => this.takeoffQuantitiesForm.controls.height.enabled),
        map((height) => (height.quantity.value >= this.minCountValue ? height.quantity : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((height) => {
        this.hasAnnotation = true;
    console.log("updateQuantityTakeoffHeight");

        this.currentQuantityTakeoffId = height.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls.height.setValue(height.value);
        this.onQuantityValueChange(height, "height");
      });

    this.itemQuantitiesFacade.updateQuantityTakeoffPerimeter$
      .pipe(
        filter((perimeter) => perimeter && this.takeoffQuantitiesForm.controls.perimeter.enabled),
        map((perimeter) => (perimeter.quantity.value >= this.minCountValue ? perimeter.quantity : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((perimeter) => {
        this.hasAnnotation = true;
    console.log("takeoffItemQuantitiesPerimeter");

        this.currentQuantityTakeoffId = perimeter.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls.perimeter.setValue(perimeter.value);
        this.onQuantityValueChange(perimeter, "perimeter");
      });

    this.itemQuantitiesFacade.updateQuantityTakeoffElementSurfaceArea$
      .pipe(
        filter(
          (elementSurfaceArea) => elementSurfaceArea && this.takeoffQuantitiesForm.controls.elementSurfaceArea.enabled
        ),
        map((elementSurfaceArea) => (elementSurfaceArea.quantity.value >= this.minCountValue ? elementSurfaceArea.quantity : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((elementSurfaceArea) => {
        this.hasAnnotation = true;
    console.log("takeoffItemQuantitiesElementSurfaceArea");

        this.currentQuantityTakeoffId = elementSurfaceArea.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls.elementSurfaceArea.setValue(elementSurfaceArea.value);
        this.onQuantityValueChange(elementSurfaceArea, "elementSurfaceArea");
      });

    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((itemType) => {
        if (itemType) {
          this.isWindowItemType = QuantityTakeoffItemType[itemType] === QuantityTakeoffItemType.window;
          this.itemQuantitiesFacade.clearState();
          this.canvasManager.cancelRun(true);
        }
        this.takeoffQuantitiesForm.reset();
      });

    this.itemQuantitiesFacade.quantitiesResolved$.pipe(takeUntil(this.unsubscribe$)).subscribe((resolved) => {
      this.hasAnnotation = false;
    });

    this.stateService.currentAnnotation$
      .pipe(
        distinctUntilChanged((prev, curr) => prev?.id === curr?.id),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((currentAnnotation) => {
        this.currentAnnotationId = currentAnnotation?.id;
      });

    this.itemQuantitiesFacade.getInActiveQuantityName$
      .pipe(
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantityName) => {
        this.setQuantityFieldAsReadOnly(quantityName, false);
        this.takeoffQuantitiesForm.controls[quantityName]?.setValue(null);
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.takeoffItemForm.removeControl(this.formControlName);
  }

  public get count() {
    return this.takeoffQuantitiesForm.get(ColumnNames.count).value || null;
  }

  public get width() {
    return this.takeoffQuantitiesForm.get(ColumnNames.width).value || null;
  }

  public get height() {
    return this.takeoffQuantitiesForm.get(ColumnNames.height).value || null;
  }

  public get perimeter() {
    return this.takeoffQuantitiesForm.get(ColumnNames.perimeter).value || null;
  }

  public get elementSurfaceArea() {
    return this.takeoffQuantitiesForm.get(ColumnNames.elementSurfaceArea).value || null;
  }

  expandOrCollapseTakeoffQuantities() {
    this.takeoffQuantitiesExpanded = !this.takeoffQuantitiesExpanded;
  }

  onQuantityValueChange(quantity, quantityName) {
    let quantityValue: QuantityValue;
    if (!this.hasAnnotation) {
      if (quantity.value === null) {
        this.itemQuantitiesFacade.takeoffItemQuantitiesDetails$
          .pipe(take(1))
          .subscribe((takeoffQuantities) => {
            this.currentQuantityTakeoffId = takeoffQuantities[quantityName]?.quantityTakeoffId;
            quantityValue = {
              quantityTakeoffId: this.hasAnnotation ? this.currentQuantityTakeoffId : Guid.create().toString(),
              value: quantity.value,
            }
          this.setQuantityFieldAsReadOnly(quantityName, false);
            console.log("onQuantityValueChange - created id", quantityValue.quantityTakeoffId, quantity, this.currentQuantityTakeoffId);
          });
      }
      else {
        quantityValue = {
          quantityTakeoffId: this.hasAnnotation ? this.currentQuantityTakeoffId : Guid.create().toString(),
          value: quantity.value,
        };
        console.log("onQuantityValueChange - created id else", quantityValue.quantityTakeoffId, this.currentQuantityTakeoffId);
      }
    }

    if (this.hasAnnotation && quantity.value !== null) {
      quantityValue = {
        quantityTakeoffId: this.currentQuantityTakeoffId,
        value: quantity.value,
        annotationId: quantity.annotationId
      };
      if(quantityName === ColumnNames.count || quantityName === ColumnNames.width || quantityName === ColumnNames.height){
        quantityValue.annotationId = this.hasAnnotation && quantity.value ? this.currentAnnotationId : null;
      }

      console.log("onQuantityValueChange - created id", quantity, this.currentQuantityTakeoffId);
      this.setQuantityFieldAsReadOnly(quantityName, true);
    }
    this.itemQuantitiesFacade.quantityValueUpdated(quantityName, quantityValue);
  }

  quantityFocusIn(event: any) {
    if (!event.readOnly) {
      this.hasAnnotation = false;

      const quantityName = event.element.nativeElement.id;
      const annotationType = this.getAnnotationTypeByQuantity(quantityName);
      this.itemQuantitiesFacade.setActiveQuantity(quantityName, annotationType);
    }
  }

  private setQuantityFieldAsReadOnly(quantityName: string, isReadOnly: boolean) {
    this.dxNumberBoxComponents?.forEach((comp) => {
      if (comp['element'].nativeElement.id === quantityName) {
        comp.readOnly = isReadOnly;
      }
    });
  }

  getAnnotationTypeByQuantity(quantityName: string): QuantityAnnotationType {
    switch (quantityName) {
      case ColumnNames.count:
        return QuantityAnnotationType.count;

      case ColumnNames.width:
      case ColumnNames.height:
        return QuantityAnnotationType.length;

      case ColumnNames.perimeter:
      case ColumnNames.elementSurfaceArea:
        return QuantityAnnotationType.area;
    }
  }

  onValueCleared(quantity) {
    let quantityName = quantity.element.id;
    console.log("onValueCleared", quantityName, this.currentQuantityTakeoffId);
    if(this.currentQuantityTakeoffId){
      this.setQuantityFieldAsReadOnly(quantityName, false);
      this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds([this.currentQuantityTakeoffId]);
    }
  }

}
