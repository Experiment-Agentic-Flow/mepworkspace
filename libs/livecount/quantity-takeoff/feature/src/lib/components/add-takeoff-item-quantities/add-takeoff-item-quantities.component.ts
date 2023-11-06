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
        console.log("currentAnnotation$", this.currentAnnotationId?.toString());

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

    if (!quantity.value) {
      this.itemQuantitiesFacade.takeoffItemQuantitiesDetails$
        .pipe(take(1))
        .subscribe((takeoffQuantities) => {
          this.currentQuantityTakeoffId = takeoffQuantities[quantityName]?.quantityTakeoffId;
          this.currentAnnotationId = takeoffQuantities[quantityName]?.annotationId;
          console.log("value change 1", this.currentAnnotationId?.toString());
          quantityValue = {
            quantityTakeoffId: Guid.create().toString(),
            value: quantity.value ?? null,
          }
          this.setQuantityFieldAsReadOnly(quantityName, false);
        });
    }
    if (!this.hasAnnotation && quantity.value) {
      quantityValue = {
        quantityTakeoffId: Guid.create().toString(),
        value: quantity.value,
      };
    }

    if (this.hasAnnotation && quantity.value) {
      quantityValue = {
        quantityTakeoffId: this.currentQuantityTakeoffId,
        value: quantity.value,
        annotationId: quantity.annotationId
      };
      if (quantityName === ColumnNames.count || quantityName === ColumnNames.width || quantityName === ColumnNames.height) {
        quantityValue.annotationId = this.hasAnnotation && quantity.value ? this.currentAnnotationId : null;
      }

      this.setQuantityFieldAsReadOnly(quantityName, true);
    }
    this.itemQuantitiesFacade.quantityValueUpdated(quantityName, quantityValue);
  }

  quantityFocusIn(event: any, key: string) {
    if (!event?.readOnly) {
      this.hasAnnotation = false;

      const quantityName = key;
      const annotationType = this.getAnnotationTypeByQuantity(quantityName);
      this.itemQuantitiesFacade.setActiveQuantity(quantityName, annotationType);
    }
  }

  private setQuantityFieldAsReadOnly(quantityName: string, isReadOnly: boolean) {
    if(isReadOnly){
      this.takeoffQuantitiesForm.controls[quantityName]?.disable();
    }
    else{
      this.takeoffQuantitiesForm.controls[quantityName]?.enable();
    }

  }

  getAnnotationTypeByQuantity(quantityName: string): QuantityAnnotationType {
    if (this.quantitiesAnnotationTypeMapping.countTypeQuantities.includes(ColumnNames[quantityName])) {
      return QuantityAnnotationType.count;
    }
    else if (this.quantitiesAnnotationTypeMapping.lengthTypeQuantities.includes(ColumnNames[quantityName])) {
      return QuantityAnnotationType.length;
    }
    else if (this.quantitiesAnnotationTypeMapping.areaTypeQuantities.includes(ColumnNames[quantityName])) {
      return QuantityAnnotationType.area;
    }

    // switch (quantityName) {
    //   case ColumnNames.count:
    //   case ColumnNames.holeCount:
    //     return QuantityAnnotationType.count;

    //   case ColumnNames.width:
    //   case ColumnNames.height:
    //   case ColumnNames.length:
    //   case ColumnNames.verticalMullions:
    //   case ColumnNames.horizontalMullions:
    //     return QuantityAnnotationType.length;

    //   case ColumnNames.perimeter:
    //   case ColumnNames.elementSurfaceArea:
    //   case ColumnNames.netVolume:
    //   case ColumnNames.grossVolume:
    //   case ColumnNames.bottomSurfaceArea:
    //   case ColumnNames.edgePerimeter:
    //   case ColumnNames.edgeSurfaceArea:
    //   case ColumnNames.endsSurfaceArea:
    //   case ColumnNames.floorSurfaceArea:
    //   case ColumnNames.holePerimeter:
    //   case ColumnNames.holeSurfaceArea:
    //   case ColumnNames.netBottomSurfaceArea:
    //   case ColumnNames.netOppositeReferenceSideSurfaceArea:
    //   case ColumnNames.netReferenceSideSurfaceArea:
    //   case ColumnNames.netTopSurfaceArea:
    //   case ColumnNames.oppositeReferenceSideOpeningSurfaceArea:
    //   case ColumnNames.oppositeReferenceSideSurfaceArea:
    //   case ColumnNames.referenceSideOpeningSurfaceArea:
    //   case ColumnNames.referenceSideSurfaceArea:
    //   case ColumnNames.sideSurfaceArea:
    //   case ColumnNames.surfaceArea:
    //   case ColumnNames.topSurfaceArea:
    //   case ColumnNames.treadSurfaceArea:
    //   case ColumnNames.verticalSurfaceArea:
    //     return QuantityAnnotationType.area;
    // }
  }

  onValueCleared(event: any, quantityName: any) {
    this.takeoffQuantitiesForm.controls[quantityName].reset();
    if (this.currentQuantityTakeoffId && this.currentAnnotationId) {
      this.setQuantityFieldAsReadOnly(quantityName, false);
      this.itemQuantitiesFacade.quantityValueCleared(quantityName);
      this.itemQuantitiesFacade.clearCommittedAnnotationGroup(this.currentAnnotationId);
      this.canvasManager.hideAnnotationsByTakeoffIdsOnCanvas([this.currentQuantityTakeoffId]);
      this.quantityFocusIn(event, quantityName);
    }
  }

  setupItemTypeConfig(applicableQuantities: ColumnNames[]) {
    let formGroup = [];
    let subGroup = [];
    applicableQuantities.forEach(quantity => {
      if (subGroup && subGroup.length == 2) {
        formGroup.push({
          fieldGroupClassName: 'field-group',
          fieldGroup: [...subGroup]
        });
        subGroup = [];
      }
      if (((applicableQuantities.includes(ColumnNames.width) && applicableQuantities.includes(ColumnNames.height)) && (quantity === ColumnNames.width || quantity === ColumnNames.height)) ||
        (applicableQuantities.includes(ColumnNames.netVolume) && applicableQuantities.includes(ColumnNames.grossVolume)) && (quantity === ColumnNames.netVolume || quantity === ColumnNames.grossVolume) ||
        (applicableQuantities.includes(ColumnNames.perimeter) && applicableQuantities.includes(ColumnNames.edgePerimeter)) && (quantity === ColumnNames.perimeter || quantity === ColumnNames.edgePerimeter) ||
        (applicableQuantities.includes(ColumnNames.netBottomSurfaceArea) && applicableQuantities.includes(ColumnNames.netTopSurfaceArea)) && (quantity === ColumnNames.netBottomSurfaceArea || quantity === ColumnNames.netTopSurfaceArea) ||
        (applicableQuantities.includes(ColumnNames.holeCount) && applicableQuantities.includes(ColumnNames.holePerimeter)) && (quantity === ColumnNames.holeCount || quantity === ColumnNames.holePerimeter)) {
        subGroup.push(this.generateFormConfig(quantity));
      }
      else {
        formGroup.push(this.generateFormConfig(quantity));
      }
    });
    this.fields.push({
      fieldGroup: [...formGroup]
    });
  }

  generateFormConfig(quantity: string): FormlyFieldConfig{
    return {
          key: quantity,
          type: 'customNumberInput',
          props: {
            id: quantity,
            type: 'number',
            label: this.translocoService.translate(`quantityTakeoffFeature.addTakeoff.addTakeoffPanel.takeoffQuantities.${quantity}`),
            height: "32px",
            min: 0,
            max: 99999999999999,
            required: false,
            numberFormat: '#,##0.##',
            alwaysShowClearButton: true,
            // expressions: {
            //   'props.disabled': (field: FormlyFieldConfig) => {
            //     console.log("expressions---", field, quantity);
            //     this.isReadOnlyQuantity(field.model, quantity)
            //   } 
            // },
            change: (field: FormlyFieldConfig, key) => {
              console.log("change", field, key, this.addQuantitiesFormModel);
              if (!(key instanceof CustomEvent)) {
                this.onQuantityValueChange(field, key);
              }
            },
            focus: (event, key) => {
              console.log("focus", event);
              this.quantityFocusIn(event, key);
            },
            onValueCleared:(event, key)=>{
              this.onValueCleared(event, key);
            },
            
          },
    };
  }

  // isReadOnlyQuantity(model, quantityName){
  //   let quantity =  model[quantityName];
  //   console.log("isReadOnlyQuantity", model, quantityName, quantity, quantity && typeof quantity === 'object' && quantity.hasOwnProperty('annotationId') && quantity['annotationId']);
  //   return quantity && typeof quantity === 'object' && quantity.hasOwnProperty('annotationId') && quantity['annotationId'];
  // }
}
