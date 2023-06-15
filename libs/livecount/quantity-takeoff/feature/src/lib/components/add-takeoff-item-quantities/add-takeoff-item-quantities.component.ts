import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-add-takeoff-item-quantities',
  templateUrl: './add-takeoff-item-quantities.component.html',
  styleUrls: ['./add-takeoff-item-quantities.component.scss'],
})
export class AddTakeoffItemQuantitiesComponent implements OnInit {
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

  private unsubscribe$ = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private itemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade
  ) {}

  ngOnInit(): void {
    this.takeoffItemForm.addControl(this.formControlName, this.takeoffQuantitiesForm, this.withoutEmit);

    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((itemType) => {
        if (itemType) {
          this.isWindowItemType = itemType === QuantityTakeoffItemType.window;
          this.takeoffQuantitiesForm.reset();
          this.itemQuantitiesFacade.clearState();
        }
      });
  }

  public get count() {
    return this.takeoffQuantitiesForm.get('count').value || null;
  }

  public get width() {
    return this.takeoffQuantitiesForm.get('width').value || null;
  }

  public get height() {
    return this.takeoffQuantitiesForm.get('height').value || null;
  }

  public get perimeter() {
    return this.takeoffQuantitiesForm.get('perimeter').value || null;
  }

  public get elementSurfaceArea() {
    return this.takeoffQuantitiesForm.get('elementSurfaceArea').value || null;
  }

  expandOrCollapseTakeoffQuantities() {
    this.takeoffQuantitiesExpanded = !this.takeoffQuantitiesExpanded;
  }

  onCountChange(count: any) {
    this.itemQuantitiesFacade.countUpdated({ value: count.value });
  }

  onWidthChange(width: any) {
    this.itemQuantitiesFacade.widthUpdated({ value: width.value });
  }

  onHeightChange(height: any) {
    this.itemQuantitiesFacade.heightUpdated({ value: height.value });
  }

  onPerimeterChange(perimeter: any) {
    this.itemQuantitiesFacade.perimeterUpdated({ value: perimeter.value });
  }

  onElementSurfaceAreaChange(elementSurfaceArea: any) {
    this.itemQuantitiesFacade.elementSurfaceAreaUpdated({ value: elementSurfaceArea.value });
  }
}
