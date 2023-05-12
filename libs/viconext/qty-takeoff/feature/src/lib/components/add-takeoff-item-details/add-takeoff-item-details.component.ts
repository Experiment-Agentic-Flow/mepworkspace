import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { Guid } from 'guid-typescript';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TranslocoService } from '@ngneat/transloco';
import { ItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { TakeoffItemDetailsFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import defaultItemTypes from '../../assets/default-data/item-types.json';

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

  @Output() descriptionChanged = new EventEmitter();
  @Output() itemTypeChanged = new EventEmitter();

  dataSource: DataSource;
  selectedItemType: ItemType;
  itemTypes: ItemType[];

  readonly itemDetailsForm = this.formBuilder.group(
    {
      description: new FormControl<string>(''),
      itemType: new FormControl()
    }
  );
  
  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffItemDetails';
  
  private unsubscribe = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private takeoffItemDetailsFacade: TakeoffItemDetailsFacade
  ) {
    // defaultItemTypes.map(
    //   (itemType) => (itemType.name = this.translocoService.translate(`qtyTakeoffFeature.itemTypes.${itemType.name}`))
    // );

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
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  public get description() {
    return this.itemDetailsForm.get('description') || null;
  }

  onDescriptionChanged($event) {
    console.log("desc", $event);
    this.takeoffItemDetailsFacade.descriptionUpdated($event);

    this.descriptionChanged.emit($event);
  }

  onItemTypeChanged(selectedId: string ) {
    console.log("item type change", selectedId);
    this.selectedItemType = this.itemTypes.find(item => item.id == selectedId);
    this.takeoffItemDetailsFacade.itemTypeUpdated(this.selectedItemType.id);

    this.itemTypeChanged.emit(this.selectedItemType);
  }

}
