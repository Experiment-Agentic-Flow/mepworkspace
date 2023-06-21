import { Component, Input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';
import { ColumnNames } from '../takeoff-item-grid/configuration/takeoff-item-grid-config';
import { StateService } from '../../application-services/state.service';
import { DxNumberBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-add-takeoff-item-quantities',
  templateUrl: './add-takeoff-item-quantities.component.html',
  styleUrls: ['./add-takeoff-item-quantities.component.scss'],
})
export class AddTakeoffItemQuantitiesComponent implements OnInit {
  @ViewChildren(DxNumberBoxComponent) dxNumberBoxComponents: QueryList<DxNumberBoxComponent>;

  @Input() takeoffItemForm: FormGroup;
  @Input() isOpen: boolean;
  @Input() isFormSubmitted: boolean;
  @Input() selectedItemType: QuantityTakeoffItemType;

  isWindowItemType: boolean;
  takeoffQuantitiesExpanded = true;
  readonly takeoffQuantitiesForm = this.formBuilder.group({
    count: new FormControl<number>(null),
    width: new FormControl<number>(null),
    height: new FormControl<number>(null),
    perimeter: new FormControl<number>(null),
    elementSurfaceArea: new FormControl<number>(null),
  });
  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffItemQuantities';
  minCountValue = 0;
  currentAnnotationId: string = null;
  hasAnnotation = false;
  private unsubscribe$ = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private itemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private stateService: StateService,
  ) {}

  ngOnInit(): void {
    this.takeoffItemForm.addControl(this.formControlName, this.takeoffQuantitiesForm, this.withoutEmit);

    this.itemQuantitiesFacade.updateQuantityTakeoffCount$
    .pipe(
      filter(() => this.takeoffQuantitiesForm.controls.count.enabled),
     map((count) => (count.quantity.value >= this.minCountValue ? count.quantity.value : undefined)),
      takeUntil(this.unsubscribe$)
    )
    .subscribe((count) => {
      this.hasAnnotation = true;
      this.takeoffQuantitiesForm.controls.count.setValue(count);
    });

    this.itemQuantitiesFacade.updateQuantityTakeoffWidth$
    .pipe(
      filter(() => this.takeoffQuantitiesForm.controls.width.enabled),
      map((width) => (width.quantity.value >= this.minCountValue ? width.quantity.value : undefined)),
      takeUntil(this.unsubscribe$)
    )
    .subscribe((width) => {
      this.hasAnnotation = true;
      this.takeoffQuantitiesForm.controls.width.setValue(width);
    });

    this.itemQuantitiesFacade.updateQuantityTakeoffHeight$
    .pipe(
      filter(() => this.takeoffQuantitiesForm.controls.height.enabled),
      map((height) => (height.quantity.value >= this.minCountValue ? height.quantity.value : undefined)),
      takeUntil(this.unsubscribe$)
    )
    .subscribe((height) => {
      this.hasAnnotation = true;
      this.takeoffQuantitiesForm.controls.height.setValue(height);
    });

    this.itemQuantitiesFacade.updateQuantityTakeoffPerimeter$
    .pipe(
      filter(() => this.takeoffQuantitiesForm.controls.perimeter.enabled),
      map((perimeter) => (perimeter.quantity.value >= this.minCountValue ? perimeter.quantity.value : undefined)),
      takeUntil(this.unsubscribe$)
    )
    .subscribe((perimeter) => {
      this.hasAnnotation = true;
      this.takeoffQuantitiesForm.controls.perimeter.setValue(perimeter);
    });

    this.itemQuantitiesFacade.updateQuantityTakeoffElementSurfaceArea$
    .pipe(
      filter(() => this.takeoffQuantitiesForm.controls.elementSurfaceArea.enabled),
      map((elementSurfaceArea) => (elementSurfaceArea.quantity.value >= this.minCountValue ? elementSurfaceArea.quantity.value : undefined)),
      takeUntil(this.unsubscribe$)
    )
    .subscribe((elementSurfaceArea) => {
      this.hasAnnotation = true;
      this.takeoffQuantitiesForm.controls.elementSurfaceArea.setValue(elementSurfaceArea);
    });

    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((itemType) => {
        if (itemType) {
          this.isWindowItemType = itemType === QuantityTakeoffItemType.window;
          this.itemQuantitiesFacade.clearState();
          this.stateService.resetCurrentTakeoff();
        }
        this.takeoffQuantitiesForm.reset();
      });

      this.itemQuantitiesFacade.quantitiesResolved$.pipe(takeUntil(this.unsubscribe$)).subscribe((resolved) => {
        this.hasAnnotation = false;
      })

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
        filter(inActiveQuantityName => !!inActiveQuantityName),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantityName) => {
        this.setQuantityFieldAsReadOnly(quantityName, false);
        this.takeoffQuantitiesForm.controls[quantityName].setValue(null);
      })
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

  onCountChange(count: any) {
    this.itemQuantitiesFacade.countUpdated({ value: count.value, annotationId: this.hasAnnotation && count.value ? this.currentAnnotationId : null });

    if (this.hasAnnotation && count.value !== null) {
      this.setQuantityFieldAsReadOnly(ColumnNames.count, true);
    }
  }

  onWidthChange(width: any) {
    this.itemQuantitiesFacade.widthUpdated({ value: width.value, annotationId: this.hasAnnotation && width.value ? this.currentAnnotationId : null });

    if (this.hasAnnotation && width.value !== null) {
      this.setQuantityFieldAsReadOnly(ColumnNames.width, true);
     }
  }

  onHeightChange(height: any) {
    this.itemQuantitiesFacade.heightUpdated({ value: height.value, annotationId: this.hasAnnotation && height.value ? this.currentAnnotationId : null });

    if (this.hasAnnotation && height.value !== null) {
      this.setQuantityFieldAsReadOnly(ColumnNames.height, true);
    }
  }

  onPerimeterChange(perimeter: any) {
    this.itemQuantitiesFacade.perimeterUpdated({ value: perimeter.value, annotationId: this.hasAnnotation && perimeter.value ? this.currentAnnotationId : null });

    if (this.hasAnnotation && perimeter.value !== null) {
      this.setQuantityFieldAsReadOnly(ColumnNames.perimeter, true);
    }
  }

  onElementSurfaceAreaChange(elementSurfaceArea: any) {
    this.itemQuantitiesFacade.elementSurfaceAreaUpdated({ value: elementSurfaceArea.value, annotationId: this.hasAnnotation && elementSurfaceArea.value ? this.currentAnnotationId : null });

    if (this.hasAnnotation && elementSurfaceArea.value !== null) {
      this.setQuantityFieldAsReadOnly(ColumnNames.elementSurfaceArea, true);
    }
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
    this.dxNumberBoxComponents.forEach((comp) => {
      if (comp['element'].nativeElement.id === quantityName) {
        comp.readOnly = isReadOnly;
      }
    });
  }

  getAnnotationTypeByQuantity(quantityName: string): string {
    switch (quantityName) {
      case ColumnNames.count:
        return 'count';

      case ColumnNames.width:
      case ColumnNames.height:
        return 'length';

      case ColumnNames.perimeter:
      case ColumnNames.elementSurfaceArea:
        return 'area';
    }
  }
}
