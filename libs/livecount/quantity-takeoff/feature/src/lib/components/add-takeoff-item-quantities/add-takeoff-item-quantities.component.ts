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
    console.log("updateQuantityTakeoffCount");

        this.currentQuantityTakeoffId = count.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls.count.setValue(count.value);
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
      });

    this.itemQuantitiesFacade.takeoffItemQuantitiesPerimeter$
      .pipe(
        filter((perimeter) => perimeter && this.takeoffQuantitiesForm.controls.perimeter.enabled),
        map((perimeter) => (perimeter.value >= this.minCountValue ? perimeter : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((perimeter) => {
        this.hasAnnotation = true;
    console.log("takeoffItemQuantitiesPerimeter");

        this.currentQuantityTakeoffId = perimeter.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls.perimeter.setValue(perimeter.value);
      });

    this.itemQuantitiesFacade.takeoffItemQuantitiesElementSurfaceArea$
      .pipe(
        filter(
          (elementSurfaceArea) => elementSurfaceArea && this.takeoffQuantitiesForm.controls.elementSurfaceArea.enabled
        ),
        map((elementSurfaceArea) => (elementSurfaceArea.value >= this.minCountValue ? elementSurfaceArea : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((elementSurfaceArea) => {
        this.hasAnnotation = true;
    console.log("takeoffItemQuantitiesElementSurfaceArea");

        this.currentQuantityTakeoffId = elementSurfaceArea.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls.elementSurfaceArea.setValue(elementSurfaceArea.value);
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

  // onCountChange(count: any) {
  //   const id = this.hasAnnotation ? this.currentQuantityTakeoffId : Guid.create().toString();
  //   this.itemQuantitiesFacade.countUpdated({
  //     quantityTakeoffId: id,
  //     value: count.value,
  //     annotationId: this.hasAnnotation && count.value ? this.currentAnnotationId : null,
  //   });

  //   if (this.hasAnnotation && count.value !== null) {
  //     this.setQuantityFieldAsReadOnly(ColumnNames.count, true);
  //   }
  // }

  // onWidthChange(width: any) {
  //   const id = this.hasAnnotation ? this.currentQuantityTakeoffId : Guid.create().toString();
  //   this.itemQuantitiesFacade.widthUpdated({
  //     quantityTakeoffId: id,
  //     value: width.value,
  //     annotationId: this.hasAnnotation && width.value ? this.currentAnnotationId : null,
  //   });

  //   if (this.hasAnnotation && width.value !== null) {
  //     this.setQuantityFieldAsReadOnly(ColumnNames.width, true);
  //   }
  // }

  // onHeightChange(height: any) {
  //   const id = this.hasAnnotation ? this.currentQuantityTakeoffId : Guid.create().toString();
  //   this.itemQuantitiesFacade.heightUpdated({
  //     quantityTakeoffId: id,
  //     value: height.value,
  //     annotationId: this.hasAnnotation && height.value ? this.currentAnnotationId : null,
  //   });

  //   if (this.hasAnnotation && height.value !== null) {
  //     this.setQuantityFieldAsReadOnly(ColumnNames.height, true);
  //   }
  // }

  // onPerimeterChange(perimeter: any) {
  //   if (!this.hasAnnotation) {
  //     this.itemQuantitiesFacade.perimeterUpdated({
  //       quantityTakeoffId: Guid.create().toString(),
  //       value: perimeter.value,
  //     });
  //     this.hasAnnotation = false;
  //   }

  //   if (this.hasAnnotation && perimeter.value !== null) {
  //     this.setQuantityFieldAsReadOnly(ColumnNames.perimeter, true);
  //   }
  // }

  // onElementSurfaceAreaChange(elementSurfaceArea: any) {
  //   if (!this.hasAnnotation) {
  //     this.itemQuantitiesFacade.elementSurfaceAreaUpdated({
  //       quantityTakeoffId: Guid.create().toString(),
  //       value: elementSurfaceArea.value,
  //     });
  //     this.hasAnnotation = false;
  //   }

  //   if (this.hasAnnotation && elementSurfaceArea.value !== null) {
  //     this.setQuantityFieldAsReadOnly(ColumnNames.elementSurfaceArea, true);
  //   }
  // }

  onQuantityValueChange(quantity){
    let quantityName = quantity.element.id;
    if (!this.hasAnnotation) {
      if(quantity.value === null){
      console.log("onQuantityValueChange", quantityName, this.currentQuantityTakeoffId);
      this.itemQuantitiesFacade.takeoffItemQuantitiesDetails$
        .pipe(take(1))
        .subscribe((takeoffQuantities) => {
          this.currentQuantityTakeoffId = takeoffQuantities[quantityName]?.quantityTakeoffId;
          this.itemQuantitiesFacade.quantityValueUpdated(quantityName ,{
            quantityTakeoffId: Guid.create().toString(),
            value: quantity.value,
          });
        });
      }
      else{
        this.itemQuantitiesFacade.quantityValueUpdated(quantityName ,{
          quantityTakeoffId: Guid.create().toString(),
          value: quantity.value,
        });
      }
    }

    if (this.hasAnnotation && quantity.value !== null) {
      this.setQuantityFieldAsReadOnly(quantityName, true);
    }
  }

  quantityFocusIn(event: any) {
    const quantityName = event.element.nativeElement.id;
    this.itemQuantitiesFacade.takeoffItemQuantitiesDetails$
    .pipe(take(1))
    .subscribe((takeoffQuantities) => {
      this.currentQuantityTakeoffId = takeoffQuantities[quantityName]?.quantityTakeoffId;
      console.log("focus in", takeoffQuantities, quantityName, this.currentQuantityTakeoffId);
    });

    if (!this.hasAnnotation) {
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
    console.log("onValueCleared", this.currentQuantityTakeoffId);
    if(this.currentQuantityTakeoffId){
      //this.setQuantityFieldAsReadOnly(quantityName, false);
      this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds([this.currentQuantityTakeoffId]);
    }

    // const quantityName = quantity.element.nativeElement.id;
    // this.itemQuantitiesFacade.takeoffItemQuantitiesDetails$
    //   .pipe(take(1))
    //   .subscribe((takeoffQuantities) => {
    //     this.currentQuantityTakeoffId = takeoffQuantities[quantityName]?.quantityTakeoffId;
    //     if(this.currentQuantityTakeoffId){
    //       this.setQuantityFieldAsReadOnly(quantityName, false);
    //       this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds([this.currentQuantityTakeoffId]);
    //       console.log("onValueCleared in", takeoffQuantities, quantityName, this.currentQuantityTakeoffId);
    //     }
    //   });
  }

}
