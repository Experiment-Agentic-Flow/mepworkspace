import { UserSystems } from "common/utilities/UserSystems"
import { InvitePersonsLogic } from "./InvitePersonsLogic"
import { RoleDto } from "common/dto/Role"
import { UserDto } from "common/dto/User";
import { of } from "rxjs";
import { UserServiceClient } from "common/serviceClients/UserServiceClient";

const userServiceStub = {

    getMe() {
        const user = new UserDto();
        user.userName = "First Last";
        user.email = "user@example.com";
        return of(user);
    },

    getMyRole() {
        return of(null);
    },

    getMyDivision() {
        return of(null);
    }
}

describe(InvitePersonsLogic.name, () => {
    it("shouldn't have listed persons", () => {
        const userSystems = new UserSystems(<UserServiceClient><any>userServiceStub);
        const subject = new InvitePersonsLogic(userSystems);
        expect(subject.listedPersons.length).toBe(0);
    });

    it("should init w/ owner", () => {
        const userSystems = new UserSystems(<UserServiceClient><any>userServiceStub);

        const subject = new InvitePersonsLogic(userSystems);
        setRoles(subject);

        subject.init();
        expect(subject.listedPersons.length).toBe(1);
        expect(subject.listedPersons[0].isOwner).toBe(true);
    });

    it("can add person", () => {
        const userSystems = new UserSystems(<UserServiceClient><any>userServiceStub);

        const subject = new InvitePersonsLogic(userSystems);
        setRoles(subject);
        subject.init();

        subject.addPerson({ email: "user1@example.com"}, false);
        expect(subject.listedPersons.length).toBe(2);
        expect(subject.listedPersons[1].isOwner).toBe(false);

        // Add it again should work
        subject.addPerson({ email: "user1@example.com" }, false);
        expect(subject.listedPersons.length).toBe(2);
        expect(subject.listedPersons[1].isOwner).toBe(false);
    });

    it("can merge persons", () => {
        const userSystems = new UserSystems(<UserServiceClient><any>userServiceStub);

        const subject = new InvitePersonsLogic(userSystems);
        setRoles(subject);
        subject.init();

        let invites = subject.mergePersons();
        expect(invites).toBe("");

        subject.addPerson({ email: "user2@example.com" }, false);

        invites = subject.mergePersons();
        expect(invites).toBeDefined();
        expect(invites.length > 0);
    });
});

function setRoles(subject) {
    subject.setRoles([
        { id: 1, name: "Project Owner", nameKey: RoleDto.nameKeys.projectOwner },
        { id: 2, name: "Editor" },
        { id: 3, name: "Viewer", nameKey: RoleDto.nameKeys.twineViewer },
        { id: 4, name: "Cost Library Admin" }
    ]);
}
