import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
  ViewChildren,
  QueryList,
  OnInit,
  AfterViewInit,
  OnChanges,
  AfterViewChecked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { KeyboardEventKey } from '../common/keyboard';

import { ChipItem, BaseChipConfig, InputChipItem } from '../chip/chip-config';
import { ChipSelectionLogic } from '../chip/chip-selection';
import { ChipComponent, CostCenterErrorCodes } from '../chip/chip.component';
import { TextInputLogic } from '../textinput/logic/text-input-logic';
import { FieldUtils, FocusHelper } from '@hcworkspace/ecui/utils-common';

import { FormsModule } from '@angular/forms';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';
import { TranslocoPipe } from '@jsverse/transloco';

export const ChipWbsBoxConsts = {
  maxLengths: {
    name: 30,
  },
};
// Chip in WBS bounding box in cost library creation wizard
@Component({
  selector: 'chip-wbsbox',
  templateUrl: './chip-wbsbox.component.html',
  styleUrls: ['./chip-wbsbox.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ChipComponent, FormsModule, TextInputErrorComponent, TranslocoPipe],
})
export class ChipWbsBoxComponent implements OnInit, AfterViewInit, OnChanges, AfterViewChecked {
  @Input() id: string;
  @Input() textInput: TextInputLogic;
  @Input() config: BaseChipConfig;
  @Input() wbsBoxTitle: string;
  // Multiple rows or single
  @Input()
  set multiple(value: boolean) {
    this.chipSelector.multiple = value;
  }
  // Must have id and name props
  @Input() maxLength: number;
  @Input() isReadOnly = true;
  @Input() isVisible = false;
  @Input() placeHolder: string;
  @Output() onCostCenter = new EventEmitter<any>();
  @Output() onCostCenterUpdate = new EventEmitter<any>();
  @Output() onCostCenterRemove = new EventEmitter<string>();
  @Output() onEditCostCenterRemove = new EventEmitter<string>();
  @Output() onTogglePlaceholder = new EventEmitter<any>();
  @Output() onErrorValidator = new EventEmitter<any>();
  //For Input Field
  @Input() backgroundColor: string;
  @Input() cssBorderBottom: string;
  placeHolderCache: string;
  @Input() includeMagicLabel: boolean;
  @Input() label: string;
  @Input() itemsSource: any[];
  // Remember Ids selected in step 1
  @Input() selectedWbsIds: string[];
  @Input() cssMarginBottom: string;
  @Input() cssMarginBtm: string;
  @Input() cssMarginBtmForError: string;
  items: ChipItem[] = [];
  private chipSelector = new ChipSelectionLogic();
  public consts = ChipWbsBoxConsts;
  public chipHasError: boolean;
  public focusHelper = new FocusHelper();
  private _costCenterErrorCode: string;
  private _costCenterErrorArgs: object | string[];
  @Input() isBubbleErrorToolTip = false;

  // Outputs
  @Output() onFocusEvent = new EventEmitter();
  @Output() onFocusOutEvent = new EventEmitter();
  @Output() onEditingCompletedEvent = new EventEmitter();
  @Input() restoreFocusOnError = false;
  @Input() escapeKeyReverts = false;

  @Output() selectedWbs = new EventEmitter();

  // Shortcuts
  private inputId: string;

  @ViewChildren(ChipComponent) chipComPonentChildrenList: QueryList<ChipComponent>;
  @ViewChild('inputElem') inputElem: ElementRef;

  constructor(private changeDetectionRef: ChangeDetectorRef) {
    this.textInput = new TextInputLogic();
    this.textInput.validatorBlur = () => this.validateNameBlur();
    this.textInput.validatorKey = () => this.validateNameKey();
  }

  ngOnInit(): void {
    this.placeHolderCache = this.placeHolder;
    this.inputId = this.id + '-input';
  }

  ngAfterViewInit() {
    //this.calculateWidth();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
    this.setBackgroundColor();
    this.setBorderBottom();
    this.setMarginBottom();
    this.setMarginBtm();
    this.setMarginBtmForError();
    this.calculateWidth();
    this.changeDetectionRef.detectChanges();
  }

  // Its first call is before ngOnInit's
  ngOnChanges(changes: SimpleChanges) {
    if (changes.itemsSource && changes.itemsSource.currentValue) {
      this.items.clear();
      this.addChips();
    }
  }

  private addChips() {
    this.itemsSource.forEach((i) => {
      this.addChip(i);

      // Apply selection (esp. after coming back from step 2)
      if (this.isReadOnly === true) {
        if (this.selectedWbsIds && this.selectedWbsIds.length > 0) {
          const id = this.selectedWbsIds.find((wid) => wid === i.id);
          if (id) {
            this.chipSelector.chipClicked(id, false, this.items);
          }
        }
      }
    });
  }

  private costCenterExists(updatedChipItem: ChipItem): boolean {
    const ln = FieldUtils.toLocaleLowerCase(updatedChipItem.text);
    return this.items.some((item) => item.id !== updatedChipItem.id && FieldUtils.toLocaleLowerCase(item.text) === ln);
  }

  updateChipItem(updatedChipItem: ChipItem) {
    if (this.costCenterExists(updatedChipItem)) {
      this.textInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
      this.onErrorValidator.emit(this.textInput.hasError);
      return;
    }
    this.textInput.errorCode = '';
    this.onErrorValidator.emit(false);
    this.onCostCenterUpdate.emit(updatedChipItem);
    this.textInput.validateBlur();
  }

  removeChip(chipId: string) {
    const item = this.items.mustFind((i) => i.id === chipId);
    this.items.remove(item);
    this.placeHolderText();
    //this.calculateWidth();
    this.checkClearDuplicateError();

    // Check duplicate among chips
    let dupItem: InputChipItem;
    for (let i = 0; i < this.items.length; i++) {
      const input = this.items[i] as InputChipItem;
      if (input.textInput.errorCode === CostCenterErrorCodes.costCenterAlreadyExists) {
        dupItem = input;
        break;
      }
    }
    if (dupItem) {
      const another = this.items.find((item) => item.id !== dupItem.id && item.text === dupItem.text);
      if (!another) {
        dupItem.textInput.errorCode = '';
        dupItem.chipItemError = undefined;
        this._costCenterErrorCode = undefined;
        const input = document.getElementById(dupItem.id + '-editor') as HTMLInputElement;
        if (input) {
          input.focus();
        }
      }
    }
    setTimeout(() => {
      const input = document.getElementById(this.id + '-input') as HTMLInputElement;

      if (input) {
        input.focus();
      }
    }, 250);

    this.onCostCenterRemove.emit(item.id);
  }

  checkClearDuplicateError() {
    if (this.textInput.errorCode === CostCenterErrorCodes.costCenterAlreadyExists) {
      if (this.items.length > 1) {
        const first = this.items[0];
        const ln = FieldUtils.toLocaleLowerCase(first.text);

        for (let i = 1; i < this.items.length; i++) {
          if (ln === FieldUtils.toLocaleLowerCase(this.items[i].text)) {
            return;
          }
        }
      }

      // Clear error
      this.textInput.errorCode = '';
      this.onErrorValidator.emit(false);
    }
  }

  removeEditingChip(chipId: string) {
    const item = this.items.mustFind((i) => i.id === chipId);
    this.items.remove(item);
    this.placeHolderText();
    //this.calculateWidth();
    this.checkClearDuplicateError();
    this._costCenterErrorCode = undefined;
    this._costCenterErrorArgs = undefined;
    setTimeout(() => {
      const input = document.getElementById(this.id + '-input') as HTMLInputElement;
      if (input) {
        input.focus();
      }
    }, 0);
    this.onEditCostCenterRemove.emit(item.id);
  }

  //disabled to edit chips while adding new chip
  disableEditWhileAdding(onResult) {
    if (onResult) {
      if (this.textInput.hasValue) {
        onResult(false);
      } else {
        onResult(true);
      }
    }
  }

  chipClicked(arg: [string, MouseEvent], chipItem: ChipItem) {
    //  Just use default impl.
    this.chipSelector.chipClicked(arg[0], arg[1].shiftKey, this.items);
    this.selectedWbs.emit(chipItem);
  }

  addChip(value: any) {
    if (value && value['name'] && value['name'].length > 0) {
      const item = this.config.createChipItem(`${value['id']}`, value['name']);
      this.items.push(item);
      this.placeHolderText();
    }
  }

  calculateWidth() {
    if (!this.inputElem) {
      return;
    }

    if (this.items.length === 0) {
      this.inputElem.nativeElement.style.width = '100%';
    } else {
      if (!this.inputElem.nativeElement.readOnly || this.textInput.hasValue) {
        this.inputElem.nativeElement.style.width = 'auto';
        this.inputElem.nativeElement.style.minWidth = '30px';

        setTimeout(() => {
          this.inputElem.nativeElement.style.width = `calc(100% - ${this.inputElem.nativeElement.offsetLeft + 5}px)`;
        });
      } else {
        this.inputElem.nativeElement.style.width = '0px';
        this.inputElem.nativeElement.style.minWidth = '0px';
      }
    }
  }

  onInputDivFocus() {
    if (!this.inputElem) {
      return;
    }
    let allowFocus = true;
    const chipComponentItems = this.chipComPonentChildrenList.toArray();
    if (chipComponentItems.length > 0) {
      chipComponentItems.forEach((element) => {
        if (element.isEditing) {
          allowFocus = false;
        }
      });
    }
    if (allowFocus) {
      const element = this.inputElem.nativeElement;

      if (element) {
        element.focus();
      }
    }
  }

  addingCostCenter() {
    if (this.textInput.hasValue && this.textInput.value.trim() !== '' && !this.textInput.hasError) {
      const value = this.textInput.value.trim().replace(/ +/g, ' ');
      this.focusHelper.requestFocusOnId('textInput');

      if (this.items && this.items.length > 0) {
        const existingItems = this.items.find((x) => x.text === value);
        const caseSensitiveItems = this.items.some((p) => FieldUtils.sameLocaleLowerCase(p.text, value));

        if (!existingItems && !caseSensitiveItems) {
          if (!this.textInput.hasError) {
            this.onCostCenter.emit(value);
            this.textInput.value = '';
          }
        } else {
          this.textInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
          this.onErrorValidator.emit(this.textInput.hasError);
        }
      } else {
        this.onCostCenter.emit(value);
        this.textInput.value = '';
      }

      const textInput = document.getElementById(this.id + '-input');
      if (textInput) {
        textInput.focus();
      }
    }
  }

  // event: KeyboardEvent;
  validateNameKey(): boolean {
    if (this.textInput.value.length > this.consts.maxLengths.name) {
      this.textInput.errorCode = 'chipNameMaxLength';
      this.textInput.errorArgs = { maxLength: this.consts.maxLengths.name };
      this.onErrorValidator.emit(this.textInput.hasError);
      return false;
    }
    this.textInput.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (this.items.length < 1 && !this.textInput.hasValue) {
      this.textInput.errorCode = 'fieldIsRequired';
      if (this.textInput.errorCode) {
        this.onErrorValidator.emit(this.textInput.hasError);
      }
      return false;
    }

    if (this.textInput.hasValue && this.textInput.value.length > this.consts.maxLengths.name) {
      this.textInput.errorCode = 'chipNameMaxLength';
      this.textInput.errorArgs = { maxLength: this.consts.maxLengths.name };
      this.onErrorValidator.emit(this.textInput.hasError);
      return false;
    }

    if (this.textInput.hasError) {
      return false;
    }

    return true;
  }

  onTabKeyAddCostCenter(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.addingCostCenter();
    }
  }

  editCompleted() {
    if (this.onEditingCompletedEvent) {
      this.onEditingCompletedEvent.emit();
    }
  }

  // TWINE will not support IE

  //   private setReadOnlyOnFocusIEFix(newFocusState: boolean) {
  //     // For ellipsis input to work on Edge
  //     // https://github.com/OfficeDev/office-ui-fabric-react/issues/831
  //     const input = document.getElementById(this.inputId) as HTMLInputElement;
  //     if (input) input.readOnly = !newFocusState || this.isReadOnly;
  //   }

  onFocus() {
    let allowFocus = true;
    const chipComponentItems = this.chipComPonentChildrenList.toArray();
    if (chipComponentItems.length > 0) {
      chipComponentItems.forEach((element) => {
        if (element.isEditing) {
          allowFocus = false;
        }
      });
    }
    if (allowFocus) {
      //this.setReadOnlyOnFocusIEFix(true);
      this.textInput.focused = true;
      this.onFocusEvent.emit();
      this.setInputWidth();
    }
  }

  setInputWidth() {
    if (!this.inputElem) {
      return;
    }

    this.inputElem.nativeElement.style.minWidth = '30px';

    if (this.items.length === 0) {
      this.inputElem.nativeElement.style.width = '100%';
      return;
    }
    if ((this.textInput.focused && !this.inputElem.nativeElement.readOnly) || this.textInput.hasValue) {
      this.inputElem.nativeElement.style.width = `calc(100% - ${this.inputElem.nativeElement.offsetLeft + 5}px)`;
    } else {
      this.inputElem.nativeElement.style.width = '0px';
      this.inputElem.nativeElement.style.minWidth = '0px';
    }
  }

  onFocusOut() {
    this.inputBlur();
    this.textInput.focused = false;
    if (this.textInput.hasValue) {
      return;
    }
    if (!this.textInput.hasError) {
      this.editCompleted();
      if (this.escapeKeyReverts) {
        this.textInput.commitChanges();
      }

      //this.setReadOnlyOnFocusIEFix(false);
    } else {
      if (this.restoreFocusOnError) {
        setTimeout(() => {
          const input = document.getElementById(this.inputId) as HTMLInputElement;
          if (input) {
            input.focus();
          }
        }, 10);
      } else {
        //this.setReadOnlyOnFocusIEFix(false);
      }
    }

    //if (!this.textInput.hasError) {
    this.setInputWidth();
    //}
    this.onFocusOutEvent.emit();
  }

  private inputBlur(): boolean {
    const valid = this.textInput.validateBlur();
    this.textInput.focused = true;
    return valid;
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Tab) {
      const reverseDirection = event.shiftKey;
      const me = document.activeElement as HTMLInputElement;
      this.textInput.tabDown = true;
      this.inputBlur();

      if (this.textInput.hasError) {
        // force focus back, but must let Tab do its natural thing, then we set it back a 10th of second later
        if (this.restoreFocusOnError) {
          setTimeout(() => {
            if (me) {
              me.focus();
            }
          }, 100);
        }
      } else {
        // if there is nowhere to tab to, do the editCompleted
        if (!this.getNextInputControl(me, reverseDirection)) {
          this.editCompleted();

          if (this.escapeKeyReverts) {
            this.textInput.commitChanges();
          }
        }
      }
    } else {
      this.textInput.tabDown = false;
    }
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter) {
      this.addingCostCenter();
    } else if (event.key) {
      if (!this.textInput.hasError) {
        this.onErrorValidator.emit(false);
      }
    }
    if (event.key === KeyboardEventKey.Enter) {
      // let me = document.activeElement as HTMLInputElement;
      // this.inputBlur();

      if (!this.textInput.hasError) {
        // let moved = this.simulateTabToNextInputControl(me);
        // // if we did not actually move, then do the editCompleted
        // if (!moved) {
        //   this.editCompleted();
        if (this.escapeKeyReverts) {
          this.textInput.commitChanges();
        }
        // }
        this.textInput.focused = true;
      }
    } else if (event.key === KeyboardEventKey.Enter) {
      if (this.escapeKeyReverts) {
        this.textInput.revertToOriginal();
      }
    } else if (event.key !== KeyboardEventKey.Enter) {
    }

    //this.calculateWidth();
  }

  getNextInputControl(
    activeElement: HTMLInputElement,
    reverseDirection: boolean = false
  ): HTMLInputElement | undefined {
    let nextInput: HTMLInputElement | undefined;

    try {
      const nodeList = document.querySelectorAll('input');
      const inputs = Array.prototype.slice.call(nodeList);
      const tabToInputs: HTMLInputElement[] = [];

      // copy the specific inputs we want to support tabbing to
      inputs.forEach((i) => {
        if (i.type === 'text') {
          tabToInputs.push(i);
        }
      });

      if (tabToInputs) {
        let index = -1;
        const activeIndex = tabToInputs.indexOf(activeElement);
        if (reverseDirection) {
          if (activeIndex === 0) {
            index = tabToInputs.length - 1;
          } else {
            index = activeIndex - 1;
          }
        } else {
          index = (activeIndex + 1) % tabToInputs.length;
        }

        if (index >= 0 && index < tabToInputs.length) {
          nextInput = tabToInputs[index];
        }
      }
    } catch (ex) {
      // TODO: what to do?
    }

    return nextInput;
  }

  setBackgroundColor(): void {
    if (!this.backgroundColor || this.textInput.focused) {
      this.backgroundColor = 'white';
    }
  }

  setBorderBottom(): void {
    if (!this.cssBorderBottom || this.textInput.focused || this.costCenterErrorCode) {
      this.cssBorderBottom = this.textInput.borderBottom;
    } else {
      this.cssBorderBottom = '3px solid transparent';
    }
  }

  setMarginBottom(): void {
    if (
      (!this.textInput.hasError && this.textInput.focused && this.textInput.value === undefined) ||
      (!this.textInput.hasError && this.textInput.focused && this.textInput.value === '')
    ) {
      this.cssMarginBottom = '128px';
    } else if (
      (!this.textInput.focused && this.textInput.value === undefined) ||
      (!this.textInput.focused && this.textInput.value === '')
    ) {
      this.cssMarginBottom = '131px';
    } else if (!this.textInput.focused && this.textInput.hasError) {
      this.cssMarginBtmForError = '0px';
    } else {
      this.cssMarginBottom = '0px';
    }
  }

  setMarginBtm(): void {
    if (this.textInput.focused && this.textInput.value && this.textInput.value !== '') {
      this.cssMarginBtm = '128px';
    } else if (!this.textInput.focused && this.textInput.value && this.textInput.value !== '') {
      this.cssMarginBtm = '131px';
    } else {
      this.cssMarginBtm = '131px';
    }
  }

  setMarginBtmForError(): void {
    if (this.textInput.focused && this.textInput.hasError) {
      this.cssMarginBtmForError = '128px';
    } else if (!this.textInput.focused && this.textInput.hasError) {
      this.cssMarginBtmForError = '131px';
    } else {
      this.cssMarginBtmForError = '0px';
    }
  }

  get getMarginBottom(): string {
    return this.cssMarginBottom;
  }

  get getMarginBtm(): string {
    return this.cssMarginBtm;
  }

  get getBorderBottom(): string {
    return this.cssBorderBottom;
  }
  get getMarginBtmForError(): string {
    return this.cssMarginBtmForError;
  }

  get getBackgroundColor() {
    if (this.backgroundColor && !this.textInput.focused) {
      return this.backgroundColor;
    } else {
      return 'white';
    }
  }

  placeHolderText() {
    if (this.items && this.items.length > 0) {
      this.placeHolder = '';
    } else {
      this.placeHolder = this.placeHolderCache;
    }
    if (this.onTogglePlaceholder) {
      this.onTogglePlaceholder.emit(this.items);
    }
  }

  get showMagicLabel(): boolean {
    return this.textInput.hasValue || this.items.length > 0;
  }

  errorEditingChip(error: any) {
    if (error.code.length > 0) {
      this._costCenterErrorCode = error.code;
      this._costCenterErrorArgs = error.args;
    } else {
      this._costCenterErrorCode = undefined;
    }

    this.onErrorValidator.emit(error.code.length > 0);
  }

  get costCenterErrorCode() {
    return this.textInput.hasError ? this.textInput.errorCode : this._costCenterErrorCode;
  }
  get costCenterErrorArgs() {
    return this.textInput.hasError ? this.textInput.errorArgs : this._costCenterErrorArgs;
  }

  get isEditedChipFocused(): boolean {
    if (this.chipComPonentChildrenList) {
      const items = this.chipComPonentChildrenList.toArray();
      const item = items.find((item) => item.isEditing);

      if (item) {
        return item.editInputFocus;
      }
    }

    return false;
  }
}
