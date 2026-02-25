import { Component, Input, Output, AfterViewInit, EventEmitter, ViewChild } from "@angular/core"
import { BaseComboComponent } from "../combobox/base-combo.component";
import { CodeNumberAndNameSearchType, ISearchType, SearchProvider, SuggestionSelection } from "./search-providers";
import { TextInputLogic, TextInputLogicMode } from "../textinput/logic/text-input-logic";
import { KeyboardEventKey } from '../common/keyboard';
import { TextInputComponent } from "../textinput/textinput.component";
import { NgClass } from "@angular/common";
import { InputLabelComponent } from "../input-label/input-label.component";
import { JQueryEventToDomEventDirective } from "@hcworkspace/ecui/utils-common";
import { ClickOnEnterOrSpaceDirective } from "@hcworkspace/ecui/utils-common";
import { TextInputErrorComponent } from "../textinput/text-input-error/textinput-error.component";

// AutoCompleteComponent auto-completes a user's input for places or names, by providing suggestions for the user to choose one from.
// A place could be the location of a project or the address of a customer's client, and it gets suggestions from provides like Google Places DB or equivalent.
// A name could be an architect's or a client's. It remembers names ever entered by the customer's users, finds matching ones, and displays them as suggestions.
//
// It may support auto-completion of person input.
// Or use bootstrap stuff like this: https://stackoverflow.com/questions/11979771/twitter-bootstrap-inline-input-with-dropdown
// Or Wijmo's: http://demos.wijmo.com/5/angular2/inputintro/inputintro/
@Component({
    selector: "auto-complete",
    templateUrl: "./auto-complete.component.html",
    styleUrls: ['./auto-complete.component.css', '../bs-dropdown/base-dropdown/base-dropdown.css', '../bs-combobox/bs-combobox.component.css', '../textinput/textinput.component.css'],
    imports: [InputLabelComponent, JQueryEventToDomEventDirective, NgClass, ClickOnEnterOrSpaceDirective, TextInputComponent, TextInputErrorComponent]
})
export class AutoCompleteComponent extends BaseComboComponent<ISearchType> implements AfterViewInit {  
    @Input() searchProvider: SearchProvider;
    @Input() textInput: TextInputLogic;
    @Input() maxLength: number;
    @Input() overrideCss = false;
    @Input() isCssNoBorder = false;
    @Input() includeMagicLabel: boolean;
    @Input() label: string;
    @Input() alwaysShowLabel = false;
    @Input() isBubbleErrorToolTip = false;
    // Turn it off for callers like DEL to get suggestions themselves
    @Input() shouldGetSuggestions = true;
    @Input() autoFocus = false;

    //Turn off the errors for location,client name,architect,client address field in project screen
    @Input() turnOffError = false;

    @Input() specialCharacterValidation = false;
    @Input() restrictedSpecialCharacter: RegExp;
    @Input() fieldName: string;
    @Input() specialCharacterErrorCode: string;
    @Input() specialCharacterErrorArgs: string;
    @Input() fieldNameOfSuggestions1: string;
    @Input() fieldNameOfSuggestions2: string;
    // Workaround for FlexGrid
    @Input() usedByFlexGrid = false;
    // Dropdown shows/hides
    @Output() dropdownChanged = new EventEmitter<boolean>();
    // Event
    @Input() escapeKeyReverts = false;

    // Width of dropdown; use 100% to match width of the box
    @Input() menuWidth: string;
    @Input() menuHeight: string;
    @Input() alignMenuRight = true;
    @Input() itemTextAlign: string;
    @Input() itemFontSize = '14px';
    // Size
    @Input() width: string;
    @Input() height = '2.5em';
    @Input() border : string;

    @Input() leftIcon: string;
    @Input() leftIconFontSize: number;
    @Input() leftIconColor: string;
    // Copied from combo-box
    //focused = false;
    //hoverErrorIcon = false;
    @Input() isReadOnly = false;
    @Input() isReadOnlyCell = false;
    @Input() items: any[];
    @Input() dataTestField: string;
    @Input() dropListSelectedIndex = 0;

    // optional for text-input
    @Input() rightPlaceholder: string;
    @Input() rightLabel = true;
    @Input() isRightLabelReadOnly = true;
    @Input() rightTextSize: string;
    @Input() rightTextTitle: string;
  

