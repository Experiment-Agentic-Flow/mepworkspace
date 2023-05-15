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
import { takeLast, takeUntil } from 'rxjs/operators';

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

  dataSource: DataSource;
  selectedItemType: ItemType;
  itemTypes: ItemType[];
  isItemDescriptionUniqueError = false;

  readonly itemDetailsForm = this.formBuilder.group(
    {
      description: new FormControl<string>('', [Validators.required]),
      itemType: new FormControl('',  [Validators.required])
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
    this.takeoffItemDetailsFacade.isItemDescriptionUniqueError$.pipe(takeUntil(this.unsubscribe)).subscribe((isError) => {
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

  onDescriptionChanged($event) {
    let description = $event.target.value;
    this.takeoffItemDetailsFacade.descriptionUpdated(description);
  }

  onItemTypeChanged(selectedId: string ) {
    this.selectedItemType = this.itemTypes.find(item => item.id == selectedId);
    this.takeoffItemDetailsFacade.itemTypeUpdated(this.selectedItemType.name);
  }

}
