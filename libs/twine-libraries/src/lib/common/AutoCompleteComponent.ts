import { Component, Input, Output, AfterViewInit, EventEmitter } from "@angular/core"
import { Key } from "wijmo/wijmo"
import { TextInputLogic } from "./textinput/TextInputLogic"
import { BaseComboComponent } from "./combobox/BaseComboComponent"
import { ISearchType, SuggestionSelection, SearchProvider } from "./autoComplete/SearchProviders"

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
    styleUrls: [
        "./combobox/DropDownList.css",
    ]
})
export class AutoCompleteComponent extends BaseComboComponent<ISearchType> implements AfterViewInit {
    @Input() textInput: TextInputLogic;
    @Input() maxLength: number;
    @Input() height: string;
    @Input() searchProvider: SearchProvider;
    @Input() overrideCss: boolean = false;
    @Input() includeMagicLabel: boolean;
    @Input() label: string;
    @Input() alwaysShowLabel: boolean = false;
    @Input() isCssNoBorder: boolean = false;
    @Input() iconSize: string;

    @Output() suggestionSelected = new EventEmitter<SuggestionSelection>();
    @Output() suggestionEntered = new EventEmitter<string>();
    @Output() OnFocusEventAutoComplete = new EventEmitter();

    // TItem overrides
    protected get itemsSource(): Array<ISearchType> { return this.suggestions; }
    protected itemToString(item: ISearchType) { return item.toString(); }

    ngAfterViewInit() {
        this.getDivs();
        this.positionDropDown();

        this.searchProvider.suggested.subscribe(
            data => {
                // Latter is when user types quickly and tabs out, ignore suggestions from server
                if (data === this.id && !this.tabPressed)
                    this.gotSuggestions();
            });
    }

    get suggestions(): Array<ISearchType> {
        return this.searchProvider.suggestions;
    }

    private enterSuggestion() {
        this.visible = false;
        this.suggestionEntered.emit(this.id);
    }

    selectSuggestion(suggestion: ISearchType) {
        //console.log(`AutoComplete selectSuggestion: ${this.id}, ${suggestion.toString()}`);
        const sel = new SuggestionSelection();
        sel.suggestion = suggestion;
        sel.sender = this.id;

        this.suggestionSelected.emit(sel);
        this.visible = false;
        this.hoverRow = "";

        this.clearScroll();
    }

    private visByRightIcon = false;

    onRightIcon() {
        this.visible = !this.visible;
        this.visByRightIcon = !this.visByRightIcon;
        if (this.visible)
            Object.throwIfUndefined(document.getElementById(this.id)).focus();
    }

    onFocusOut(event) {
        //console.log(`ac(${this.id}).onFocusOut`);
        if (this.textInput.hasError) {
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
        }
        // Don't send suggestion as entered since the user may click right button and then back
    }

    onFocus(event) {
        if (this.OnFocusEventAutoComplete) {
            this.OnFocusEventAutoComplete.emit();
        }
    }

    private tabPressed = false;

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
            case Key.Down:
                this.onDownKey();
                break;
            case Key.Up:
                this.onUpKey();
                break;
            case Key.Enter:
                if (this.keyIndex > -1)
                    this.selectSuggestion(this.suggestions[this.keyIndex]);
                break;
        }
    }

    onKeyUp(event: KeyboardEvent) {
        //console.log(`ac(${this.id}).onKeyUp: ${event.keyCode}`);
        if(this.textInput.hasError) {
            this.visible = false;
            return;
        }

        if (event.keyCode === Key.Enter) {
            this.enterSuggestion();
        } else if (event.keyCode !== Key.Tab && event.keyCode !== Key.Down && event.keyCode !== Key.Up) {
            // Ignore Tab since it can be fired from previous element!
            // Get and show suggestions if any
            if (this.searchProvider.suggest(this.textInput.value, this.id) > -1)
                this.gotSuggestions();
        }
    }

    private gotSuggestions() {
        this.visible = this.searchProvider.suggestions.length > 0;
        this.clearScroll();

        // Reload suggestions when user clears input
        if (this.textInput.value !== undefined && this.textInput.value.length === 0) {
            this.searchProvider.reloadSuggestions();
            // But don't show them
            this.visible = false;
        }
    }
}