    dropdownFocused = false;
    isSelected = false;
    // If true, hitting Enter will select 1st valid search result
    // Turn it off if entering new value is allowed
    clickOnEnter = true;
    private visByRightIcon = false;
    tabPressed = false;

    get inputDivHeight(): string {
        if (this._inputDivHeight !== undefined) {
            return this._inputDivHeight;
        }
        return this.overrideCss ? '37px' : '48px';
    }
    @Input() set inputDivHeight(height: string) {
        this._inputDivHeight = height;
    }
    _inputDivHeight: string;

    @Input() iconSize: string = "24px";
    // Custom class for the box
    @Input() comboClass = 'combo-outer';
    @Input() inheritBackground = false;
    @Input() noSortNeeded = false;
    @ViewChild('searchTextInput') searchTextInput: TextInputComponent;

    @Output() suggestionSelected = new EventEmitter<SuggestionSelection>();
    @Output() suggestionEntered = new EventEmitter<string>();
    @Output() focusEventAutoComplete = new EventEmitter();
    @Output() editingComplete = new EventEmitter<string>();

    get backgroundColor() {
        if (this.inheritBackground) {
            return 'inherit';
        } else if (this.disabled) {
            return '#F9F9FB';
        }

        return 'white';
    }

    get color() {
        return this.disabled ? '#9D9DA6' : '#363545';
    }

    // TItem overrides
    protected get itemsSource(): Array<ISearchType> { return this.suggestions; }
    protected itemToString(item: ISearchType) { return item.toString(); }

    ngAfterViewInit() {
        if (this.searchProvider) {
            this.searchProvider.suggested.subscribe(
                (acId: string) => {
                    // Latter is when user types quickly and tabs out, ignore suggestions from server
                    if (acId === this.id && !this.tabPressed)
                        this.gotSuggestions();
                });
        }
    }

    OnDestroy() {
        //you wouldn't think this was necessary, but it is!
        this.textInput.errorCode = "";
    }

    get suggestions(): Array<ISearchType> {
        if (!this.disabled)
            return this.searchProvider ? this.searchProvider.suggestions : undefined;
        else
            this.hideDropdown();
    }

    // playing around with dealing with number plus string display  
    suggestionIsNumberAndString(suggestion: ISearchType): boolean {
      return suggestion instanceof CodeNumberAndNameSearchType;
    }

    suggestionToNumberAndString1(suggestion: ISearchType): string {
      const text = this.suggestionToString(suggestion);
      const parts = text.split('\t');
      return parts[0] ?? '';
    }
    suggestionToNumberAndString2(suggestion: ISearchType): string {
      const text = this.suggestionToString(suggestion);
      const parts = text.split('\t');
      return parts[1] ?? '';
    }

    suggestionToString(suggestion: ISearchType): string {
        if (typeof suggestion === "object" && this.fieldNameOfSuggestions1) {
            let text = "";
            if (suggestion[this.fieldNameOfSuggestions1]) {
                text = suggestion[this.fieldNameOfSuggestions1].toString();
            }

            if (this.fieldNameOfSuggestions2 && suggestion[this.fieldNameOfSuggestions2]) {
                if (text)
                    text += " ";
                text += suggestion[this.fieldNameOfSuggestions2].toString();
            }
            return text;
        }
        else {
            return suggestion.toString();
        }
    }

    suggestionToTextInputValue(suggestion: ISearchType): string {
      if (typeof suggestion === "object" && this.fieldNameOfSuggestions1) {
          let text = "";
          if (suggestion[this.fieldNameOfSuggestions1]) {
              text = suggestion[this.fieldNameOfSuggestions1].toString();
          }

          if (this.fieldNameOfSuggestions2 && suggestion[this.fieldNameOfSuggestions2]) {
              if (text)
                  text += " ";
              text += suggestion[this.fieldNameOfSuggestions2].toString();
          }
          return text;
      }
      else {
          return suggestion.getValueText ? suggestion.getValueText() : suggestion.toString();
      }
    }

