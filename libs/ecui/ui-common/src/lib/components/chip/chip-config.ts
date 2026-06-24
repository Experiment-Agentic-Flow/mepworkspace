// TODO: Move to common if shared w/ others; need to factor out cost center stuff
import { TextInputLogic } from '../textinput/logic/text-input-logic';

// Chip style guide: https://sites.google.com/trimble.com/twine-styleguide/components/chips?pli=1&authuser=1
export enum ChipTypes {
  Input,
  Filter, // Can apply to others
  Action // Exclusive w/ Input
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
    if (!this.config.canFilter) {
      return;
    }

    this.leftIcon = ChipItem.checkLeftIcon;
    this.showLeftIcon = true;
  }

  deselect() {
    this.isSelected = false;
    if (this.config.canFilter) {
      this.showLeftIcon = false;
    }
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
    } else if (this.chipItemError !== undefined && this.chipItemError.code.length > 0) {
      // Clear
      this.chipItemError = { code: '' };
    } else if (this.chipItemError !== undefined && this.chipItemError.code.length === 0) {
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
