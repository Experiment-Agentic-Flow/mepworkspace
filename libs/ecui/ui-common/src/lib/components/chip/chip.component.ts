// TODO: Move to common if shared w/ others; need to factor out cost center stuff
import { Component, Input, Output, EventEmitter, AfterViewChecked, AfterViewInit } from '@angular/core';
import { TextInputLogic } from '../textinput/logic/text-input-logic';
import { KeyboardEventKey } from '../common/keyboard';

// Chip style guide: https://sites.google.com/trimble.com/twine-styleguide/components/chips?pli=1&authuser=1
export enum ChipTypes {
  Input,
  Filter, // Can apply to others
  Action  // Exclusive w/ Input
}

export enum CostCenterErrorCodes {
  costCenterAlreadyExists = 'costCenterAlreadyExists'
}

export class BaseChipConfig {
  readonly chipType: ChipTypes;
  readonly canFilter: boolean;
  // For Input only: True for WBS
  readonly isReadOnly: boolean;
  // For Action only
  readonly useBsDropdown: boolean;

  protected constructor(chipType: ChipTypes, isReadOnly: boolean, useBsDropdown: boolean, canFilter: boolean) {
    this.chipType = chipType;
    this.canFilter = canFilter;
    this.isReadOnly = isReadOnly;
    this.useBsDropdown = useBsDropdown;
  }

  createChipItem(id: string, text: string) {
    // tslint:disable-next-line: no-use-before-declare
    return new ChipItem(id, text, this);
  }
}

export class InputChipConfig extends BaseChipConfig {
  // Default; caller provides right one
  maxLength = 30;
  itemExists: ((item: ChipItem) => boolean) = undefined;

  constructor(isReadOnly: boolean, canFilter: boolean = false) {
    super(ChipTypes.Input, isReadOnly, false, canFilter);
  }

  createChipItem(id: string, text: string) {
    // tslint:disable-next-line: no-use-before-declare
    const item = new InputChipItem(id, text, this);
    item.itemExists = this.itemExists;
    return item;
  }
}

export class FilterChipConfig extends BaseChipConfig {
  constructor() {
    super(ChipTypes.Filter, true, false, true);
  }
}

export class ActionChipConfig extends BaseChipConfig {
  itemTextAlign = 'left';
  menuWidth = '100%';
  // key/text tuple
  menuItems: [string, string][] = [];

  constructor(canFilter: boolean) {
    super(ChipTypes.Action, true, true, canFilter);
  }
}

// Chip item for WBS (EstimateWbs?), cost center and the likes
export class ChipItem {
  static inputRightIcon = 'chip-remove.svg';
  static actionRightIcon = 'chip-down-arrow.svg';
  static checkLeftIcon = 'wizard-tick-icon.svg';

  // Inputs
  // Could be that of WBS if unique, or prefix w/ panel's
  readonly id: string;
  readonly config: BaseChipConfig;
  text: string;

  isSelected = false;
  width: number;
  showLeftIcon = false;
  // True for Type1
  showRightIcon = false;
  leftIcon: string;
  rightIcon: string;
  // TODO: Right button title

  constructor(id: string, text: string, config: BaseChipConfig) {
    this.id = id;
    this.text = text;
    this.config = config;

    switch (this.config.chipType) {
      case ChipTypes.Input:
        this.rightIcon = ChipItem.inputRightIcon;
        this.showRightIcon = true;
        break;
      case ChipTypes.Action:
        this.rightIcon = ChipItem.actionRightIcon;
        break;
    }
  }

  select() {
    this.isSelected = true;
    if (!this.config.canFilter) return;

    this.leftIcon = ChipItem.checkLeftIcon;
    this.showLeftIcon = true;
  }

  deselect() {
    this.isSelected = false;
    if (this.config.canFilter) this.showLeftIcon = false;
  }
}

export class InputChipItem extends ChipItem {
  readonly textInput = new TextInputLogic();
  itemExists: ((item: ChipItem) => boolean) = undefined;
  // Temporary solution for bug MEPTW-363
  // Values: true for input length > 30, false for length = 30 (correction for true case), undefined for no error
  chipItemError: { code: string, args?: object | string[] } = undefined;

