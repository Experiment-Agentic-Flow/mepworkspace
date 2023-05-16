import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { Guid } from 'guid-typescript';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { QuantityTakeoffItemDetailsFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import defaultItemTypes from '../../assets/default-data/item-types.json';
import { takeLast, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-add-takeoff-item-details',
  templateUrl: './add-takeoff-item-details.component.html',
  styleUrls: ['./add-takeoff-item-details.component.scss'],
})
export class AddTakeoffItemDetailsComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('itemDetails') itemDetails;

  @Input() takeoffItemForm: FormGroup;
  @Input() showBusy = false;
  @Input() isOpen: boolean;
  @Input() isFormSubmitted: boolean;

  descriptionChanged = new EventEmitter<string>();
  itemTypeChanged = new EventEmitter<QuantityTakeoffItemType>();

  dataSource: DataSource;
  selectedItemType: QuantityTakeoffItemType;
  itemTypes: QuantityTakeoffItemType[];
  isItemDescriptionUniqueError = false;
  descriptionRequiredError = false;
  itemTypeRequiredError = false;
  showError = false;

  readonly itemDetailsForm = this.formBuilder.group(
    {
      description: new FormControl<string>(null, [Validators.required]),
      itemType: new FormControl(null,  [Validators.required])
    }
  );
  
  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffItemDetails';
  
  private unsubscribe = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade
  ) {
    this.itemTypes = defaultItemTypes;    
   }

  ngOnInit() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.itemTypes,
      }),
    });
    this.takeoffItemForm.addControl(this.formControlName, this.itemDetailsForm, this.withoutEmit);
    this.quantityTakeoffItemDetailsFacade.isItemDescriptionUniqueError$.pipe(takeUntil(this.unsubscribe)).subscribe((isError) => {
      this.isItemDescriptionUniqueError = isError;
    });

  }

  ngOnChanges(changes: SimpleChanges){
    const keys = Object.keys(changes);
    if (keys.includes("isFormSubmitted")){
      this.showError = this.isFormSubmitted;
    }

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

  onItemTypeChange(selectedId: string ) {
    this.selectedItemType = this.itemTypes.find(item => item.id == selectedId);
    this.quantityTakeoffItemDetailsFacade.itemTypeUpdated(this.selectedItemType.name);
    this.itemTypeChanged.emit(this.selectedItemType);
  }

}
