import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { QuantityTakeoffItemDetailsFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-add-takeoff-item-details',
  templateUrl: './add-takeoff-item-details.component.html',
  styleUrls: ['./add-takeoff-item-details.component.scss'],
})
export class AddTakeoffItemDetailsComponent implements OnInit, OnDestroy {
  @ViewChild('itemDetails') itemDetails;

  @Input() takeoffItemForm: FormGroup;
  @Input() showBusy = false;
  @Input() isOpen: boolean;
  @Input() isFormSubmitted: boolean;

  descriptionChanged = new EventEmitter<string>();
  itemTypeChanged = new EventEmitter<QuantityTakeoffItemType>();

  dataSource: DataSource;
  selectedItemType: QuantityTakeoffItemType;
  itemTypes: { id: string; name: QuantityTakeoffItemType }[];
  isItemDescriptionUniqueError = false;
  descriptionRequiredError = false;
  itemTypeRequiredError = false;

  readonly itemDetailsForm = this.formBuilder.group({
    description: new FormControl<string>(null, [Validators.required]),
    itemType: new FormControl(null, [Validators.required]),
  });

  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffItemDetails';

  private unsubscribe = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private translocoService: TranslocoService,
  ) {
    let itemTypeValues = Object.values(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    this.itemTypes = itemTypeValues
      .filter((value) => Number.isNaN(Number(value)))
      .map((value) => ({
        id: QuantityTakeoffItemType[value],
        name: this.translocoService.translate(`qtyTakeoffFeature.itemTypes.${value}`),
      }));
  }

  ngOnInit() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.itemTypes,
      }),
    });
    this.takeoffItemForm.addControl(this.formControlName, this.itemDetailsForm, this.withoutEmit);
    this.quantityTakeoffItemDetailsFacade.isItemDescriptionUniqueError$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isError) => {
        this.isItemDescriptionUniqueError = isError;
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

  onDescriptionChange(event) {
    let description = event.target.value;
    this.quantityTakeoffItemDetailsFacade.descriptionUpdated(description);
    this.descriptionChanged.emit(description);
  }

  onItemTypeChange(itemType: QuantityTakeoffItemType) {
    this.quantityTakeoffItemDetailsFacade.itemTypeUpdated(itemType);
    this.itemTypeChanged.emit(itemType);
  }
}