  constructor(id: string, text: string, config: BaseChipConfig) {
    super(id, text, config);
    //In future it may be required
    // this.textInput.validatorBlur = () => this.validateNameBlur();
    this.textInput.value = this.text;
    // Other will show my error
    this.textInput.showError = false;

    this.textInput.validatorKey = () => this.validateNameKey();
  }

  // Uncomment it when needed
  // validateNameBlur(): boolean {
  //   //return !this.textInput.hasError;
  //   if (!this.textInput.hasValue || this.textInput.value.trim() == '') {
  //     this.textInput.errorCode = 'chipNameCannotBeBlank';
  //     return false;
  //   }
  //   if (this.textInput.hasError) return false;

  //   return true;
  // }

  validateNameKey(): boolean {
    const ml = (this.config as InputChipConfig).maxLength;
    if (this.textInput.value.length > ml) {
      this.textInput.errorCode = 'chipNameMaxLength';
      this.textInput.errorArgs = { maxLength: ml };
      // Raise
      this.chipItemError = { code: this.textInput.errorCode, args: this.textInput.errorArgs };
      return false;
    }
    else if (this.chipItemError !== undefined && this.chipItemError.code.length > 0) {
      // Clear
      this.chipItemError = { code: '' };
    }
    else if (this.chipItemError !== undefined && this.chipItemError.code.length === 0) {
      // Don't emit
      this.chipItemError = undefined;
    }
    // if (this.textInput.value && this.textInput.value.trim() == "") {
    //     this.textInput.errorCode = "chipNameCannotBeBlank";
    //     return false;
    // }
    this.textInput.errorCode = '';
    return true;
  }
}

export class ChipSelection {
  addedToSelected: string[]; // the set of ids that became selected on a click
  addedToDeselected: string[]; // the set of ids that became deselected on a click
  selected: string[]; // the set of ids that are currently selected after a click
  deselected: string[]; // the set of ids that are currently deselected after a click
}

// Unit tested by chip-panel
export class ChipSelectionLogic {
  multiple = false;

  //Click to select a a chip, and click again to deselect it; shift-click to select multiple. Doesn't support control-click.
  chipClicked(chipId: string, shiftKey: boolean, items: ChipItem[]): ChipSelection {
    const selection = new ChipSelection();

    if (!this.multiple) {
      const current = items.firstOrDefault(i => i.isSelected);
      if (current && current.id !== chipId) {
        current.deselect();
        selection.addedToDeselected = [current.id];
      }

      if (!current || current.id !== chipId) {
        const item = items.mustFind(i => i.id === chipId);
        item.select();
        selection.addedToSelected = [item.id];
      }
      return selection;
    }

    let item: ChipItem;
    if (!shiftKey) {
      item = items.mustFind(i => i.id === chipId);
      if (item.isSelected) {
        item.deselect();
        selection.addedToDeselected = [item.id];
      } else {
        item.select();
        selection.addedToSelected = [item.id];
      }

      selection.selected = [];
      selection.deselected = [];

      items.forEach(i => {
        if (i.isSelected) selection.selected.push(i.id);
        else selection.deselected.push(i.id);
      });

      return selection;
    }

    let first = -1;
    for (let i = 0; i < items.length; i++) {
      if (items[i].isSelected) {
        first = i;
        break;
      }
    }

    item = items.mustFind(i => i.id === chipId);
    if (first === -1) {
      item.select();
      selection.selected = [item.id];
    } else {
      let last = items.indexOf(item);
      if (first > last) {
        const tmp = first;
        first = last;
        last = tmp;
      }

      selection.selected = [];
      for (let i = first; i <= last; i++) {
        items[i].select();
        selection.selected.push(items[i].id);
      }
    }

    selection.selected = [];
    selection.deselected = [];

    items.forEach(i => {
      if (i.isSelected) selection.selected.push(i.id);
      else selection.deselected.push(i.id);
    });

    return selection;
  }
}

export const chipColors = {
  // Chip colors
  background: '#EAEAEF',
  focused: '#40B2E2',
  selected: '#009AD9',
  // Others
  text: '#3F3E4E',
  rightBtn: '#6A6976'
};

