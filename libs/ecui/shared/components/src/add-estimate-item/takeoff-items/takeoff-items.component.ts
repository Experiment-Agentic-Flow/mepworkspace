import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/estimates/data-access';
import { TextInputComponent } from '../../../../../ui-common/src/lib/components/textinput/textinput.component';
import { KeyboardEventKey } from '../../../../../ui-common/src/lib/components/common/keyboard';

export const TakeoffItemsComponentConsts = {
  maxLengths: {
    description: 300
  }
};

@Component({
  selector: 'twineworkspace-takeoff-items',
  templateUrl: './takeoff-items.component.html',
  styleUrls: ['./takeoff-items.component.scss']
})
export class TakeoffItemsComponent implements OnInit {
  @ViewChild('descriptionInput') descriptionInput: TextInputComponent;

  @ViewChild('estimateTakeoffItem')
  set setTakeoffItem(value: ElementRef) {
    this.item.divElement = value;
  }

  @Input() isSelected: boolean;
  @Input() item: AddEstimateTakeoffItem;
  @Input() items: AddEstimateTakeoffItem[];
  @Input() index: number;
  @Output() TakeoffItemRemoveEvent = new EventEmitter<AddEstimateTakeoffItem>();
  @Output() TakeoffItemSelectedEvent = new EventEmitter<AddEstimateTakeoffItem>();
  @Output() TakeoffItemDuplicateEvent = new EventEmitter<AddEstimateTakeoffItem>();

  focused = false;
  consts = TakeoffItemsComponentConsts;
  showSpace = false;
  showIcons = false;
  constructor() { }

  ngOnInit() {
    this.item.descriptionLogic.validateKey = () => this.validateItemKey();
  }

  // get backgroundColor(): string {
  //   return this.item.isRowSelected ? '#cfe1ee' : '';
  // }

  removeTakeoffItem(item: AddEstimateTakeoffItem) {
    this.TakeoffItemRemoveEvent.emit(item);
  }

  onKeyupRemoveTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeoffItem) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.removeTakeoffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyupDeleteTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeoffItem) {
    if (event.key === KeyboardEventKey.Delete) {
      this.showSpace = false;
      if (!this.item.descriptionLogic.focused) {
        this.removeTakeoffItem(item);
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }

  saveChanges() {
    if (!this.item.descriptionLogic.hasError) {
      this.item.onEditDesc = false;
      this.item.description = this.item.descriptionLogic.value;
    }

    setTimeout(() => {
      if (this.descriptionInput?.input?.nativeElement?.style) {
        this.descriptionInput.input.nativeElement.style.backgroundColor = 'transparent';
      }
    }, 0);
  }

  onFocusDescription() {
    setTimeout(() => {
      if (this.descriptionInput?.input?.nativeElement?.style && this.item.onEditDesc) {
        this.descriptionInput.input.nativeElement.style.backgroundColor = 'white';
      }
      if (this.items.findIndex(item => item === this.item) >= (this.items.length - 2) && this.item.descriptionLogic.errorCode) {
        const divTakeoffList = document.getElementById("estimate-Takeoff-items-card")
        console.log("onFocusDescription", divTakeoffList, Object.keys(divTakeoffList));
        if (divTakeoffList && Object.keys(divTakeoffList).length > 0) {
          divTakeoffList.scrollTop = divTakeoffList.scrollHeight;
        }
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
      if (this.items.findIndex(item => item === this.item) >= (this.items.length - 2)) {
        this.showSpace = true;
        setTimeout(() => {
          const divTakeoffList = document.getElementById("estimate-Takeoff-items-card")
          console.log("onFocusDescription", divTakeoffList, Object.keys(divTakeoffList));
          if (divTakeoffList && Object.keys(divTakeoffList).length > 0) {
            divTakeoffList.scrollTop = divTakeoffList.scrollHeight;
          }
        }, 0);
      }
      return false;
    }
    this.item.descriptionLogic.errorCode = '';
    this.showSpace = false;
    return true;
  }

  selectSingleItem(item: AddEstimateTakeoffItem) {
    if (this.items)
      this.items.forEach(i => {
        if (i.isRowSelected) i.isRowSelected = false;
      });
    item.isRowSelected = true;
    this.TakeoffItemSelectedEvent.emit(item);
  }

  onItemFocus() {
    this.selectSingleItem(this.item);
  }

  onItemRowFocus() {
    //this.item.isRowSelected = true;
    this.selectSingleItem(this.item);

    // no! - do not set focus to the description text input when the Takeoff item is selected !
    // setTimeout(() => {
    //   if (this.descriptionInput && this.descriptionInput.input && this.descriptionInput.input.nativeElement) {
    //     this.descriptionInput.input.nativeElement.focus();
    //   }
    // }, 0);
  }


  //May use in future
  // get itemHasError(): boolean {
  //   let item = this.items.find(i => i.descriptionLogic.hasError);
  //   if (item) {
  //     return true;
  //   } else {
  //     return false;
  //   }
  // }

  // Duplicate
  duplicateTakeoffItem(item: AddEstimateTakeoffItem) {
    this.TakeoffItemDuplicateEvent.emit(item);
  }

  onKeyupDuplicateTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeoffItem) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.duplicateTakeoffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }

  focusDescription() {
    this.item.onEditDesc = true;
    setTimeout(() => {
      if (this.descriptionInput && this.descriptionInput.input && this.descriptionInput.input.nativeElement) {
         const len = this.descriptionInput.input.nativeElement.value.length;
         this.descriptionInput.input.nativeElement.setSelectionRange(len, len);
         this.descriptionInput.input.nativeElement.focus();
      }
    }, 0);
  }

  onEditIconClick(item: AddEstimateTakeoffItem, event: KeyboardEvent) {
    if (event?.key === KeyboardEventKey.Space || event?.key === KeyboardEventKey.Enter) {
      this.focusDescription();
    }
  }
}
