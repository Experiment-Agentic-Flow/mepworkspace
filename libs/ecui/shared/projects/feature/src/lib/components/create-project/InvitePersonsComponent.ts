import { Component, Input, Output, EventEmitter } from "@angular/core"
import { PersonToInvite, InvitePersonsLogic } from "./InvitePersonsLogic"

@Component({
  // tslint:disable-next-line: component-selector
    selector: "invite-persons",
    templateUrl: "./InvitePersonsComponent.html",
    styleUrls: [
        "./InvitePersonsComponent.css"
    ],
  standalone: false
})
export class InvitePersonsComponent {
    @Input() showUserIcon = true;
    @Input() invitePersonsLogic: InvitePersonsLogic;
    @Output() personRemoved = new EventEmitter<any>();

    // Experiment only
    useBsCombo = false;

    onRemoveKeyDown(event: KeyboardEvent, pi: PersonToInvite) {
        if (event.key === "Enter" || event.key === "Space")
            this.remove(pi);
    }

    remove(pi: PersonToInvite) {
        if (!pi.isOwner) {
            this.invitePersonsLogic.removePerson(pi);
            this.personRemoved.emit(pi);
        }
    }

    get roles() {
        return this.invitePersonsLogic.roles;
    }

    /*onRoleSelected(selected: ProjectRole, pi: PersonToInvite) {
        pi.role = selected;
    }

    onRoleIdSelected(id: string, pi: PersonToInvite) {
        pi.role = this.roles.mustFind(r => r.id.toString() == id);
        // Just print out since can't save to server
        console.log(`onRoleIdSelected: ${pi.role.name}`)
    }*/

    onPersonSelected(person: any) {
        this.invitePersonsLogic.addPerson(person, typeof person === "string")
    }
}