    private enterSuggestion() {
        const option = this.suggestions.find(i=> this.suggestionToTextInputValue(i) === this.textInput.value)
        if (this.tabPressed && !this.textInput.hasError && this.searchProvider.suggestions.length > 0 && !option) {
            if (this.searchProvider.suggestions[0].text) {
                this.textInput.value = this.searchProvider.suggestions[0].text;
            } else if (this.searchProvider.suggestions[0].namedValue && this.searchProvider.suggestions[0].namedValue.name) {
                this.textInput.value = this.searchProvider.suggestions[0].namedValue.name;
            } else if (this.fieldNameOfSuggestions1) {
                this.textInput.value = this.suggestionToTextInputValue(this.searchProvider.suggestions[0]);
            }
        }
        if(option && this.tabPressed) {
            let index = this.suggestions.findIndex((suggestion) => this.suggestionToTextInputValue(suggestion) === this.textInput.value);
            const value = this.searchProvider.suggestions[index].text;
            if (value) {
              this.textInput.value = this.searchProvider.suggestions[index].text;
            }
            // Commenting the below code because of MEPTW-4222
            // if (this.searchProvider.suggestions[0].namedValue.name) {                
            //     this.textInput.value = this.searchProvider.suggestions[0].namedValue.name;
            // }
        }
        this.suggestionEntered.emit(this.id);
        //this.hideDropdown();
    }

    selectSuggestion(suggestion: ISearchType, event? : MouseEvent) {
        if (event && event.stopPropagation) {
            event.stopPropagation();
        }

        //console.log(`ac.selectSuggestion: ${this.id}, ${suggestion.toString()}`);
        const sel = new SuggestionSelection();
        sel.suggestion = suggestion;
        sel.sender = this.id;
        this.suggestionSelected.emit(sel);
        this.textInput.errorCode = "";
        this.isSelected = true;
        this.hideDropdown();
        if (this.textInput.logicMode === TextInputLogicMode.Text)
          this.textInput.value = this.suggestionToTextInputValue(suggestion);
        else
          this.textInput.parseNumberValues(this.suggestionToTextInputValue(suggestion), true);

        // Can be used Later
        // this.textInput.focused = false;
        // this.dropdownFocused = false;
    }

    checkForClosed() {
        setTimeout(() => {
            if (!this.textInput.focused && !this.dropdownFocused) {
                this.hideDropdown();
                //console.log("autocomplete forced close")
            }
        }, 500);
    }

    onMouseDownList(event: MouseEvent) {
        this.dropdownFocused = true;
    }

    onFocusOut(event : FocusEvent) {
        //console.log(`autocomplete onFocusOut`);

        // Commented out since it interfers w/ clicking an item in the dropdown
        /*if (!this.textInput.hasError) {
            this.enterSuggestion();
        }*/

        if (!this.dropdownFocused)
            this.textInput.focused = false;

        if (!this.usedByFlexGrid) {
            //Due to 3063 made this changes...not emiting editingcomplete here
            setTimeout(() => {
                if (!this.textInput.focused && !this.dropdownFocused) {
                    const dropdown = document.getElementById(this.id + "DropDown");
                    if (dropdown && dropdown.classList.contains('show'))
                        dropdown.classList.remove('show');
                }
            }, 500);
            // Commenting the below line for MEPTW-3619
            // this.suggestionEntered.emit(this.id);

            this.textInput.errorCode = '';
            if (this.fieldNameOfSuggestions1 && this.textInput.hasValue && this.items && this.items.length) {
                const value = this.textInput.value.toLowerCase();
                const found = this.items.find(i => this.suggestionToTextInputValue(i).toLocaleLowerCase().indexOf(value) >= 0);
                if (!found)
                    this.textInput.errorCode = 'noMatchesFound';
            } else if (this.textInput.hasValue) {
                const value = this.searchProvider.getEnteredValue(this.textInput.value);
                if (!value && !this.turnOffError && this.textInput.hasChanges) {
                
                const option = this.suggestions.find(i=> this.suggestionToTextInputValue(i) === this.textInput.value)
                if (!option){
                    this.textInput.errorCode = 'noMatchesFound';
                }
                
                }
                
            }
        }
        else { //usedByFlexGrid 
            if (!this.dropdownFocused && !this.textInput.errorCode) {
                this.enterSuggestion();
            }
        }

        //this.hideDropdown();

        /*if (this.textInput.hasError) {
            this.visible = false;
            return;
        }

        // Input lost focus in 2 cases: Tab out or click out
        if (this.textInput.tabDown) {
            // Case 1, do nothing
            return;
        }

        // Case 2 could be a bit complicated since user can click different elements outside the input
        if (this.suggestions.length > 0) {
            // Is mouse hovering on suggestions?
            if (!this.hoverRow && !this.visByRightIcon) {
                // No, so close results
                // Can't clear input since it can't tell the lost is from clicking the right button or outside
                this.visible = false;
                this.clearScroll();
            }
            // Don't close suggestions since the user may be about to click a row
        }*/
        // Don't send suggestion as entered since the user may click right button and then back
    }

