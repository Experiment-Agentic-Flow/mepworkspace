import { UserDto } from "../common/dto/User";
import { RoleDto } from "../common/dto/Role";
import { DivisionDto } from "../common/dto/Division";

import "../common/extensions/ObjectExtensions";

export class User {
    static nameof = (name: keyof User) => name;

    constructor(source: UserDto) {
        this.dto = source;
    }

    dto: UserDto;
    get uuid() {
        return Object.throwIfUndefined(this.dto.uuid);
    }
    get email() {
        return Object.throwIfUndefined(this.dto.email);
    }
    get userName() {
        return Object.throwIfUndefined(this.dto.userName);
    }

    private _hackDate: Date;

    get dateAdded() {
        // TODO: remove this test code, this just for automated testing folks to validate their test scripts
        if (typeof this.dto.dateAdded == "string" && (this.dto.dateAdded as string) === "2018-11-13T00:00:00") {
            if (!this._hackDate) {
                let millisecondsPerDay = 24 * 60 * 60 * 1000;
                let date = new Date(this.dto.dateAdded);
                let numeric = date.getTime();
                let days = Math.random() * 100;

                numeric -= millisecondsPerDay * days;
                this._hackDate = new Date(numeric);
            }
            return this._hackDate;
        }

        return Object.throwIfUndefined(this.dto.dateAdded);
    }

    role: RoleDto;
    division: DivisionDto;

    roleIsLoading: boolean;
    divisionIsLoading: boolean;
    roleLoadedStatus: string;
    divisionLoadedStatus: string;
}
