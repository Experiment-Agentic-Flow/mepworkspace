import { Component, Input, Output, AfterViewInit, EventEmitter } from "@angular/core"
import { Key } from "@grapecity/wijmo"
import { TextInputLogic } from "./textinput/TextInputLogic"
import { BaseComboComponent } from "./combobox/BaseComboComponent"
import { ISearchType, SuggestionSelection, SearchProvider } from "./autoComplete/SearchProviders"
import { timeout } from "rxjs/operators"

// AutoCompleteComponent auto-completes a user's input for places or names, by providing suggestions for the user to choose one from.
// A place could be the location of a project or the address of a customer's client, and it gets suggestions from provides like Google Places DB or equivalent.
// A name could be an architect's or a client's. It remembers names ever entered by the customer's users, finds matching ones, and displays them as suggestions.
//
// It may support auto-completion of person input.
// Or use bootstrap stuff like this: https://stackoverflow.com/questions/11979771/twitter-bootstrap-inline-input-with-dropdown
// Or Wijmo's: http://demos.wijmo.com/5/angular2/inputintro/inputintro/
@Component({
    selector: "auto-complete",
    templateUrl: "./AutoCompleteComponent.html",
    styleUrls: ['./BaseDropdown.css', './BsComboBoxComponent.css', './textinput/TextInputComponent.css']
})
export class AutoCompleteComponent extends BaseComboComponent<ISearchType> implements AfterViewInit {
    @Input() searchProvider: SearchProvider;
    @Input() textInput: TextInputLogic;
    @Input() maxLength: number;
    @Input() overrideCss: boolean = false;
    @Input() isCssNoBorder: boolean = false;
    @Input() includeMagicLabel: boolean;
    @Input() label: string;
    @Input() alwaysShowLabel: boolean = false;
    @Input() isBubbleErrorToolTip: boolean = false;
    // Turn it off for callers like DEL to get suggestions themselves
    @Input() shouldGetSuggestions: boolean = true;

    // Event
    @Input() escapeKeyReverts: boolean = false;

    // Width of dropdown; use 100% to match width of the box
    @Input() menuWidth: string;
    @Input() menuHeight: string;
    @Input() alignMenuRight = true;
    @Input() itemTextAlign: string;
    @Input() itemFontSize = '14px';
    // Size
    @Input() width: string;
    @Input() height = '2.5em';

    // Copied from combo-box
    //focused = false;
    //hoverErrorIcon = false;

    dropdownFocused = false;
    public isSelected = false;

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

    @Input() iconSize: string;
    // Custom class for the box
    @Input() comboClass = 'combo-outer';
    @Input() inheritBackground: boolean = false;

