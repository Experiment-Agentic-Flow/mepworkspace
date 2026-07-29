import { SearchPersonLogic, EmailInputState } from './SearchPersonLogic';

describe('SearchPersonLogic', () => {
  let subject: SearchPersonLogic;

  beforeEach(() => {
    subject = new SearchPersonLogic();
    setUsers(subject);
  });

  describe('search', () => {
    it('should find matching users when search term partially matches a name', () => {
      const found: any[] = [];
      subject.search('d', found);
      expect(found.length).toBe(2);
      expect(found[0].userName).toBe('Ed Downs');
      expect(found[1].userName).toBe('Kathy Davies');
    });

    it('should trim whitespace and find matches when search term has surrounding spaces', () => {
      const found: any[] = [];
      subject.search(' E ', found);
      expect(found.length).toBe(3);
      expect(found[0].userName).toBe('Ed Downs');
      expect(found[1].userName).toBe('Eric Neff');
      expect(found[2].userName).toBe('Kathy Davies');
    });

    it('should return no users when search term matches no names', () => {
      const found: any[] = [];
      subject.search('x', found);
      expect(found.length).toBe(0);
    });

    it('should return no users when search term is only whitespace', () => {
      const found: any[] = [];
      subject.search(' ', found);
      expect(found.length).toBe(0);
    });
  });

  describe('getEmailState', () => {
    it('should return likely when value contains @ with a dot after it', () => {
      expect(subject.getEmailState('a.b@c.d')).toBe(EmailInputState.likely);
    });

    it('should return possible when value contains @ but no dot after it', () => {
      expect(subject.getEmailState('a.b@')).toBe(EmailInputState.possible);
    });

    it('should return none when value has no @ symbol', () => {
      expect(subject.getEmailState('abc')).toBe(EmailInputState.none);
    });
  });
});

export function setUsers(logic: SearchPersonLogic) {
  logic.init([
    { firstName: 'Ed', lastName: 'Downs', userName: 'Ed Downs' },
    { firstName: 'Eric', lastName: 'Neff', userName: 'Eric Neff' },
    { firstName: 'Kathy', lastName: 'Davies', userName: 'Kathy Davies' },
  ]);
}
