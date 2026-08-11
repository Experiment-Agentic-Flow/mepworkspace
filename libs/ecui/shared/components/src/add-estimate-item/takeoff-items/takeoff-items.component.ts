import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  SimpleChanges,
  OnChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

export const TakeoffItemsComponentConsts = {
  maxLengths: {
    description: 300,
  },
};

@Component({
  selector: 'twineworkspace-takeoff-items',
  templateUrl: './takeoff-items.component.html',
  styleUrls: ['./takeoff-items.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffItemsComponent implements OnInit, OnChanges {
  @ViewChild('descriptionInput') descriptionInput: TextInputComponent;

  @ViewChild('estimateTakeoffItem')
  set setTakeoffItem(value: ElementRef) {
    this.item.divElement = value;
  }

  @Input() isSelected: boolean;
  @Input() item: AddEstimateTakeoffItem;
  @Input() items: AddEstimateTakeoffItem[];
  @Input() index: number;
  @Input() disabled = false;
  @Output() TakeoffItemRemoveEvent = new EventEmitter<AddEstimateTakeoffItem>();
  @Output() TakeoffItemSelectedEvent = new EventEmitter<AddEstimateTakeoffItem>();
  @Output() TakeoffItemDuplicateEvent = new EventEmitter<AddEstimateTakeoffItem>();

  focused = false;
  consts = TakeoffItemsComponentConsts;
  showSpace = false;
  showIcons = false;
  constructor() {}

  defaultTabIndex = '0';

  ngOnChanges(changes: SimpleChanges) {
    const changeDisabled = changes[FieldPath.nameof<TakeoffItemsComponent>('disabled')];

    if (changeDisabled) {
      this.defaultTabIndex = this.disabled ? '-1' : '0';
    }
  }

  ngOnInit() {
    this.item.descriptionLogic.validateKey = () => this.validateItemKey();
  }

  removeTakeoffItem(item: AddEstimateTakeoffItem) {
    if (this.disabled) {
      return;
    }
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
    if (this.disabled) {
      return;
    }
    if (event.key === KeyboardEventKey.Delete) {
      this.showSpace = false;
      if (!this.item.descriptionLogic.focused) {
        this.removeTakeoffItem(item);
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }

  descriptionEditingComplete() {
    if (!this.item.descriptionLogic.hasError) {
      this.item.onEditDesc = false;
      if (this.item.isAssembly || this.item.isItem) {
        this.item.description = this.item.descriptionLogic.value;
      }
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
      if (
        this.items.findIndex((item) => item === this.item) >= this.items.length - 2 &&
        this.item.descriptionLogic.errorCode
      ) {
        const divTakeoffList = document.getElementById('estimate-Takeoff-items-card');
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
      if (this.items.findIndex((item) => item === this.item) >= this.items.length - 2) {
        this.showSpace = true;
        setTimeout(() => {
          const divTakeoffList = document.getElementById('estimate-Takeoff-items-card');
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
    if (this.items) {
      this.items.forEach((i) => {
        if (i.isRowSelected) {
          i.isRowSelected = false;
        }
      });
    }
    item.isRowSelected = true;
    this.TakeoffItemSelectedEvent.emit(item);
  }

  onItemFocus() {
    this.selectSingleItem(this.item);
  }

  onItemRowFocus() {
    this.selectSingleItem(this.item);
  }

  // Duplicate
  duplicateTakeoffItem(item: AddEstimateTakeoffItem) {
    if (this.disabled) {
      return;
    }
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
    if (this.disabled) {
      return;
    }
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
