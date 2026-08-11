import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  AfterViewChecked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { InputUtils } from '../common/input-utils';
import { KeyboardEventKey } from '../common/keyboard';
import { SpreadsheetClipboard } from '../../spreadsheet-clipboard/spreadsheet-clipboard';

import { TextInputLogic } from './logic/text-input-logic';
import { NgClass, NgStyle } from '@angular/common';
import { InputLabelComponent } from '../input-label/input-label.component';
import { FormsModule } from '@angular/forms';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { TextInputErrorComponent } from './text-input-error/textinput-error.component';

@Component({
  selector: 'text-input',
  templateUrl: './textinput.component.html',
  styleUrls: ['./textinput.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [InputLabelComponent, NgClass, NgStyle, FormsModule, ClickOnEnterOrSpaceDirective, TextInputErrorComponent],
})
export class TextInputComponent implements OnInit, AfterViewInit, AfterViewChecked {
  @ViewChild('input', /* TODO: add static flag */ { read: ElementRef, static: true }) input: ElementRef;

  @Input() id: string;
  @Input() dataTestField: string;
  // TODO: Wrap A6's FormControl inside TIL
  @Input() textInput: TextInputLogic;
  @Input() placeHolder = '';
  @Input() set title(value: string) {
    this._title = value;
  }
  @Input() maxLength: number;
  @Input() disabled: boolean;
  @Input() isReadOnly = false;
  @Input() isReadOnlyCell = false;
  @Input() shouldCompactSpaces = true;
  @Input() isEditingComplete = false;
  @Input() notifyChangesOnInput = false; //set to true to get notified on input (every time text is changed) in addition to when focusout

  // Event
  @Input() escapeKeyReverts = false;
  @Input() restoreFocusOnError = false;
  @Input() simulateNextInputControlOnEnter = true;
  @Input() asterisk = false;

  // Icons
  @Input() icon: string;
  @Input() iconIsMaterial: boolean;
  @Input() leftIcon: string;
  @Input() leftIconFontSize: number;
  @Input() rightIcon: string;
  @Input() rightIconIsMaterial: boolean;
  @Input() iconSize: string;
  @Input() isSvgIcon = false;
  @Input() isSvgAlign = false;
  @Input() rightIconTabIndex: string;

  // Label
  @Input() label: string;
  @Input() alwaysShowLabel = false;
  @Input() includeMagicLabel: boolean;

  @Input() isBubbleErrorToolTip = false;
  @Input() cursor: string;

  @Input() dontCompleteWhenLoseFocus: boolean; //for Find command: only commit when press Enter

  // Size
  get divHeight(): string {
    if (this._divHeight !== undefined) {
      return this._divHeight;
    }
    return this.isCssMedium ? '37px' : '48px';
  }
  @Input() set divHeight(height: string) {
    this._divHeight = height;
  }
  private _divHeight: string;
  private _title = '';

  // For some reason, if parent is wide (> 345px), 100% in CSS may not work, so add this prop to set exact width
  @Input() divWidth = '100%';

  // Styles/classes
  @Input() inheritBackground = false;
  @Input() cssBorderBottom: string;
  @Input() isCssMedium = false;
  @Input() isCssNoBorder = false;
  @Input() isFlatBorder = true;
  @Input() isCssTextInput = false;
  @Input() leftIconColor: string;
  // Keep this in order to bump out class's
  @Input() backgroundColor: string;

  // Allow the display the autocomplete as static text, so it behaves like a readonly/disabled autocomplete but without
  // the ugly coloring of those states. This is handy for when the autocomplete acts as a framed label.
  @Input() staticText = false;

  //right text
  @Input() rightPlaceholder: string;
  @Input() rightLabel = true;
  @Input() isRightLabelReadOnly = true;
  @Input() rightTextSize: string;
  @Input() rightTextTitle: string;

  // Outputs
  @Output() focus = new EventEmitter();
  @Output() focusout = new EventEmitter();
  @Output() editingComplete = new EventEmitter<boolean>();
  @Output() inputTextChanged = new EventEmitter(); // this notcommiting a change - it simple reports that some change to the content of the text
  @Output() onKey = new EventEmitter<KeyboardEvent>();
  @Output() keyDown = new EventEmitter<KeyboardEvent>(); // in case you need to be more control
  @Output() keyUp = new EventEmitter<KeyboardEvent>(); // in case you need to be more control
  @Output() rightIconClick = new EventEmitter<any>();
  @Output() initialized = new EventEmitter();
  @Output() escape = new EventEmitter();
  @Output() collapseDropdown = new EventEmitter();

  private _fieldChangeTimer: number | undefined;
  private changeDetectionRef: ChangeDetectorRef;
  private clipboard: SpreadsheetClipboard;

  get liveBorderBottom() {
    if (this.textInput) {
      if (this.textInput.hasError) {
        return '2px solid #E72B2D';
      } else if (this.textInput.focused && (!this.isReadOnly || this.isReadOnlyCell)) {
        return '2px solid #009AD9';
      } else if (this.textInput.focused && this.isReadOnly && !this.isReadOnlyCell) {
        return '2px solid #C0D9D9';
      } else if (!this.isCssNoBorder) {
        return '1px solid #EAEAEF';
      }
    }
    return 'none';
  }

  get liveBackgroundColor() {
    if (this.staticText) {
      return this.inheritBackground ? 'inherit' : 'white';
    } else if (this.textInput.focused && !this.isReadOnly && !this.isRightLabelReadOnly) {
      return 'white';
    } else if (this.inheritBackground) {
      return 'inherit';
    } else if (this.disabled) {
      return '#F3F3F7';
    } else if (this.isReadOnly && this.isRightLabelReadOnly && !this.isReadOnlyCell) {
      return '#e3e3e5';
    }

    return 'white';
  }

  get liveColor() {
    if (this.disabled) {
      return '#9D9DA6';
    }

    return '#363545';
  }

  constructor(changeDetectionRef: ChangeDetectorRef, clipboard?: SpreadsheetClipboard) {
    this.changeDetectionRef = changeDetectionRef;
    this.clipboard = clipboard;
  }

  ngAfterViewChecked() {
    this.setBackgroundColor();
    this.setBorderBottom();
    this.changeDetectionRef.detectChanges();
  }

  get title() {
    return this._title;
  }

  ngOnInit() {}

  ngAfterViewInit() {
    this.initialized.emit();
  }

  clickRightIcon() {
    if (!this.disabled && !this.staticText) {
      this.rightIconClick.emit(null);
    }
  }

  editCompleted() {
    this.editingComplete.emit(this.textInput.hasChanges || this.textInput.userTypedSinceLastCommit);
  }

  setReadOnlyOnFocusIEFix(newFocusState: boolean) {
    // For ellipsis input to work on Edge
    // https://github.com/OfficeDev/office-ui-fabric-react/issues/831
    const input = document.getElementById(this.id) as HTMLInputElement;
    if (input) {
      input.readOnly = !newFocusState || this.isReadOnly;
    }
  }

  autoFocus(initValue: boolean) {
    if (initValue) {
      this.textInput.setInitialValue('');
    }
    setTimeout(() => this.doFocus(), 250);
  }

  doFocus() {
    const input = document.getElementById(this.id) as HTMLInputElement;
    if (input) {
      input.focus();
      this.onFocus();
    }
  }

  onInput() {
    // makes sense to capture whenever the user makes a change here, and this will also catch pasting data into the edit
    this.textInput.userTypedSinceLastCommit = true;
    if (this.textInput.completeEditAfterMillisecondDelay && this._fieldChangeTimer == undefined) {
      this._fieldChangeTimer = window.setTimeout(
        () => this.fieldChangeTimerExpired(),
        this.textInput.completeEditAfterMillisecondDelay
      );
    }

    if (this.notifyChangesOnInput) {
      this.editCompleted();
      this.textInput.commitChanges();
      this.focusout.emit(); //recieve focusout notification every time text is changed
    }

    this.inputTextChanged.emit();
  }

  onClick() {
    // the (click) event used to call onFocus(), which I think is wrong - it means you cannot easilly move the carat around the text
  }

  onFocus() {
    this.setReadOnlyOnFocusIEFix(true);
    if (!this.disabled && !this.staticText) {
      this.textInput.focused = true;
      this.input.nativeElement.select();
      this.focus.emit(this);
    }
    // this.input.nativeElement.focus();
  }

  private compactSpaces() {
    if (this.shouldCompactSpaces) {
      this.textInput.value = this.textInput.value ? this.textInput.value.trim().replace(/ +/g, ' ') : '';
    }
  }

  onFocusOut() {
    this.focusout.emit();
    this.compactSpaces();
    this.validateBlurAndClearFocus();

    if (!this.textInput.hasError || this.isEditingComplete) {
      if (this.textInput.hasChanges || this.isEditingComplete) {
        if (this._fieldChangeTimer !== undefined) {
          window.clearTimeout(this._fieldChangeTimer);
          this._fieldChangeTimer = undefined;
        }
        if (!this.dontCompleteWhenLoseFocus) {
          this.editCompleted();
        }
        this.textInput.commitChanges();
        //}
        this.setReadOnlyOnFocusIEFix(false);
      }
    } else {
      // on error, focus can be (optionally!) forced back to the input
      if (this.restoreFocusOnError) {
        // Retain focus regardless tab down or not
        // FF requires setTimeout for focus to work
        setTimeout(() => {
          const input = document.getElementById(this.id) as HTMLInputElement;
          if (input) {
            input.focus();
          }
        }, 10);
      } else {
        this.setReadOnlyOnFocusIEFix(false);
      }
    }
  }

  onContextMenu(event: MouseEvent) {
    // TODO: some day implement our own context menu with cut/copy/paste/delete, but it must integrate with the TWINE clipboard
    event.preventDefault();
  }

  onKeyDown(event: KeyboardEvent) {
    this.keyDown.emit(event);

    if (event.key == KeyboardEventKey.F3) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    const isTab = event.key === KeyboardEventKey.Tab;

    if (isTab) {
      this.textInput.tabDown = true;
      this.validateBlurAndClearFocus();

      if (this.textInput.hasError && this.restoreFocusOnError) {
        // force focus back, but must let Tab do its natural thing, then we set it back a 10th of second later
        event.preventDefault();
        event.stopPropagation();
        this.onFocus();
      } else {
        // if there is nowhere to tab to, do the editCompleted
        // DW 7/18/2019: Don't do this check since browser will tab to next (or nothing) anyway. Moreover, it'll cause problems like:
        // A cost center chip won't be created upon tabbing on input IF the CL has no items (hence inputs to tab to)
        /*let reverseDirection = event.shiftKey;
                let me = document.activeElement as HTMLInputElement;
                if (!this.getNextInputControl(me, reverseDirection)) */
        {
          // this.editCompleted();
          //if (this.escapeKeyReverts)
          //    this.textInput.commitChanges();
        }
      }
    } else {
      this.textInput.tabDown = false;
    }
  }

  onKeyUp(event: KeyboardEvent) {
    this.onKey.emit(event);
    this.keyUp.emit(event);

    if (this._fieldChangeTimer !== undefined) {
      window.clearTimeout(this._fieldChangeTimer);
      this._fieldChangeTimer = undefined;
    }

    const isTab = event.key === KeyboardEventKey.Tab;
    const isEnter = event.key === KeyboardEventKey.Enter;
    const isEscape = event.key === KeyboardEventKey.Escape;
    const isModifier =
      event.key === KeyboardEventKey.Shift ||
      event.key === KeyboardEventKey.Control ||
      event.key === KeyboardEventKey.Alt;

    if (isEnter) {
      const me = document.activeElement as HTMLInputElement;
      this.compactSpaces();
      this.validateBlurAndClearFocus();

      if (!this.textInput.hasError) {
        // Complete edit first
        this.editCompleted();
        // Then commit changes (can't revert after Enter)
        this.textInput.commitChanges();

        this.setReadOnlyOnFocusIEFix(false);
        this.focusout.emit();

        // Then check next control
        if (this.simulateNextInputControlOnEnter) {
          this.simulateTabToNextInputControl(me);
        } else {
          const focusable = Array.from(
            document.querySelectorAll(
              'button:enabled, [href]:enabled, input:enabled, select:enabled, textarea:enabled, [tabindex]:not([tabindex="-1"])'
            )
          );

          if (focusable && focusable.length > 0) {
            let index = focusable.findIndex((f) => f === me);
            if (index > -1) {
              index = index + 1;
              if (!(index < focusable.length)) {
                index = 0;
              }

              const element = focusable[index] as HTMLElement;

              if (element && this.textInput.value == '') {
                element.focus();
              } else if (this.textInput.value != '') {
                this.textInput.focused = true;
                this.onFocus();
              }
            }
          }
        }
      } else {
        // Retain focus
        this.onFocus();
      }
    } else if (isEscape) {
      if (this.escapeKeyReverts) {
        event.stopImmediatePropagation();
        this.textInput.revertToOriginal();
        this.collapseDropdown.emit();
      } else {
        this.escape.emit();
      }
    } else if (event.ctrlKey) {
      if (event.key === 'x' || event.key === 'c') {
        if (this.input.nativeElement) {
          const selectedText = InputUtils.getSelectedText(this.input.nativeElement);
          if (selectedText && this.clipboard) {
            this.clipboard.clear();
            this.clipboard.clipboardRawTextEntry = selectedText;
          }
        }
      }
    } else if (!isTab && !isModifier) {
      const isTextChangeKey =
        event.key.length === 1 || event.key === KeyboardEventKey.Backspace || event.key === KeyboardEventKey.Delete;
      // Validate input, but let event bubble
      // moved the validation to the value setter
      //this.textInput.validateKey();
      if (isTextChangeKey) {
        this.textInput.userTypedSinceLastCommit = true;
        if (this.textInput.completeEditAfterMillisecondDelay) {
          this._fieldChangeTimer = window.setTimeout(
            () => this.fieldChangeTimerExpired(),
            this.textInput.completeEditAfterMillisecondDelay
          );
        }
      }
    }
  }

  private fieldChangeTimerExpired() {
    window.clearTimeout(this._fieldChangeTimer);
    this._fieldChangeTimer = undefined;
    if (!this.textInput.hasError) {
      this.editCompleted();
      this.textInput.commitChanges();
    }
  }

  private simulateTabToNextInputControl(activeElement: HTMLInputElement): boolean {
    const next = this.getNextInputControl(activeElement);
    if (next) {
      next.focus();
    }

    return next !== undefined;
  }

  // DW: This just gets next input, but ignores next tabindex, hence may skip combo LHS to input!
  private getNextInputControl(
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
      console.log('Exception in getNextInputControl');
    }

    return nextInput;
  }

  public validateBlurAndClearFocus(): boolean {
    // To avoid confusion, just validate but don't retain focus
    const valid = this.textInput.validateBlur();

    // Required for bottom border
    this.textInput.focused = false;

    return valid;
  }

  setBackgroundColor(): void {
    if (!this.backgroundColor || this.textInput.focused) {
      this.backgroundColor = 'white';
    }
  }

  setBorderBottom(): void {
    if (!(this.cssBorderBottom && !this.textInput.focused)) {
      this.cssBorderBottom = this.textInput.borderBottom;
    } else {
      //this.cssBorderBottom = 'white';
    }
  }

  get getBorderBottom(): string {
    //if (this.cssBorderBottom && !this.textInput.focused)
    //    return this.cssBorderBottom;
    ////else
    ////    return this.textInput.borderBottom;
    return this.cssBorderBottom;
  }

  get getBackgroundColor() {
    if (this.backgroundColor && !this.textInput.focused) {
      return this.backgroundColor;
    } else {
      return 'white';
    }
  }
}