    @Output() suggestionSelected = new EventEmitter<SuggestionSelection>();
    @Output() suggestionEntered = new EventEmitter<string>();
    @Output() OnFocusEventAutoComplete = new EventEmitter();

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
        this.searchProvider.suggested.subscribe(
            (acId: string) => {
                // Latter is when user types quickly and tabs out, ignore suggestions from server
                if (acId === this.id && !this.tabPressed)
                    this.gotSuggestions();
            });
    }

    get suggestions(): Array<ISearchType> {
        return this.searchProvider.suggestions;
    }

    private enterSuggestion() {
        this.suggestionEntered.emit(this.id);
    }

    selectSuggestion(suggestion: ISearchType) {
        //console.log(`ac.selectSuggestion: ${this.id}, ${suggestion.toString()}`);
        const sel = new SuggestionSelection();
        sel.suggestion = suggestion;
        sel.sender = this.id;
        this.suggestionSelected.emit(sel);
        this.textInput.errorCode = "";
        this.isSelected = true;
    }

    private visByRightIcon = false;

    checkForClosed() {
        setTimeout(() => {
            if (!this.textInput.focused && !this.dropdownFocused) {
                this.hideDropdown();
                //console.log("autocomplete forced close")
            }
        }, 500);
    }

    onFocusOut() {
        //console.log(`autocomplete onFocusOut`);

        if (!this.textInput.hasError) {
            this.enterSuggestion();
        }

        this.textInput.focused = false;

        this.checkForClosed();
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
        //console.log(`autocomplete onFocus`);
        //this.setReadOnlyOnFocusIEFix(true);
        this.textInput.focused = true;
        //this.focus.emit(this);
        if (this.OnFocusEventAutoComplete) {
            this.OnFocusEventAutoComplete.emit();
        }
    }

    onFocusDropdown() {
        this.dropdownFocused = true;
        this.textInput.errorCode = "";
        //console.log("dropdown focus");
    }

    onBlurDropdown() {
        this.dropdownFocused = false;
        this.textInput.errorCode = "noMatchesFound";
        if(this.isSelected){
            this.textInput.errorCode = "";
            this.isSelected = false;
         }
        this.checkForClosed();
        //console.log("dropdown focusout");
    }

    tabPressed = false;

    //does not look like this is being used
    onKeyDown(event: KeyboardEvent) {
        //console.log(`ac(${this.id}).onKeyDown: ${event.keyCode}`);
        if (this.textInput.hasError) {
            this.visible = false;
            return;
        }

        if (event.keyCode === Key.Tab) {
            this.enterSuggestion();
            this.textInput.tabDown = false;
            this.tabPressed = true;
            return;
        } else
            this.tabPressed = false;

        switch (event.keyCode) {
            case Key.Enter:
                if (this.keyIndex > -1)
                    this.selectSuggestion(this.suggestions[this.keyIndex]);
                break;
        }
    }

    onKeyUp(event: KeyboardEvent) {
        //console.log(`ac.onKeyUp: ${event.keyCode}, ${this.id}, ${this.textInput.hasError}`);
        /*if (this.textInput.hasError) {
            this.visible = false;
            return;
        }*/

        if (event.keyCode === Key.Enter) {
            if (!this.textInput.hasError) {
                this.enterSuggestion();
                this.hideDropdown();
            }
        } else if (event.keyCode !== Key.Tab && event.keyCode !== Key.Down && event.keyCode !== Key.Up) {
            this.textInput.errorCode = "";

            // Ignore Tab since it can be fired from previous element!
            // Get and show suggestions if any
            //if (this.textInput.hasValue) {   blank now means unfiltered: show all the suggestions
                if (this.shouldGetSuggestions) {

                    this.showDropdown();

                    const ret = this.searchProvider.suggest(this.textInput.value, this.id);
                    if (ret > 0) {
                        this.gotSuggestions();
                    } else {
                        this.textInput.errorCode = "noMatchesFound"
                    }
                } else {
                    this.gotSuggestions();
                }
            //}
        } else if (event.keyCode == Key.Down) {
            //this is part a work around for down key stops working occasionally
            //select the first choice...
            let suggestion = document.getElementById(this.id + "Suggestion" + "0");
            if (suggestion) {
                suggestion.focus();
            }
        }
    }

    onRightIconClick() {
        this.visible = !this.visible;
        if (this.visible) {
            // Force reload
            this.searchProvider.reloadSuggestions();

            let input = document.getElementById(`${this.id}Input`);
            if (input) {
                input.focus();
            }
        }
    }

    onKeyDownItem(event: KeyboardEvent, item: ISearchType) {
        if (event.keyCode === Key.Space || event.keyCode === Key.Enter) {
            this.selectSuggestion(item);
            this.hideDropdown();
        }
        // These are part of a work around for where up and down keys stop working occasionally.
        // Here we are using brute force to handle up and down in the selection list...
        else if (event.keyCode === Key.Down) {
            let index = this.suggestions.findIndex((suggestion) => suggestion.toString() == item.toString());
            //console.log("keydown", index);
            if (index < this.suggestions.length - 1) {
                //move down
                ++index;
                let suggestion = document.getElementById(this.id + "Suggestion" + index);
                if (suggestion) {
                    suggestion.focus();
                }
            }
        }
        else if (event.keyCode === Key.Up) {
            let index = this.suggestions.findIndex((suggestion) => suggestion.toString() == item.toString());
            //console.log("keyup", index);
            if (index > 0) {
                //move up
                --index;
                let suggestion = document.getElementById(this.id + "Suggestion" + index);
                if (suggestion) {
                    suggestion.focus();
                }
            }
        }
    }

    private showDropdown () {
        let dropdown = document.getElementById(this.id + "DropDown");
        if (dropdown && !dropdown.classList.contains('show'))
            dropdown.classList.add('show');
    }

    private hideDropdown () {
        let dropdown = document.getElementById(this.id + "DropDown");
        if (dropdown && dropdown.classList.contains('show'))
            dropdown.classList.remove('show');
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
        if (this.textInput.value !== undefined && this.textInput.value.length === 0) {
            this.searchProvider.reloadSuggestions();
        }
    }
}