    onFocus() {
        if ( ! this.searchProvider) {
          console.log("autocomplete missing searchProvider");
        }


        //console.log(`autocomplete onFocus`);
        //this.setReadOnlyOnFocusIEFix(true);
        this.textInput.focused = true;
        this.visible = !document.getElementById(this.id + "DropDown")?.classList.contains('show');

        if (this.searchProvider.suggestions?.length > 0 && this.textInput.value?.length > 0) {
            if (this.textInput.errorCode === "noMatchesFound")
                this.textInput.errorCode = "";
        }
        this.searchProvider.reloadSuggestions(this.noSortNeeded);
        if (this.visible && this.tabPressed) {
            setTimeout(() => this.showDropdown(), 250);
        }
        //this.focus.emit(this);
        if (this.focusEventAutoComplete) {
            this.focusEventAutoComplete.emit();
        }
        // Commenting the below line for MEPTW-3619
        // this.suggestionEntered.emit(this.id)
    }

    onFocusDropdown() {
        this.dropdownFocused = true;
        this.textInput.errorCode = "";
        //console.log("dropdown focus");
    }

    onBlurDropdown() {
        this.dropdownFocused = false;

        // WHY sets errorCode???
        //this.textInput.errorCode = "noMatchesFound";
        if(this.isSelected){
            this.textInput.errorCode = "";
            this.isSelected = false;
        }

        if (!this.usedByFlexGrid)
            this.checkForClosed();
        // Commenting the below line for MEPTW-3619
        // this.suggestionEntered.emit()

        this.textInput.errorCode = '';
        if (this.fieldNameOfSuggestions1 && this.textInput.hasValue && this.items && this.items.length) {
            const value = this.textInput.value.toLowerCase();
            const found = this.items.find(i => this.suggestionToTextInputValue(i).toLocaleLowerCase().indexOf(value) >= 0);
            if (!found)
                this.textInput.errorCode = 'noMatchesFound';
        } else if (this.textInput.hasValue) {
          const value = this.searchProvider.getEnteredValue(this.textInput.value);
          if (!value) {
            this.textInput.errorCode = 'noMatchesFound';
          }
        }
    }

    onBlurTextInput() {
        this.textInput.focused = false;
    }

    isTextSelected(input: HTMLInputElement) : Boolean{
        if (typeof input.selectionStart === "number")
          return input.selectionStart === 0 && input.selectionEnd === input.value.length;
    }

    onKeyDown(event: KeyboardEvent) {
        //MEPTW-2483
        // if (event && event.stopPropagation) {
        //     event.stopPropagation();
        //     event.cancelBubble = true;
        // }

        //this.onKeyDownExtra(event);

        /**
         * MEPTW-3015
         * Just carve out the below fix from text-input component and placed it here
         */
        // MEPTW-2877 commenting this out. We shouldn't be doing anything special with the space key.
        // const isSpace = (event.key === KeyboardEventKey.Space);
        // if(this.textInput.value) {
        //   const input = this.searchTextInput.input.nativeElement as HTMLInputElement;
        //     if (input) {
        //        input.focus();
        //     }
        //     if (input && this.isTextSelected(input) === true) {
        //          if (isSpace)
        //              return false;
        //     }
        // }

        if (this.textInput.hasError) {
            this.visible = false;
            return;
        }

        if (event.key === KeyboardEventKey.Tab) {
            this.tabPressed = false;
            this.enterSuggestion();
            this.textInput.tabDown = false;
            this.clickOnEnter = true;
            return;
        }

        if (event.key === KeyboardEventKey.Enter) {
            this.tabPressed = true;
            this.enterSuggestion();
            this.textInput.tabDown = false;
            this.clickOnEnter = true;
            return;
        }

        if (event.key === KeyboardEventKey.ArrowDown) {
            var element = document.getElementById(this.id + "Suggestion" + "0");
            this.onFocusDropdown();

            if (element) {
                element.focus();
                this.dropListSelectedIndex = 0;
            }

            event.preventDefault();
            event.stopPropagation();
            this.clickOnEnter = false;
            this.textInput.tabDown = false;
            return;
        }

        // switch (event.keyCode) {
        //     case Key.Enter:
        //         if (this.keyIndex > -1)
        //             this.selectSuggestion(this.suggestions[this.keyIndex]);
        //         break;
        // }
    }

