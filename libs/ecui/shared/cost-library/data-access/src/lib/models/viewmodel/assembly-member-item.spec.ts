import { AssemblyMemberItemDto } from "../dto/assembly/assembly-member-item";
import { AssemblyMemberItem } from "./assembly-member-item";

describe('AssemblyMemberItem', () => {
  let subject: AssemblyMemberItem;

  beforeEach(() => {
    subject = new AssemblyMemberItem();
  });

  describe('constructor', () => {
    it('should construct', () => {
      let dto = new AssemblyMemberItemDto();
      dto.itemId = "1";
      let constructed = new AssemblyMemberItem(dto);
      expect(constructed.itemId).toBe("1");
    });
  });

  describe('loadFromDto', () => {
    it('should loadFromDto', () => {
      let dto = new AssemblyMemberItemDto();
      dto.itemId = "1";

      subject.loadFromDto(dto, []);
      expect(subject.itemId).toBe("1");
      expect(subject.specifications.length).toBe(0);

      subject.loadFromDto(dto, [ {id: "1", description: "desc1", code: "code1"}]);
      expect(subject.costLibraryItemDescription).toBe("desc1");
      expect(subject.costLibraryItemCode).toBe("code1");
    });
  });

  describe('toDto', () => {
    it('should toDto', () => {
      subject.itemId = "1";
      let dto = subject.toDto();
      expect(dto.itemId).toBe("1");
      expect(subject.specifications.length).toBe(0);
    });
  });
});
