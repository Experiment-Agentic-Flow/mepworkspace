//import { UserSystems } from "common/utilities/UserSystems"
import { InvitePersonsLogic } from "./invite-persons-logic"
//common/dto/XXX
import { RoleDto } from "./Role"

describe("InvitePersonsLogic", () => {
  let subject: InvitePersonsLogic;

  beforeEach(() => {
    subject = new InvitePersonsLogic();
    setRoles(subject);
    subject.init({email: "owner@example.com", name: "Someone"});
  });

  describe("component creation", () => {
    it("should create", () => { // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe("init", () => {
    it("should init w/ owner", () => {
      expect(subject.listedPersons.length).toBe(1);
      expect(subject.listedPersons[0].isOwner).toBe(true);
      expect(subject.listedPersons[0].fullname).toBeDefined();
      expect(subject.listedPersons[0].matches('owner@example.com')).toBeTruthy();
      expect(subject.listedPersons[0].matches('user1@example.com')).toBeFalsy();
    });
  });

  describe("addPerson", () => {
    it("can add person", () => {
      subject.addPerson("user1@example.com", true);
      expect(subject.listedPersons.length).toBe(2);
      expect(subject.listedPersons[1].isOwner).toBe(false);

      // Add it again should work
      subject.addPerson("user1@example.com", true);
      expect(subject.listedPersons.length).toBe(2);
      expect(subject.listedPersons[1].isOwner).toBe(false);

      expect(subject.listedPersons[1].fullname).toBeDefined();
      expect(subject.listedPersons[1].matches('user1@example.com')).toBeTruthy();
    });
  });

  describe("mergePersons", () => {
    it("can merge persons", () => {
      subject.init({email: "user1@example.com"});

      let invites = subject.mergePersons();
      expect(invites).toBe("");

      subject.addPerson({ email: "user2@example.com" }, false);

      invites = subject.mergePersons();
      expect(invites).toBeDefined();
      expect(invites.length > 0);
    });
  });
});

export function setRoles(subject: InvitePersonsLogic) {
  subject.setRoles([
    { id: 1, name: "Project Owner", nameKey: RoleDto.nameKeys.projectOwner },
    { id: 2, name: "Editor" },
    { id: 3, name: "Viewer", nameKey: RoleDto.nameKeys.twineViewer },
    { id: 4, name: "Cost Library Admin" }
  ]);
}
