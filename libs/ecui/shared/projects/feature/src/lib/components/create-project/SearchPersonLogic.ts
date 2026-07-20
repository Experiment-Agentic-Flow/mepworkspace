import { UserDto } from './User';
import { BaseInputLogic } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

export enum EmailInputState {
  none,
  possible, // @
  likely, // .
  valid,
}

export class SearchPersonLogic extends BaseInputLogic {
  members: UserDto[] = [];
  private lowerFullnames = new Array<string>();

  constructor() {
    super();
  }

  init(members: UserDto[]) {
    if (members !== undefined && members !== null) {
      members.forEach((m) => {
        this.members.push(m);
        // Don't include email
        this.lowerFullnames.push(`${Object.throwIfUndefined(m.userName).toLowerCase()}`);
      });
    }
  }

  search(input: string, found: UserDto[]) {
    found.clear();

    input = input.trim();
    if (input === '' || this.lowerFullnames.length === 0) {
      return;
    }

    const lp = FieldUtils.toLocaleLowerCase(input);
    for (let i = 0; i < this.members.length; i++) {
      if (this.lowerFullnames[i].indexOf(lp) > -1) {
        found.push(this.members[i]);
      }
    }
  }

  validateBlur(input: string, errorCode: string): boolean {
    if (input.isEmail()) {
      this.errorCode = '';
      return true;
    } else {
      this.errorCode = errorCode;
      return false;
    }
  }

  getEmailState(value: string): EmailInputState {
    const dotPos = value.lastIndexOf('.');
    const atPos = value.indexOf('@');

    let emailState = EmailInputState.none;
    if (value.length > 3 && atPos > -1 && dotPos > atPos) {
      // a.b@c.d
      emailState = EmailInputState.likely;
    } else if (value.length > 1 && atPos > -1) {
      // a@, a.b@
      emailState = EmailInputState.possible;
    }

    if (emailState === EmailInputState.none) {
      this.errorCode = '';
    }

    return emailState;
  }
}
