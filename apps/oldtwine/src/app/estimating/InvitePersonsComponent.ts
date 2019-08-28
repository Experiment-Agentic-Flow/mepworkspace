import { Component, Input, Output, EventEmitter } from "@angular/core"
import { Location } from "@angular/common";
import { Key } from "wijmo/wijmo"
import { PersonToInvite, InvitePersonsLogic, ProjectRole } from "./InvitePersonsLogic"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

@Component({
    selector: "invite-persons",
    templateUrl: "./InvitePersonsComponent.html",
    styleUrls: [
        "./InvitePersonsComponent.css"
    ]
})
export class InvitePersonsComponent {
    @Input() showUserIcon = true;
    @Input() invitePersonsLogic: InvitePersonsLogic;
    @Output() personRemoved = new EventEmitter<any>();

    // Experiment only
    useBsCombo = false;

    constructor(private readonly location: Location)
    { }

    ngOnInit() {
        this._genericOwner = LocalizationManager.getElementText("Generic_Owner");
    }

    onRemoveKeyDown(event: KeyboardEvent, pi: PersonToInvite) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space)
            this.remove(pi);
    }

    remove(pi: PersonToInvite) {
        if (!pi.isOwner) {
            this.invitePersonsLogic.removePerson(pi);
            this.personRemoved.emit(pi);
        }
    }

    getFullname(pi: PersonToInvite) {
        let str = pi.fullname;
        if (pi.isOwner)
            str += ` (${this._genericOwner})`;
        return str;
    }

    get roles() {
        return this.invitePersonsLogic.roles;
    }

    onRoleSelected(selected: ProjectRole, pi: PersonToInvite) {
        pi.role = selected;
    }

    onRoleIdSelected(id: string, pi: PersonToInvite) {
        pi.role = this.roles.mustFind(r => r.id.toString() == id);
        // Just print out since can't save to server
        console.log(`onRoleIdSelected: ${pi.role.name}`)
    }

    private _searchedPerson: string;
    private _genericOwner: string;
}