    onKeyUp(event: KeyboardEvent) {
        //console.log(`ac.onKeyUp: ${event.keyCode}, ${this.id}, ${this.textInput.hasError}`);
        /*if (this.textInput.hasError) {
            this.visible = false;
            return;
        }*/
        // if (event && event.stopPropagation && event.keyCode !== Key.Escape) {
        //     event.stopPropagation();
        // }

        // if (event && event.preventDefault) {
        //     event.preventDefault();
        // }
        if (event.key === KeyboardEventKey.Escape || event.key === KeyboardEventKey.Enter) {
            this.hideDropdown();
        }

        if (event.key === KeyboardEventKey.Tab) {
            this.tabPressed = false;
        }

        if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            // if (!this.textInput.hasError) {
            //    this.enterSuggestion();
            //    //this.hideDropdown();
            // }
        } else if (event.key !== KeyboardEventKey.ArrowDown && event.key !== KeyboardEventKey.ArrowUp) {
            this.textInput.errorCode = "";
            if(!this.textInput.hasValue && this.textInput.value?.length === 0) {
                this.gotSuggestions();
            }
            // Ignore Tab since it can be fired from previous element!
            // Get and show suggestions if any
            //if (this.textInput.hasValue) {   blank now means unfiltered: show all the suggestions
              if (this.textInput.userTypedSinceLastCommit) {
                if (this.shouldGetSuggestions) {

                    this.showDropdown();

                    let ret = 0;
                    if (this.fieldNameOfSuggestions1 && this.items) {
                        this.searchProvider.suggestions = [];
                        this.items.forEach(i => this.searchProvider.suggestions.push(i));
                        let searchFor = this.textInput.value.toLowerCase();
                        this.searchProvider.suggestions = this.suggestions.filter(s => this.suggestionToTextInputValue(s).toLowerCase().indexOf(searchFor) >= 0);
                        ret = this.searchProvider.suggestions.length;
                    } else {
                        ret = this.searchProvider.suggest(this.textInput.value, this.id);
                    }

                    if (ret > 0) {
                        this.gotSuggestions();
                        let index = this.suggestions.findIndex((suggestion) => this.suggestionToTextInputValue(suggestion) === this.textInput.value);
                        if(index >= 0) {
                            this.dropListSelectedIndex = index;
                        } else {
                            this.dropListSelectedIndex = 0;
                        }

                    } else if (!this.turnOffError && ret === 0) {
                        this.textInput.errorCode = "noMatchesFound"
                    } else if (this.textInput.value !== undefined && this.textInput.value.length >= this.maxLength) {
                        //max length validation
                        this.textInput.errorCode = 'fieldMustBeFewerChars';
                        this.textInput.errorArgs = { maxLength: this.maxLength - 1 };
                    } else if (this.specialCharacterValidation && this.textInput.value.match(this.restrictedSpecialCharacter)) {
                      // special characters validation
                      this.textInput.errorCode = this.specialCharacterErrorCode;
                      this.textInput.errorArgs = { fieldName: this.fieldName, specialChar: this.specialCharacterErrorArgs };
                    }
                } else {
                    this.gotSuggestions();
                }
             }
            //}
        } else if (event.key === KeyboardEventKey.ArrowDown) {
            //this is part a work around for down key stops working occasionally
            //select the first choice...
            let index = this.dropListSelectedIndex + 1;
            if (this.dropListSelectedIndex == undefined)
               {
                   this.dropListSelectedIndex = 0;
                }
            const suggestion = document.getElementById(this.id + "Suggestion" + index);
            if (suggestion) {
                suggestion.focus();
                this.dropListSelectedIndex = undefined
            }
        }
        else if (event.key === KeyboardEventKey.ArrowUp) {
            let index = this.dropListSelectedIndex - 1;
            const suggestion = document.getElementById(this.id + "Suggestion" + index);
            if (suggestion) {
                suggestion.focus();
                this.dropListSelectedIndex = undefined
            }
        }
    }

    onRightIconClick() {
        this.visible = !document.getElementById(this.id + "DropDown")?.classList.contains('show');
        if (this.visible) {
            // Force reload
            this.searchProvider.reloadSuggestions(this.noSortNeeded);

            const input = document.getElementById(`${this.id}Input`);
            if (input) {
                input.focus();
            }
        }
    }

    textInputClick() {
        this.tabPressed = false;
        this.showDropdown();
        this.clickOnEnter = true;
    }

    onKeyUpItem(event: KeyboardEvent) {
        if (event) {
            if (event.stopPropagation) {
                event.stopPropagation();
            }

            if (event.preventDefault) {
                event.preventDefault();
            }
        }
        if(event.key === KeyboardEventKey.Escape) {
            if(this.escapeKeyReverts) {
                this.textInput.revertToOriginal();
            }
            this.hideDropdown();
        }
    }

    onKeyDownItem(event: KeyboardEvent, item: ISearchType) {
        if (event && event.key !== KeyboardEventKey.Escape && event.key !== KeyboardEventKey.Tab) {
            if (event.stopPropagation) {
                event.stopPropagation();
            }

            if (event.preventDefault) {
                event.preventDefault();
            }
        }

        if(event.key === KeyboardEventKey.Escape) {
            if(this.escapeKeyReverts) {
                this.textInput.revertToOriginal();
            }
        }

        if (event.key === KeyboardEventKey.Tab) {
            let index = this.suggestions.findIndex((suggestion) => this.suggestionToString(suggestion) === this.suggestionToString(item));
            this.textInput.value = this.searchProvider.suggestions[index].text;
            this.selectSuggestion(item);
        }

        // shift+tab to set focus from the list back up to the text input
        if (event.shiftKey && event.key === KeyboardEventKey.Tab) {
            const input = this.searchTextInput.input.nativeElement as HTMLInputElement;
            if (input) {
               input.focus();
            }
            return;
        }

        if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
            this.selectSuggestion(item);
            const input = document.getElementById(`${this.id}Input`);
            if (input) {
                input.focus();
               this.clickOnEnter = false;
            }
            this.hideDropdown();
        }

        // These are part of a work around for where up and down keys stop working occasionally.
        // Here we are using brute force to handle up and down in the selection list...
        else if (event.key === KeyboardEventKey.ArrowDown) {
            let index = this.suggestions.findIndex((suggestion) => this.suggestionToString(suggestion) === this.suggestionToString(item));
            //console.log("keydown", index);
            if (index < this.suggestions.length - 1) {
                //move down
                ++index;
                const suggestion = document.getElementById(this.id + "Suggestion" + index);
                if (suggestion) {
                    suggestion.focus();
                }
            }
        }
        else if (event.key === KeyboardEventKey.ArrowUp) {
            let index = this.suggestions.findIndex((suggestion) => this.suggestionToString(suggestion) === this.suggestionToString(item));
            //console.log("keyup", index);
            if (index > 0) {
                //move up
                --index;
                const suggestion = document.getElementById(this.id + "Suggestion" + index);
                if (suggestion) {
                    suggestion.focus();
                }
            }
        }
    }

    private showDropdown () {
        const dropdown = document.getElementById(this.id + "DropDown");
        if (dropdown && !dropdown.classList.contains('show') && this.clickOnEnter)
            dropdown.classList.add('show');
    }

    hideDropdown () {
        const dropdown = document.getElementById(this.id + "DropDown");
        if (dropdown && dropdown.classList.contains('show'))
            dropdown.classList.remove('show');
        this.editingCompleted();
    }

    /*
    private oldHideDropdown() {
        let dropdownListElements = document.getElementsByClassName('dropdown-menu dropdown-list show');
        let dropdownElements = document.getElementsByClassName('dropdown show');
        if (dropdownListElements && dropdownListElements.length > 0) {
            let dropdownElement = dropdownElements.item(0) as HTMLElement;
            let dropdownListElement = dropdownListElements.item(0) as HTMLElement;

            if (dropdownElement && dropdownListElement) {
                dropdownListElement.classList.remove('show');
                dropdownElement.classList.remove('show');
            }
        }
    }
    */

    private gotSuggestions() {
        // Reload suggestions when user clears input
        if (this.textInput.value !== undefined && this.textInput.value.length === 0 && !this.textInput.hasValue) {
            this.searchProvider.reloadSuggestions(this.noSortNeeded);
        }
    }

    onBsDropdown(show: boolean) {
        this.dropdownChanged.emit(show);
    }

    initializer() {
        if(this.autoFocus){
            const input = document.getElementById(`${this.id}Input`);
            if (input) {
                input.focus();
            }
        }
    }

    editingCompleted () {
        this.editingComplete.emit(this.id);
    }
}
