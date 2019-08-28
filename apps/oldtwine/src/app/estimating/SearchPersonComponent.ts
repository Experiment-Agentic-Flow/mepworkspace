import { Component, Input, AfterViewInit, ViewChild } from "@angular/core"
import { Key } from "wijmo/wijmo"
import { SearchPersonLogic, emailInputState } from "./SearchPersonLogic"
import { BaseComboComponent } from "../../common/components/BaseComboComponent"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
//import { ErrorMessagesComponent } from "app/estimating/ErrorMessagesComponent";

@Component({
    selector: "search-person",
    templateUrl: "./SearchPersonComponent.html",
    styleUrls: [
        "./DropDownList.css",
        "../../common/components/InputLabelComponent.css",
        "../../common/components/TextInputComponent.css"
    ]
})
export class SearchPersonComponent extends BaseComboComponent<any> implements AfterViewInit {
    @Input() inviteAll = false;
    @Input() searchPersonLogic: SearchPersonLogic;
    @Input() includeMagicLabel: boolean;
    @Input() alwaysShowLabel: boolean = false;
    @Input() label: string;

    errorMessageGetter = (code: string, args: object | string[] = []) => {
        let message = LocalizationManager.getElementText(code, args);
        return message;
    };

    // any = TC Person, also used to display messages like "No matches found"
    foundPersons = new Array<any>();

    // TItem overrides
    // Derived classes override these; name itemsSource followed Wijmo's convention
    protected get itemsSource(): Array<any> { return this.foundPersons; }
    protected itemToString(item: any) { return item.id; }

    get isDisabled() { return this.inviteAll;  }

    private _input = "";
    get input() { return this._input; }
    set input(value: string) {
        if (value.length > 0)
            value = value.trim();
        if (value.length === 0) {
            if (this.foundPersons.length > 0)
                this.clearSearch();
            return;
        }

        this._input = value;
        this.searchPersonLogic.search(value, this.foundPersons);
        this.clearScroll();

        let message = "";
        switch (this.searchPersonLogic.getEmailState(value)) {
            case emailInputState.likely:
                message = this.errorMessageGetter("SearchPersonComponent_InviteBy", [ value ]);
                break;
            case emailInputState.possible:
                message = this.errorMessageGetter("SearchPersonComponent_InviteUsing");
                break;
            default:
                if (value.length > 0 && this.foundPersons.length === 0)
                    message = this.errorMessageGetter("SearchPersonComponent_NoMatches");
                break;
        }

        if (message)
            this.addNonePerson(message);
    }

    ngAfterViewInit() {
        this.getDivs();
        this.divPerson = this.getDiv(this.id);
        this.positionDropDown();
    }

    get showMagicLabel(): boolean {
        return this.alwaysShowLabel || this.input != "";
    }

    clearSearch() {
        this.foundPersons.clear();
        this._input = "";
        this.hoverRow = "";
        this.clearScroll();
        this.searchPersonLogic.errorCode = "";
    }

    // person is UserDto
    selectPerson(person: any) {
        if (typeof person === "string" || person.uuid !== undefined)
            this.searchPersonLogic.selectPerson(person);
        this.clearSearch();
    }

    // Shortcuts
    private divPerson: HTMLElement;

    setClearAndFocus() {
        this.clearSearch();
        // Input has focus when clicking clear, so give time for focusout to finish
        setTimeout(() => this.divPerson.focus(), 250);
    }

    onFocus() {
        this.searchPersonLogic.focused = true;
    }

    onFocusOut() {
        // Input focus out
        if (this.foundPersons.length > 0) {
            if (this.hoverRow != undefined && !this.hoverRow) {
                // Close results when mouse doesn't hover
                this.clearSearch();
                this.searchPersonLogic.focused = false;
                this.divPerson.focus();
            }
            // To avoid confusion, don't retain focus upon error
        } else {
            this.searchPersonLogic.focused = false;
        }
        if (this.hoverRow === undefined && this.input.isEmail())
            this.inputEmail()
    }

	// Keyboard scrolling
    onKeyDown(event: KeyboardEvent) {
        //console.log(`sp(${this.id}).onKeyDown: ${event.keyCode}`);
        switch (event.keyCode) {
            case Key.Down:
                this.onDownKey();
                break;
            case Key.Up:
                this.onUpKey();
                break;
            case Key.Enter:
                if (this.input.indexOf("@") > -1) {
                    this.inputBlur(event);
                } else if (this.keyIndex > -1) {
                    this.selectPerson(this.foundPersons[this.keyIndex]);
                }
                break;
            // Tab out doesn't validate email
        }
    }

    private inputBlur(event: KeyboardEvent) {
        // Retain focus on input error, and stop event bubble
        //let error = LocalizationManager.getElementText("SearchPersonComponent_InvalidEmail");
        let error = "SearchPersonComponent_InvalidEmail";
        if (!this.searchPersonLogic.validateBlur(this.input, error))
        {
            event.stopPropagation();
            event.preventDefault();
            this.divPerson.focus();
            return;
        }

        this.selectPerson(this.input);
    }

    // Email input state
    private addNonePerson(message: string) {
        this.foundPersons.clear();
        this.foundPersons.push({ firstName: message, lastName: "" });
    }

    // Invite user mail id to add into invite list through  mouse click event
    private inputEmail() {
        //let error = LocalizationManager.getElementText("SearchPersonComponent_InvalidEmail");
        let error = "SearchPersonComponent_InvalidEmail";
        if (!this.searchPersonLogic.validateBlur(this.input, error)) {
            this.divPerson.focus();
            return;
        }

        this.selectPerson(this.input);
    }

    getSearchTitle(person: any) {
        if (person != undefined)
            return person.lastName == '' ? person.firstName : `${person.firstName} ${person.lastName}`;
    }

    get errorMessage(): string {
        let message = "";
        let code = this.searchPersonLogic.errorCode;
        if (code) {
            let args = this.searchPersonLogic.errorArgs;

            if (this.errorMessageGetter)
                message = this.errorMessageGetter(code, args);
            else // fallback
                message = code + (args ? " " + args.toString() : "");
        }

        return message;
    }
}
