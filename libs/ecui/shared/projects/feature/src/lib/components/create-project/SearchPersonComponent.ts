import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { SearchPersonLogic, EmailInputState } from './SearchPersonLogic';
import { TranslocoService } from '@jsverse/transloco';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

// Clicking input may result in: zone.js:192 Uncaught TypeError: Cannot read property 'setAttribute' of null
// So switch to use error div instead of dropdown since we can't search large number of users
@Component({
  selector: 'search-person',
  templateUrl: './SearchPersonComponent.html',
  styleUrls: [
    '../../../../../../../ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown.css',
    '../../../../../../../ui-common/src/lib/components/textinput/textinput.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchPersonComponent {
  @Input() id: string;
  @Input() searchPersonLogic: SearchPersonLogic;
  @Input() includeMagicLabel: boolean;
  @Input() alwaysShowLabel = false;
  @Input() label: string;
  // Emit TC Person OR email
  @Output() personSelected = new EventEmitter<any>();

  // any = TC Person, also used to display messages like "No matches found"
  foundPersons = new Array<any>();

  private _input = '';
  constructor(private readonly translation: TranslocoService) {}

  errorMessageGetter = (code: string, args?: Record<string, unknown>) => {
    const message = this.translation.translate(code, args);
    return message;
  };

  get input() {
    return this._input;
  }
  set input(value: string) {
    if (value.length > 0) {
      value = value.trim();
    }
    if (value.length === 0) {
      if (this.foundPersons.length > 0) {
        this.clearSearch();
      }
      return;
    }

    //this.showDropdown();
    this._input = value;
    this.searchPersonLogic.search(value, this.foundPersons);

    let message = '';
    this.state = this.searchPersonLogic.getEmailState(value);

    switch (this.state) {
      case EmailInputState.likely:
        message = this.errorMessageGetter('projects.searchPerson.inviteBy', { value: value });
        const valid = this.searchPersonLogic.validateBlur(this.input, 'invalidEmailAddress');
        if (valid) {
          this.state = EmailInputState.valid;
        } else {
          message = this.errorMessageGetter('errorMessages.invalidEmailAddress');
        }
        break;
      case EmailInputState.possible:
        message = this.errorMessageGetter('projects.searchPerson.inviteUsing');
        break;
      case EmailInputState.none:
        if (value.length > 0 && this.foundPersons.length === 0) {
          message = this.errorMessageGetter('errorMessages.noMatchesFound');
        }
        break;
    }

    if (message) {
      this.addNonePerson(message);
    }
  }

  state: EmailInputState = EmailInputState.none;

  get showMagicLabel(): boolean {
    return this.alwaysShowLabel || this.input !== '';
  }

  clearSearch() {
    this.foundPersons.clear();
    this._input = '';
    this.searchPersonLogic.errorCode = '';
  }

  // MEPTW-2490: Handles clicking person in dropdown
  onPersonClick() {
    // Validate input and, if no error, add person to list
    if (this.searchPersonLogic.validateBlur(this.input, 'invalidEmailAddress')) {
      this.selectPerson(this.input);
    }
  }

  // person is UserDto
  selectPerson(person: any) {
    if (typeof person === 'string' || person.uuid !== undefined) {
      this.personSelected.emit(person);
    }
    this.clearSearch();
    //this.hideDropdown();
  }

  setClearAndFocus() {
    this.clearSearch();
    // Input has focus when clicking clear, so give time for focusout to finish
    setTimeout(() => {
      const elem = document.getElementById(this.id) as HTMLInputElement;
      if (elem) {
        elem.focus();
      }
    }, 250);
  }

  onFocus() {
    this.searchPersonLogic.focused = true;
  }

  onFocusOut() {
    //this.hideDropdown();
    this.searchPersonLogic.focused = false;
    // Input focus out
    /*if (this.foundPersons.length > 0) {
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
        this.inputEmail();
        */
  }

  onKeyDown(event: KeyboardEvent) {
    //console.log(`sp(${this.id}).onKeyDown: ${event.keyCode}`);
    if (event.key === KeyboardEventKey.Enter && this.input.indexOf('@') > -1) {
      this.inputBlur(event);
    }
    /*else if (this.keyIndex > -1) {
      this.selectPerson(this.foundPersons[this.keyIndex]);
    }*/
    // Tab out doesn't validate email
  }

  private inputBlur(event: KeyboardEvent) {
    // Retain focus on input error, and stop event bubble
    if (!this.searchPersonLogic.validateBlur(this.input, 'invalidEmailAddress')) {
      event.stopPropagation();
      event.preventDefault();
      //this.divPerson.focus();
      this.addNonePerson(this.translation.translate('errorMessages.invalidEmailAddress'));
      return;
    }

    this.selectPerson(this.input);
  }

  // Email input state
  private addNonePerson(message: string) {
    this.foundPersons.clear();
    this.foundPersons.push({ firstName: message, lastName: '' });
  }

  // Invite user mail id to add into invite list through  mouse click event
  /*private inputEmail() {
        if (!this.searchPersonLogic.validateBlur(this.input, 'invalidEmailAddress')) {
            //this.divPerson.focus();
            return;
        }

        this.selectPerson(this.input);
    }*/

  getSearchTitle(person: any) {
    if (person !== undefined) {
      return person.lastName === '' ? person.firstName : `${person.firstName} ${person.lastName}`;
    }
  }

  get borderBottom() {
    return this.searchPersonLogic.focused ? '2px solid #009AD9' : '2px solid white';
  }

  /*private showDropdown() {
    const dropdown = document.getElementById(this.id + 'DropDown');
    if (dropdown && !dropdown.classList.contains('show')) dropdown.classList.add('show');
  }

  private hideDropdown() {
    const dropdown = document.getElementById(this.id + 'DropDown');
    if (dropdown && dropdown.classList.contains('show')) dropdown.classList.remove('show');
  }*/
}
