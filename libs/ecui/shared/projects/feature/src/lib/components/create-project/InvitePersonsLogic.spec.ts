//import { UserSystems } from "common/utilities/UserSystems"
import { InvitePersonsLogic } from './invite-persons-logic';
//common/dto/XXX
import { RoleDto } from './Role';

describe('InvitePersonsLogic', () => {
  let subject: InvitePersonsLogic;

  beforeEach(() => {
    subject = new InvitePersonsLogic();
    setRoles(subject);
    subject.init({ email: 'owner@example.com', name: 'Someone' });
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('init', () => {
    it('should add owner as first listed person with project owner role when initialized with session token', () => {
      expect(subject.listedPersons.length).toBe(1);
      expect(subject.listedPersons[0].isOwner).toBe(true);
      expect(subject.listedPersons[0].fullname).toBe('Someone');
      expect(subject.listedPersons[0].matches('owner@example.com')).toBe(true);
      expect(subject.listedPersons[0].matches('user1@example.com')).toBe(false);
      expect(subject.listedPersons[0].role).toBeDefined();
      expect(subject.listedPersons[0].role.nameKey).toBe(RoleDto.nameKeys.projectOwner);
    });
  });

  describe('addPerson', () => {
    it('should add new person with viewer role and not add duplicate when same email is added twice', () => {
      subject.addPerson('user1@example.com', true);
      expect(subject.listedPersons.length).toBe(2);
      expect(subject.listedPersons[1].isOwner).toBe(false);
      expect(subject.listedPersons[1].fullname).toBe('user1@example.com');
      expect(subject.listedPersons[1].matches('user1@example.com')).toBe(true);
      expect(subject.listedPersons[1].role).toBeDefined();
      expect(subject.listedPersons[1].role.nameKey).toBe(RoleDto.nameKeys.twineViewer);

      // Adding same email again should not create a duplicate
      subject.addPerson('user1@example.com', true);
      expect(subject.listedPersons.length).toBe(2);
      expect(subject.listedPersons[1].isOwner).toBe(false);
    });
  });

  describe('mergePersons', () => {
    it('should return empty string when only the owner is listed', () => {
      const invites = subject.mergePersons();
      expect(invites).toBe('');
    });

    it('should return JSON string with roleId and email for each non-owner person when persons have been added', () => {
      subject.addPerson('user2@example.com', true);

      const invites = subject.mergePersons();
      expect(invites).toBeDefined();
      expect(invites.length).toBeGreaterThan(0);

      const parsed = JSON.parse(invites);
      expect(parsed.length).toBe(1);
      expect(parsed[0].email).toBe('user2@example.com');
      expect(parsed[0].roleId).toBeDefined();
    });
  });
});

export function setRoles(subject: InvitePersonsLogic) {
  subject.setRoles([
    { id: 1, name: 'Project Owner', nameKey: RoleDto.nameKeys.projectOwner },
    { id: 2, name: 'Editor' },
    { id: 3, name: 'Viewer', nameKey: RoleDto.nameKeys.twineViewer },
    { id: 4, name: 'Cost Library Admin' },
  ]);
}
