import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { takeUntil } from 'rxjs/operators';
import { ItemType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-add-takeoff-item-details',
  templateUrl: './add-takeoff-item-details.component.html',
  styleUrls: ['./add-takeoff-item-details.component.scss'],
  standalone: false
})
export class AddTakeoffItemDetailsComponent implements OnInit, OnDestroy {
  @ViewChild('itemDetails') itemDetails;

  @Input() takeoffItemForm: FormGroup;
  @Input() showBusy = false;
  @Input() isOpen: boolean;
  @Input() isFormSubmitted: boolean;
  @Input() isAddTakeoffElement: boolean;
  @Input('selectedTakeoffItem') set setDetails(takeoffItem: QuantityTakeoffItem) {
    this.setTakeoffElementDetails(takeoffItem);
  }

  descriptionChanged = new EventEmitter<string>();
  itemTypeChanged = new EventEmitter<string>();

  dataSource: DataSource;
  itemTypes: ItemType[];
  descriptionRequiredError = false;
  itemTypeRequiredError = false;

  readonly itemDetailsForm = this.formBuilder.group({
    description: new FormControl<string>(null, [this.whitespaceValidator]),
    itemType: new FormControl<string>(null, [Validators.required]),
  });

  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffItemDetails';

  private unsubscribe = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade
  ) {
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
  }

  ngOnInit() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.itemTypes,
      }),
    });
    this.takeoffItemForm.addControl(this.formControlName, this.itemDetailsForm, this.withoutEmit);

    if (!this.isAddTakeoffElement) {
      // Clear previous item details
      this.quantityTakeoffItemDetailsFacade.clearItemDetails();
    }

    this.quantityTakeoffItemQuantitiesFacade.quantitiesResolved$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.disableItemType();
    });

    this.quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((takeoffQuantities) => {
        const quantitiesWithAnnotation = Object.values(takeoffQuantities).filter(
          (value) => value && typeof value === 'object' && value.hasOwnProperty('annotationId') && value['annotationId']
        );
        if (quantitiesWithAnnotation.length === 0 && !this.isAddTakeoffElement) {
          this.enableItemType();
        }
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  public get description() {
    return this.itemDetailsForm.get('description') || null;
  }

  public get itemType() {
    return this.itemDetailsForm.get('itemType') || null;
  }

  onDescriptionChange(description: string) {
    this.quantityTakeoffItemDetailsFacade.descriptionUpdated(description);
    this.descriptionChanged.emit(description);
  }

  onItemTypeChange(itemType: string) {
    this.quantityTakeoffItemDetailsFacade.itemTypeUpdated(itemType);
    this.itemTypeChanged.emit(itemType);
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  setTakeoffElementDetails(takeoffItem: QuantityTakeoffItem) {
    if (this.isAddTakeoffElement && takeoffItem) {
      this.setDescription(takeoffItem);
      this.setItemType(takeoffItem);
      this.quantityTakeoffItemDetailsFacade.updateParentId(takeoffItem.id);
    }
  }

  private setDescription(takeoffItem: QuantityTakeoffItem) {
    let count = +takeoffItem?.count?.value + 1 || 1;
    let description = takeoffItem.itemDescription + ' (' + count + ')';
    this.itemDetailsForm.controls.description.setValue(description);
    this.onDescriptionChange(description);
  }

  private setItemType(takeoffItem: QuantityTakeoffItem) {
    let itemType = this.itemTypes.find((type) => type.id === takeoffItem.itemType).id;
    this.itemDetailsForm.controls.itemType.setValue(itemType);
    this.onItemTypeChange(itemType);
    this.disableItemType();
  }

  private disableItemType() {
    if (this.itemDetailsForm.controls.itemType.enabled) {
      this.itemDetailsForm.controls.itemType.disable();
    }
  }

  private enableItemType() {
    if (this.itemDetailsForm.controls.itemType.disabled) {
      this.itemDetailsForm.controls.itemType.enable();
    }
  }
}