// Simple component for chip (WBS/cost center); caller must handle chip removal and update
@Component({
  // tslint:disable-next-line: component-selector
  selector: 'chip',
  templateUrl: './chip.component.html',
  styleUrls: [
    // Test requires relative path
    // "../../common/components/BaseDropdown.css",
    './chip.component.css'
  ],
  standalone: false
})
export class ChipComponent implements AfterViewChecked, AfterViewInit {
  @Input() item: ChipItem;
  @Input() items: ChipItem[];
  @Input() maxWidth?: number;
  // Fire w/ id
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onSave = new EventEmitter<ChipItem>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onRemove = new EventEmitter<string>();
  // [chip id, event]
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onClick = new EventEmitter<[string, MouseEvent]>();
  // [chip id, menu id]
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onRemoveWhileEditing = new EventEmitter<string>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onMenuItem = new EventEmitter<[string, string]>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onErrorWhileEditing = new EventEmitter<any>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onAllowEditingWhileAdding = new EventEmitter<{ onResult: Function }>();

  isEditing = false;
  isTextContainsError = false;
  editInputFocus = false;
  ChipTypes = ChipTypes;
  private _hasMouse = false;
  private _hasFocus = false;
  private _rbtnFocus = false;
  
  ngAfterViewChecked() {
    if (!this.isEditing) return;

    const input = this.item as InputChipItem;
    if (input && input.chipItemError !== undefined) {
      this.onErrorWhileEditing.emit(input.chipItemError);
    }
  }

  get bgColor() {
    if (this.item.config.canFilter) {
      if (this._hasFocus && this.item.isSelected) {
        return chipColors.focused;
      }
      else if (this.item.isSelected) {
        return this._hasMouse ? chipColors.focused : chipColors.selected;
      }
      else return chipColors.background;
    }
    return chipColors.background;
  }

  get textColor() {
    return this.item.config.canFilter && (this.item.isSelected || (this._hasFocus && !this.item.select))
      ? 'white'
      : chipColors.text;
  }

  get rightBtnColor() {
    if (this.item.config.canFilter && (this.item.isSelected || this._hasFocus)) return 'white';
    return (this._hasMouse || this._rbtnFocus) ? chipColors.selected : chipColors.rightBtn;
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
    if (this.item.config.chipType === ChipTypes.Input) this.remove();
  }

  onRightBtnKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) this.onRightBtnClick();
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
          };
        }
      });
    }
    else {
      this.editChip();
    }
  }

  private editChip() {
    if (this.item.config.chipType !== ChipTypes.Input && this.item.config.isReadOnly) return;
    let allowEditing = true;
    if (this.items) {
      this.items.forEach(chipItem => {
        const inputChipItemNew = chipItem as InputChipItem;
        if (inputChipItemNew && inputChipItemNew.id !== this.item.id && (inputChipItemNew.chipItemError !== undefined && inputChipItemNew.chipItemError.code !== "")) {
          allowEditing = false;
        }
      });
    }
    if (this.onErrorWhileEditing && allowEditing)
      this.isEditing = true;

    setTimeout(() => {
      const input = document.getElementById(this.item.id + '-editor') as HTMLInputElement;
      if (input) input.focus();
    }, 0);
  }

  remove() {
    this.onRemove.next(this.item.id);
  }

  onEditorFocus() {
    this.editInputFocus = true;
  }

  onEditorFocusOut() {
    if(!this.isTextContainsError) {
      this.editInputFocus = false;
      const t1 = this.item as InputChipItem;
      if (t1 && t1.textInput.hasError) return;
      this.isEditing = false;
      this._hasMouse = false;
    }
  }

  applyChanges() {
    const t1 = this.item as InputChipItem;
    t1.textInput.value = t1.textInput.value.trim().replace(/ +/g, " ");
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
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) this.menuItemClicked(mi);
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter|| event.key === KeyboardEventKey.Space) {
      this.chipClicked(event);
      if (!this.item.config.useBsDropdown) event.preventDefault();
      return;
    }
  }

  // Private stuff
  private getWidth() {
    const elem = document.getElementById(this.id) as HTMLElement;
    if (elem && this.item) //possible work-around for failing tests
      this.item.width = elem?.getBoundingClientRect().width + 4; // margins
  }

}
