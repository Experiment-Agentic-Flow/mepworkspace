import {
  Component,
  Input,
  Output,
  EventEmitter,
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { KeyboardEventKey } from '../common/keyboard';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { TextInputComponent } from '../textinput/textinput.component';
import { ChipItem, ChipTypes, InputChipItem } from './chip-config';

export enum CostCenterErrorCodes {
  costCenterAlreadyExists = 'costCenterAlreadyExists',
}

export const chipColors = {
  // Chip colors
  background: '#EAEAEF',
  focused: '#40B2E2',
  selected: '#009AD9',
  // Others
  text: '#3F3E4E',
  rightBtn: '#6A6976',
};

// Simple component for chip (WBS/cost center); caller must handle chip removal and update
@Component({
  selector: 'chip',
  templateUrl: './chip.component.html',
  styleUrls: ['./chip.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, TextInputComponent, NgTemplateOutlet],
})
export class ChipComponent implements AfterViewChecked, AfterViewInit {
  @Input() item: ChipItem;
  @Input() items: ChipItem[];
  @Input() maxWidth?: number;
  // Fire w/ id
  @Output() onSave = new EventEmitter<ChipItem>();
  @Output() onRemove = new EventEmitter<string>();
  // [chip id, event]
  @Output() onClick = new EventEmitter<[string, MouseEvent]>();
  // [chip id, menu id]
  @Output() onRemoveWhileEditing = new EventEmitter<string>();
  @Output() onMenuItem = new EventEmitter<[string, string]>();
  @Output() onErrorWhileEditing = new EventEmitter<any>();
  @Output() onAllowEditingWhileAdding = new EventEmitter<{ onResult: Function }>();

  isEditing = false;
  isTextContainsError = false;
  editInputFocus = false;
  ChipTypes = ChipTypes;
  private _hasMouse = false;
  private _hasFocus = false;
  private _rbtnFocus = false;

  ngAfterViewChecked() {
    if (!this.isEditing) {
      return;
    }

    const input = this.item as InputChipItem;
    if (input && input.chipItemError !== undefined) {
      this.onErrorWhileEditing.emit(input.chipItemError);
    }
  }

  get bgColor() {
    if (this.item.config.canFilter) {
      if (this._hasFocus && this.item.isSelected) {
        return chipColors.focused;
      } else if (this.item.isSelected) {
        return this._hasMouse ? chipColors.focused : chipColors.selected;
      } else {
        return chipColors.background;
      }
    }
    return chipColors.background;
  }

  get textColor() {
    return this.item.config.canFilter && (this.item.isSelected || (this._hasFocus && !this.item.select))
      ? 'white'
      : chipColors.text;
  }

  get rightBtnColor() {
    if (this.item.config.canFilter && (this.item.isSelected || this._hasFocus)) {
      return 'white';
    }
    return this._hasMouse || this._rbtnFocus ? chipColors.selected : chipColors.rightBtn;
  }

  // Shortcuts
  get id() {
    return this.item.id;
  }
  get showLeftIcon() {
    return this.item.showLeftIcon;
  }
  get showRightIcon() {
    return this.item.showRightIcon;
  }
  get leftIcon() {
    return this.item.leftIcon;
  }
  get rightIcon() {
    return this.item.rightIcon;
  }
  get useBsDropdown() {
    return this.item.config.useBsDropdown;
  }

  ngAfterViewInit() {
    this.getWidth();
  }

  // Event handlers
  onMouseEnter() {
    this._hasMouse = true;
  }
  onMouseLeave() {
    this._hasMouse = false;
  }

  onFocus() {
    this._hasFocus = true;
  }
  onFocusOut() {
    this._hasFocus = false;
  }

  onRightBtnFocus() {
    this._rbtnFocus = true;
  }
  onRightBtnFocusOut() {
    this._rbtnFocus = false;
  }

  onRightBtnClick() {
    if (this.item.config.chipType === ChipTypes.Input) {
      this.remove();
    }
  }

  onRightBtnKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.onRightBtnClick();
    }
  }

  // Event type as "any" since we using both mouse and keyboard events to select chip
  chipClicked(event: any) {
    // Just fire event for parent to handle de/select
    // next is deprecated
    this.onClick.emit([this.item.id, event]);
  }

  edit() {
    if (this.onAllowEditingWhileAdding) {
      this.onAllowEditingWhileAdding.emit({
        onResult: (result: boolean) => {
          if (result) {
            this.editChip();
          }
        },
      });
    } else {
      this.editChip();
    }
  }

  private editChip() {
    if (this.item.config.chipType !== ChipTypes.Input && this.item.config.isReadOnly) {
      return;
    }
    let allowEditing = true;
    if (this.items) {
      this.items.forEach((chipItem) => {
        const inputChipItemNew = chipItem as InputChipItem;
        if (
          inputChipItemNew &&
          inputChipItemNew.id !== this.item.id &&
          inputChipItemNew.chipItemError !== undefined &&
          inputChipItemNew.chipItemError.code !== ''
        ) {
          allowEditing = false;
        }
      });
    }
    if (this.onErrorWhileEditing && allowEditing) {
      this.isEditing = true;
    }

    setTimeout(() => {
      const input = document.getElementById(this.item.id + '-editor') as HTMLInputElement;
      if (input) {
        input.focus();
      }
    }, 0);
  }

  remove() {
    this.onRemove.next(this.item.id);
  }

  onEditorFocus() {
    this.editInputFocus = true;
  }

  onEditorFocusOut() {
    if (!this.isTextContainsError) {
      this.editInputFocus = false;
      const t1 = this.item as InputChipItem;
      if (t1 && t1.textInput.hasError) {
        return;
      }
      this.isEditing = false;
      this._hasMouse = false;
    }
  }

  applyChanges() {
    const t1 = this.item as InputChipItem;
    t1.textInput.value = t1.textInput.value.trim().replace(/ +/g, ' ');
    this.item.text = t1.textInput.value.trim();

    if (this.item.text.length === 0) {
      this.onRemoveWhileEditing.next(this.item.id);
      this.isEditing = false;
    } else {
      // Don't fire for Enter since focus out will do it
      const exists = t1.itemExists(this.item);
      if (!exists) {
        if (t1.chipItemError && t1.chipItemError.code === CostCenterErrorCodes.costCenterAlreadyExists) {
          // Clear error
          t1.chipItemError = { code: '' };
        } else {
          // Don't emit
          t1.chipItemError = undefined;
        }
        this.isTextContainsError = false;
        this.onSave.next(this.item);
        this.isEditing = false;
        setTimeout(() => this.getWidth(), 250);
      } else {
        // Raise error
        t1.textInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        this.isEditing = true;
        this.isTextContainsError = true;
        t1.chipItemError = { code: t1.textInput.errorCode };
      }
    }
  }

  menuItemClicked(mi: [string, string]) {
    this.onMenuItem.next([this.id, mi[0]]);
  }

  onMenuKeyUp(event: KeyboardEvent, mi: [string, string]) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.menuItemClicked(mi);
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.chipClicked(event);
      if (!this.item.config.useBsDropdown) {
        event.preventDefault();
      }
      return;
    }
  }

  // Private stuff
  private getWidth() {
    const elem = document.getElementById(this.id) as HTMLElement;
    if (elem && this.item) {
      //possible work-around for failing tests
      this.item.width = elem?.getBoundingClientRect().width + 4;
    } // margins
  }
}
