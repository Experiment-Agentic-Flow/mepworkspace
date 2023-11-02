import { Component, Input, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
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
import { FormlyFieldConfig, FormlyFormOptions } from '@ngx-formly/core';
import { ColumnNames } from '../../assets/default-data/grid-column-names';
import { TranslocoService } from '@ngneat/transloco';
import { ItemTypesQuantitiesMapping } from '../../assets/default-data/item-types-quantities-mapping';
import { QuantitiesAnnotationTypeMapping } from '../../assets/default-data/quantities-annotation-type-mapping';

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
  readonly takeoffQuantitiesForm = new FormGroup({});
  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffItemQuantities';
  minCountValue = 0;
  currentAnnotationId: string = null;
  currentQuantityTakeoffId: string = null;
  hasAnnotation = false;
  private unsubscribe$ = new Subject();
  fields: FormlyFieldConfig[] = [];
  addQuantitiesFormModel: any = {};

  constructor(
    private canvasManager: CanvasManager,
    private formBuilder: FormBuilder,
    private itemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private itemTypesQuantitiesMapping: ItemTypesQuantitiesMapping,
    private quantitiesAnnotationTypeMapping: QuantitiesAnnotationTypeMapping
  ) { }

  ngOnInit(): void {
    this.takeoffItemForm.addControl(this.formControlName, this.takeoffQuantitiesForm, this.withoutEmit);

    this.itemQuantitiesFacade.updateTakeoffQuantitiesInfo$
      .pipe(
        filter(() => this.takeoffQuantitiesForm.controls[ColumnNames.count].enabled),
        map((quantityInfo) => (quantityInfo.quantity.value >= this.minCountValue ? quantityInfo : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantityInfo) => {
        console.log("add takeoff quantity - updateTakeoffQuantitiesInfo", quantityInfo);
        this.hasAnnotation = true;
        this.currentQuantityTakeoffId = quantityInfo.quantity.quantityTakeoffId;
        this.takeoffQuantitiesForm.controls[quantityInfo.quantityName].setValue(quantityInfo.quantity.value);
        this.onQuantityValueChange(quantityInfo.quantity, quantityInfo.quantityName);
      });

    // this.itemQuantitiesFacade.updateQuantityTakeoffCount$
    //   .pipe(
    //     filter(() => this.takeoffQuantitiesForm.controls[ColumnNames.count].enabled),
    //     map((count) => (count.quantity.value >= this.minCountValue ? count.quantity : undefined)),
    //     takeUntil(this.unsubscribe$)
    //   )
    //   .subscribe((count) => {
    //     this.hasAnnotation = true;
    //     this.currentQuantityTakeoffId = count.quantityTakeoffId;
    //     this.takeoffQuantitiesForm.controls[ColumnNames.count].setValue(count.value);
    //     this.onQuantityValueChange(count, ColumnNames.count);
    //   });

    // this.itemQuantitiesFacade.updateQuantityTakeoffWidth$
    //   .pipe(
    //     filter(() => this.takeoffQuantitiesForm.controls[ColumnNames.width].enabled),
    //     map((width) => (width.quantity.value >= this.minCountValue ? width.quantity : undefined)),
    //     takeUntil(this.unsubscribe$)
    //   )
    //   .subscribe((width) => {
    //     this.hasAnnotation = true;
    //     this.currentQuantityTakeoffId = width.quantityTakeoffId;
    //     this.takeoffQuantitiesForm.controls[ColumnNames.width].setValue(width.value);
    //     this.onQuantityValueChange(width, ColumnNames.width);

    //   });

    // this.itemQuantitiesFacade.updateQuantityTakeoffHeight$
    //   .pipe(
    //     filter(() => this.takeoffQuantitiesForm.controls[ColumnNames.height].enabled),
    //     map((height) => (height.quantity.value >= this.minCountValue ? height.quantity : undefined)),
    //     takeUntil(this.unsubscribe$)
    //   )
    //   .subscribe((height) => {
    //     this.hasAnnotation = true;
    //     this.currentQuantityTakeoffId = height.quantityTakeoffId;
    //     this.takeoffQuantitiesForm.controls[ColumnNames.height].setValue(height.value);
    //     this.onQuantityValueChange(height, ColumnNames.height);
    //   });

    // this.itemQuantitiesFacade.updateQuantityTakeoffPerimeter$
    //   .pipe(
    //     filter((perimeter) => perimeter && this.takeoffQuantitiesForm.controls[ColumnNames.perimeter].enabled),
    //     map((perimeter) => (perimeter.quantity.value >= this.minCountValue ? perimeter.quantity : undefined)),
    //     takeUntil(this.unsubscribe$)
    //   )
    //   .subscribe((perimeter) => {
    //     this.hasAnnotation = true;
    //     this.currentQuantityTakeoffId = perimeter.quantityTakeoffId;
    //     this.takeoffQuantitiesForm.controls[ColumnNames.perimeter].setValue(perimeter.value);
    //     this.onQuantityValueChange(perimeter, ColumnNames.perimeter);
    //   });

    // this.itemQuantitiesFacade.updateQuantityTakeoffElementSurfaceArea$
    //   .pipe(
    //     filter(
    //       (elementSurfaceArea) => elementSurfaceArea && this.takeoffQuantitiesForm.controls[ColumnNames.elementSurfaceArea].enabled
    //     ),
    //     map((elementSurfaceArea) => (elementSurfaceArea.quantity.value >= this.minCountValue ? elementSurfaceArea.quantity : undefined)),
    //     takeUntil(this.unsubscribe$)
    //   )
    //   .subscribe((elementSurfaceArea) => {
    //     this.hasAnnotation = true;

    //     this.currentQuantityTakeoffId = elementSurfaceArea.quantityTakeoffId;
    //     this.takeoffQuantitiesForm.controls[ColumnNames.elementSurfaceArea].setValue(elementSurfaceArea.value);
    //     this.onQuantityValueChange(elementSurfaceArea, ColumnNames.elementSurfaceArea);
    //   });

    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((itemType) => {
        if (itemType) {
          console.log("item type", itemType);
          this.fields = [];
          let applicableQuantities = this.itemTypesQuantitiesMapping[itemType];
          this.setupItemTypeConfig(applicableQuantities);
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

    if (quantity.value === null) {
      this.itemQuantitiesFacade.takeoffItemQuantitiesDetails$
        .pipe(take(1))
        .subscribe((takeoffQuantities) => {
          this.currentQuantityTakeoffId = takeoffQuantities[quantityName]?.quantityTakeoffId;
          this.currentAnnotationId = takeoffQuantities[quantityName]?.annotationId;
          quantityValue = {
            quantityTakeoffId: Guid.create().toString(),
            value: quantity.value,
          }
          //this.setQuantityFieldAsReadOnly(quantityName, false);
        });
    }
    if (!this.hasAnnotation && quantity.value !== null) {
      quantityValue = {
        quantityTakeoffId: Guid.create().toString(),
        value: quantity.value,
      };
    }

    if (this.hasAnnotation && quantity.value !== null) {
      quantityValue = {
        quantityTakeoffId: this.currentQuantityTakeoffId,
        value: quantity.value,
        annotationId: quantity.annotationId
      };
      if (quantityName === ColumnNames.count || quantityName === ColumnNames.width || quantityName === ColumnNames.height) {
        quantityValue.annotationId = this.hasAnnotation && quantity.value ? this.currentAnnotationId : null;
      }

      //this.setQuantityFieldAsReadOnly(quantityName, true);
    }
    this.itemQuantitiesFacade.quantityValueUpdated(quantityName, quantityValue);
  }

  quantityFocusIn(event: any, key: string) {
    if (!event.readOnly) {
      this.hasAnnotation = false;

      const quantityName = key;
      const annotationType = this.getAnnotationTypeByQuantity(quantityName);
      this.itemQuantitiesFacade.setActiveQuantity(quantityName, annotationType);
    }
  }

  private setQuantityFieldAsReadOnly(quantityName: string, isReadOnly: boolean) {
    if(this.takeoffQuantitiesForm.controls[quantityName]?.disabled){
      this.takeoffQuantitiesForm.controls[quantityName].disabled = isReadOnly;
    }
  }

  getAnnotationTypeByQuantity(quantityName: string): QuantityAnnotationType {
    switch (quantityName) {
      case ColumnNames.count:
      case ColumnNames.holeCount:
        return QuantityAnnotationType.count;

      case ColumnNames.width:
      case ColumnNames.height:
      case ColumnNames.length:
      case ColumnNames.verticalMullions:
      case ColumnNames.horizontalMullions:
        return QuantityAnnotationType.length;

      case ColumnNames.perimeter:
      case ColumnNames.elementSurfaceArea:
      case ColumnNames.netVolume:
      case ColumnNames.grossVolume:
      case ColumnNames.bottomSurfaceArea:
      case ColumnNames.edgePerimeter:
      case ColumnNames.edgeSurfaceArea:
      case ColumnNames.endsSurfaceArea:
      case ColumnNames.floorSurfaceArea:
      case ColumnNames.holePerimeter:
      case ColumnNames.holeSurfaceArea:
      case ColumnNames.netBottomSurfaceArea:
      case ColumnNames.netOppositeReferenceSideSurfaceArea:
      case ColumnNames.netReferenceSideSurfaceArea:
      case ColumnNames.netTopSurfaceArea:
      case ColumnNames.oppositeReferenceSideOpeningSurfaceArea:
      case ColumnNames.oppositeReferenceSideSurfaceArea:
      case ColumnNames.referenceSideOpeningSurfaceArea:
      case ColumnNames.referenceSideSurfaceArea:
      case ColumnNames.sideSurfaceArea:
      case ColumnNames.surfaceArea:
      case ColumnNames.topSurfaceArea:
      case ColumnNames.treadSurfaceArea:
      case ColumnNames.verticalSurfaceArea:
        return QuantityAnnotationType.area;
    }
  }

  onValueCleared(quantityName: any) {
    this.takeoffQuantitiesForm.controls[quantityName].reset();
    if (this.currentQuantityTakeoffId && this.currentAnnotationId) {
      this.setQuantityFieldAsReadOnly(quantityName, false);
      this.itemQuantitiesFacade.quantityValueCleared(quantityName);
      this.itemQuantitiesFacade.clearCommittedAnnotationGroup(this.currentAnnotationId);
      this.canvasManager.hideAnnotationsByTakeoffIdsOnCanvas([this.currentQuantityTakeoffId]);
      this.quantityFocusIn(quantity);
    }
  }

  setupItemTypeConfig(applicableQuantities: ColumnNames[]) {
    console.log("app quantities", applicableQuantities)
    let formGroup = [];
    let subGroup = [];
    applicableQuantities.forEach(quantity => {
      if (((applicableQuantities.includes(ColumnNames.width ) && applicableQuantities.includes(ColumnNames.height)) && (quantity === ColumnNames.width || quantity === ColumnNames.height)) ||
      (applicableQuantities.includes(ColumnNames.netVolume ) && applicableQuantities.includes(ColumnNames.grossVolume) && (quantity === ColumnNames.netVolume || quantity === ColumnNames.grossVolume))) {
        subGroup.push(this.generateFormConfig(quantity," formly-field-width"));
      }
      else {
        if (subGroup && subGroup.length > 0) {
          formGroup.push({
            fieldGroupClassName: 'field-group',
            fieldGroup: [...subGroup]
          });
          subGroup = [];
        }
        formGroup.push(this.generateFormConfig(quantity));
      }
    });
    this.fields.push({
      fieldGroup: [...formGroup]
    });
  }

  generateFormConfig(quantity: string, className?: string): FormlyFieldConfig{
    return {
          key: quantity,
          type: 'customNumberInput',
          className: className? className: "",
          props: {
            id: quantity,
            type: 'number',
            label: this.translocoService.translate(`quantityTakeoffFeature.addTakeoff.addTakeoffPanel.takeoffQuantities.${quantity}`),
            height: "32px",
            min: 1,
            required: false,
            numberFormat: '#,##0.##',
            alwaysShowClearButton: true,
            change: (field: FormlyFieldConfig, key: any) => {
              console.log("change", field, key, this.addQuantitiesFormModel);
              this.onQuantityValueChange(field, key);
            },
            focus: (event, key) => {
              console.log("focus", event);
              this.quantityFocusIn(event, key);
            },
            onValueCleared:(key)=>{
              this.onValueCleared(key);
            }
          },
          modelOptions:{
            updateOn: 'change'
          },
    };
  }

}
