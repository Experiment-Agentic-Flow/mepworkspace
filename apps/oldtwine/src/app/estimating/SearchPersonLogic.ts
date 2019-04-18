import { EventEmitter } from "@angular/core"
import { BaseInputLogic } from "../../common/components/BaseInputLogic"
import { UserDto } from "../../common/dto/User"

export const emailInputState = {
    none: 0,
    possible: 1, // @
    likely: 2    // .
}

export class SearchPersonLogic extends BaseInputLogic {
    constructor() {
        super();
    }

    // Emit TC Person OR email
    personSelected = new EventEmitter<any>();

    init(members: UserDto[]) {
        if (members !== undefined && members !== null)
            members.forEach(m => {
                this.members.push(m);
                // Don't include email
                this.lowers.push(`${Object.throwIfUndefined(m.userName).toLowerCase()}`);
            });
    }

    search(input: string, found: Array<UserDto>) {
        found.clear();

        input = input.trim();
        if (input === "" || this.lowers.length === 0)
            return;

        const lp = input.toLowerCase();
        for (let i = 0; i < this.members.length; i++) {
            if (this.lowers[i].indexOf(lp) > -1)
                found.push(this.members[i]);
        }
    }

    selectPerson(person: any) {
        this.personSelected.emit(person);
    }

    members = new Array<UserDto>();
    // Their fullname
    private lowers = new Array<string>();

    validateBlur(input: string, errorCode: string): boolean {
        if (input.isEmail()) {
            this.errorCode = "";
            return true;
        } else {
            this.errorCode = errorCode;
            return false;
        }
    }

    getEmailState(value: string): number {
        const dotPos = value.lastIndexOf(".");
        const atPos = value.indexOf("@");

        let emailState = emailInputState.none;
        if (value.length > 3 && atPos > -1 && dotPos > atPos)    // a.b@c.d
            emailState = emailInputState.likely;
        else if (value.length > 1 && atPos > -1)   // a@, a.b@
            emailState = emailInputState.possible;

        if (emailState === emailInputState.none)
            this.errorCode = "";

        return emailState;
    }
}
