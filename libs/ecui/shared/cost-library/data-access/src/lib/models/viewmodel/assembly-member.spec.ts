import { AssemblyMemberDto } from "../assembly-member";
import { AssemblyMemberItemDto } from "../dto/assembly/assembly-member-item";
import { AssemblyMember } from "./assembly-member";

describe('AssemblyMember', () => {
  let subject: AssemblyMember;

  beforeEach(() => {
    subject = new AssemblyMember();
  });

  describe('constructor', () => {
    it('should construct', () => {
      let dto = new AssemblyMemberDto();
      dto.id = "1";
      let constructed = new AssemblyMember(dto);
      expect(constructed.id).toBe("1");
    });
  });

  describe('title', () => {
    it('should get title', () => {
      let member = new AssemblyMember();
      member.costLibraryItemCode = "A";
      member.costLibraryItemDescription = "";
      expect(member.title).toBe("A");
      member.costLibraryItemDescription = "B";
      expect(member.title).toBe("A   B");
      member.costLibraryItemCode = "";
      expect(member.title).toBe("B");
    });
  });

  describe('loadFromDto', () => {
    it('should loadFromDto', () => {
      let dto = new AssemblyMemberDto();
      dto.id = "1";

      subject.loadFromDto(dto, []);
      expect(subject.id).toBe("1");
      expect(subject.items.length).toBe(0);
      let item = new AssemblyMemberItemDto();
      item.itemId = "1";
      dto.items = [item];

      subject.loadFromDto(dto, [ {id: "1", description: "desc1", code: "code1"}]);
      expect(subject.costLibraryItemDescription).toBe("desc1");
      expect(subject.costLibraryItemCode).toBe("code1");
      expect(subject.items.length).toBe(1);
    });
  });

  describe('toDto', () => {
    it('should toDto', () => {
      subject.id = "1";
      let dto = subject.toDto();
      expect(dto.id).toBe("1");
      expect(dto.items.length).toBe(0);
    });
  });
});