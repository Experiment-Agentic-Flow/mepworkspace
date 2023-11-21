import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { Guid } from 'guid-typescript';
import { Subject } from 'rxjs';
import { distinctUntilChanged, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { FormlyFieldConfig} from '@ngx-formly/core';
import { QuantityNames } from '../../assets/default-data/quantity-names';
import { TranslocoService } from '@ngneat/transloco';
import { ItemTypesQuantitiesMapping } from '../../assets/default-data/item-types-quantities-mapping';
import { QuantitiesAnnotationTypeMapping } from '../../assets/default-data/quantities-annotation-type-mapping';

@Component({
  selector: 'mep-add-takeoff-item-quantities',
  templateUrl: './add-takeoff-item-quantities.component.html',
  styleUrls: ['./add-takeoff-item-quantities.component.scss'],
})
export class AddTakeoffItemQuantitiesComponent implements OnInit, OnDestroy {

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
  private unsubscribe$ = new Subject<void>();
  fields: FormlyFieldConfig[] = [];
  addQuantitiesFormModel: any = {};

  constructor(
    private canvasManager: CanvasManager,
    private itemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private itemTypesQuantitiesMapping: ItemTypesQuantitiesMapping,
    private quantitiesAnnotationTypeMapping: QuantitiesAnnotationTypeMapping
  ) { }

  ngOnInit(): void {
    this.takeoffItemForm.addControl(this.formControlName, this.takeoffQuantitiesForm, this.withoutEmit);

    this.itemQuantitiesFacade.updateTakeoffQuantity$
      .pipe(
        map((quantityInfo) => (quantityInfo.quantity.value >= this.minCountValue ? quantityInfo : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantityInfo) => {
        if (this.takeoffQuantitiesForm.controls[quantityInfo.quantityName].enabled) {
          this.hasAnnotation = true;
          this.currentQuantityTakeoffId = quantityInfo.quantity.quantityTakeoffId;
          this.takeoffQuantitiesForm.controls[quantityInfo.quantityName].setValue(quantityInfo.quantity.value);
          this.onQuantityValueChange(quantityInfo.quantity, quantityInfo.quantityName);
        }
      });

    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((itemType) => {
        if (itemType) {
          this.fields = [];
          let applicableQuantities = this.itemTypesQuantitiesMapping[itemType];
          this.setupItemTypeConfig(applicableQuantities);
          this.itemQuantitiesFacade.clearState();
          this.canvasManager.cancelRun(true);
        }
        this.takeoffQuantitiesForm.reset();
      });

    this.itemQuantitiesFacade.quantitiesResolved$
      .pipe(withLatestFrom(this.itemQuantitiesFacade.activeQuantityChanged$), takeUntil(this.unsubscribe$))
      .subscribe(([resolved, activeQuantity]) => {
        this.hasAnnotation = false;
        this.setQuantityFieldAsReadOnly(activeQuantity.name, true);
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
      if (this.quantitiesAnnotationTypeMapping.countTypeQuantities.includes(QuantityNames[quantityName]) || this.quantitiesAnnotationTypeMapping.lengthTypeQuantities.includes(QuantityNames[quantityName])) {
        quantityValue.annotationId = this.hasAnnotation && quantity.value ? this.currentAnnotationId : null;
      }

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
    if (this.quantitiesAnnotationTypeMapping.countTypeQuantities.includes(QuantityNames[quantityName])) {
      return QuantityAnnotationType.count;
    }
    else if (this.quantitiesAnnotationTypeMapping.lengthTypeQuantities.includes(QuantityNames[quantityName])) {
      return QuantityAnnotationType.length;
    }
    else if (this.quantitiesAnnotationTypeMapping.areaTypeQuantities.includes(QuantityNames[quantityName]) || this.quantitiesAnnotationTypeMapping.perimeterTypesQuantities.includes(QuantityNames[quantityName])) {
      return QuantityAnnotationType.area;
    }
  }

  onValueCleared(event: any, quantityName: any) {
    this.takeoffQuantitiesForm.controls[quantityName]?.reset();
    if (this.currentQuantityTakeoffId && this.currentAnnotationId) {
      this.setQuantityFieldAsReadOnly(quantityName, false);
      this.itemQuantitiesFacade.quantityValueCleared(quantityName);
      this.itemQuantitiesFacade.clearCommittedAnnotationGroup(this.currentAnnotationId);
      this.canvasManager.hideAnnotationsByTakeoffIdsOnCanvas([this.currentQuantityTakeoffId]);
      this.quantityFocusIn(event, quantityName);
    }
  }

  setupItemTypeConfig(applicableQuantities: QuantityNames[]) {
    let formGroup = [];
    let subGroup = [];
    applicableQuantities.forEach(quantity => {
      if (
        (applicableQuantities.includes(QuantityNames.width) &&
          applicableQuantities.includes(QuantityNames.height) &&
          (quantity === QuantityNames.width || quantity === QuantityNames.height)) ||
        (applicableQuantities.includes(QuantityNames.netVolume) &&
          applicableQuantities.includes(QuantityNames.grossVolume) &&
          (quantity === QuantityNames.netVolume || quantity === QuantityNames.grossVolume)) ||
        (applicableQuantities.includes(QuantityNames.bottomSurfaceArea) &&
          applicableQuantities.includes(QuantityNames.topSurfaceArea) &&
          (quantity === QuantityNames.bottomSurfaceArea || quantity === QuantityNames.topSurfaceArea)) ||
        (applicableQuantities.includes(QuantityNames.perimeter) &&
          applicableQuantities.includes(QuantityNames.edgePerimeter) &&
          (quantity === QuantityNames.perimeter || quantity === QuantityNames.edgePerimeter)) ||
        (applicableQuantities.includes(QuantityNames.netBottomSurfaceArea) &&
          applicableQuantities.includes(QuantityNames.netTopSurfaceArea) &&
          (quantity === QuantityNames.netBottomSurfaceArea || quantity === QuantityNames.netTopSurfaceArea)) ||
        (applicableQuantities.includes(QuantityNames.holePerimeter) &&
          applicableQuantities.includes(QuantityNames.holeSurfaceArea) &&
          (quantity === QuantityNames.holePerimeter || quantity === QuantityNames.holeSurfaceArea))
      ) {
        subGroup.push(this.generateFormConfig(quantity));
      } else {
        formGroup.push(this.generateFormConfig(quantity));
      }
      if (subGroup && subGroup.length == 2) {
        formGroup.push({
          fieldGroupClassName: 'field-group',
          fieldGroup: [...subGroup],
        });
        subGroup = [];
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
            change: (field: FormlyFieldConfig, key) => {
              if (!(key instanceof CustomEvent)) {
                this.onQuantityValueChange(field, key);
              }
            },
            focus: (event, key) => {
              this.quantityFocusIn(event, key);
            },
            onValueCleared:(event, key)=>{
              this.onValueCleared(event, key);
            },
            
          },
    };
  }
}
