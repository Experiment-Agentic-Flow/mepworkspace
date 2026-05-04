import { SearchPersonLogic, EmailInputState } from "./SearchPersonLogic"

describe('SearchPersonLogic', () => {
  let subject: SearchPersonLogic;
  const found = new Array<any>();

  beforeEach(() => {
    subject = new SearchPersonLogic();
    setUsers(subject);
  });

  describe('search', () => {
    it("should find d", () => {
      subject.search("d", found);
      expect(found.length).toBe(2);
    });

    it("should find ' E '", () => {
      subject.search(" E ", found);
      expect(found.length).toBe(3);
    });

    it("should find no x", () => {
      subject.search("x", found);
      expect(found.length).toBe(0);
    });

    it("should skip space", () => {
      subject.search(" ", found);
      expect(found.length).toBe(0);
    });
  });

  describe('getEmailState', () => {
    // Email input state
    it("should properly handle email input state", () => {
      let str = "a.b@c.d";
      expect(subject.getEmailState(str)).toBe(EmailInputState.likely);

      str = "a.b@";
      expect(subject.getEmailState(str)).toBe(EmailInputState.possible);

      str = "abc";
      expect(subject.getEmailState(str)).toBe(EmailInputState.none);
      //expect(subject.errorCode).toBe("");
    });
  });
});

export function setUsers(logic: SearchPersonLogic) {
  logic.init([
    { firstName: "Ed", lastName: "Downs", userName: "Ed Downs" },
    { firstName: "Eric", lastName: "Neff", userName: "Eric Neff" },
    { firstName: "Kathy", lastName: "Davies", userName: "Kathy Davies" }
  ]);
}
