import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { QuantityTakeoffItemDetailsFacade, QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';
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
  @Input() isWindowItemType: boolean;

  takeoffQuantitiesExpanded = true;
  readonly takeoffQuantitiesForm = this.formBuilder.group(
    {
      count: new FormControl<number>(null, [Validators.required]),
      width: new FormControl<number>(null,  [Validators.required]),
      height: new FormControl<number>(null,  [Validators.required]),
      perimeter: new FormControl<number>(null,  [Validators.required]),
      elementSurfaceArea: new FormControl<number>(null,  [Validators.required])
    }
  );
  private unsubscribe$ = new Subject();
  
  constructor( private formBuilder: FormBuilder, private itemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,) {  }

  ngOnInit(): void {
    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$.pipe(takeUntil(this.unsubscribe$)).subscribe((itemType) => {
      this.takeoffQuantitiesForm.reset();
      this.itemQuantitiesFacade.clearState();
    });
  }

  public get count() {
    return this.takeoffItemForm.get('count') || null;
  }

  public get width() {
    return this.takeoffItemForm.get('width') || null;
  }

  public get height() {
    return this.takeoffItemForm.get('height') || null;
  }

  public get perimeter() {
    return this.takeoffItemForm.get('perimeter') || null;
  }

  public get elementSurfaceArea() {
    return this.takeoffItemForm.get('elementSurfaceArea') || null;
  }

  expandOrCollapseTakeoffQuantities(){
    this.takeoffQuantitiesExpanded = !this.takeoffQuantitiesExpanded;
  }

  onCountChange(count){
    this.itemQuantitiesFacade.countUpdated(count.value);
  }

  onWidthChange(width){
    this.itemQuantitiesFacade.widthUpdated(width.value);
  }

  onHeightChange(height){
    this.itemQuantitiesFacade.heightUpdated(height.value);

  }

  onPerimeterChange(perimeter){
    this.itemQuantitiesFacade.perimeterUpdated(perimeter.value);
  }

  onElementSurfaceAreaChange(elementSurfaceArea){
    this.itemQuantitiesFacade.elementSurfaceAreaUpdated(elementSurfaceArea.value);
  }
}
