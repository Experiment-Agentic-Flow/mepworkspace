import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { AddEstimateTakeOffItem } from '../../../models/estimate-model';
import { TextInputComponent } from '@hcworkspace/twine-libraries';

export const TakeOffItemsComponentConsts = {
  maxLengths: {
    description: 300
  }
};

@Component({
  selector: 'hcworkspace-takeoff-items',
  templateUrl: './takeoff-items.component.html',
  styleUrls: ['./takeoff-items.component.scss']
})
export class TakeoffItemsComponent implements OnInit {
  @ViewChild('descriptionInput', { static: false }) descriptionInput: TextInputComponent;

  @ViewChild('estimateTakeOffItem', { static: false })
  set setTakeOffItem(value: ElementRef) {
    this.item.divElement = value;
  }

  @Input() item: AddEstimateTakeOffItem;
  @Input() items: AddEstimateTakeOffItem[];
  @Input() index: number;
  @Output() takeOffItemRemoveEvent = new EventEmitter<AddEstimateTakeOffItem>();
  @Output() takeOffItemSelectedEvent = new EventEmitter<AddEstimateTakeOffItem>();
  @Output() takeOffItemDuplicateEvent = new EventEmitter<AddEstimateTakeOffItem>();

  focused = false;
  consts = TakeOffItemsComponentConsts;

  constructor() {}

  ngOnInit() {
    this.item.descriptionLogic.validateKey = () => this.validateItemKey();
  }

  get backgroundColor(): string {
    return this.item.isRowSelected ? '#cfe1ee' : '';
  }

  removeTakeOffItem(item: AddEstimateTakeOffItem) {
    this.takeOffItemRemoveEvent.emit(item);
  }

  onKeyupRemoveTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeOffItem) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.removeTakeOffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyupDeleteTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeOffItem) {
    if (event.keyCode === Key.Delete) {
      if (!this.item.descriptionLogic.focused) {
        this.removeTakeOffItem(item);
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }

  saveChanges() {
    if (!this.item.descriptionLogic.hasError) {
      //this.item.isRowSelected = false;
      this.item.description = this.item.descriptionLogic.value;
    }

    setTimeout(() => {
      if (this.descriptionInput && this.descriptionInput.input && this.descriptionInput.input.nativeElement) {
        this.descriptionInput.input.nativeElement.style.backgroundColor = 'transparent';
      }
    }, 0);
  }

  onFocusDescription() {
    setTimeout(() => {
      if (this.descriptionInput && this.descriptionInput.input && this.descriptionInput.input.nativeElement) {
        this.descriptionInput.input.nativeElement.style.backgroundColor = 'white';
      }
    }, 0);
  }

  validateItemKey(): boolean {
    if (
      this.item.descriptionLogic.value &&
      this.item.descriptionLogic.value.length > this.consts.maxLengths.description
    ) {
      this.item.descriptionLogic.errorCode = 'fieldMustBeFewerChars';
      this.item.descriptionLogic.errorArgs = { maxLength: this.consts.maxLengths.description };
      return false;
    }
    this.item.descriptionLogic.errorCode = '';
    return true;
  }

  selectSingleItem(item: AddEstimateTakeOffItem) {
    if (this.items)
      this.items.forEach(i => {
        if (i.isRowSelected) i.isRowSelected = false;
      });
    item.isRowSelected = true;
    this.takeOffItemSelectedEvent.emit(item);
  }

  onItemFocus() {
   // if (!this.itemHasError) return;
    this.selectSingleItem(this.item);
  }

  onItemRowFocus() {
    //if (!this.itemHasError) return;
    //this.item.isRowSelected = true;
    this.selectSingleItem(this.item);

    // no! - do not set focus to the description text input when the takeoff item is selected !
    // setTimeout(() => {
    //   if (this.descriptionInput && this.descriptionInput.input && this.descriptionInput.input.nativeElement) {
    //     this.descriptionInput.input.nativeElement.focus();
    //   }
    // }, 0);
  }

  get itemHasError(): boolean {
    let item = this.items.find(i => i.descriptionLogic.hasError);
    if (item) {
      return true;
    } else {
      return false;
    }
  }

  // Duplicate
  duplicateTakeOffItem(item: AddEstimateTakeOffItem) {
    this.takeOffItemDuplicateEvent.emit(item);
  }

  onKeyupDuplicateTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeOffItem) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.duplicateTakeOffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
