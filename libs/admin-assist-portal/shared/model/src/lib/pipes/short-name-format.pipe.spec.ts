import { ShortNameFormatPipe } from "./short-name-format.pipe";

describe('ShortNameFormatPipe', () => {
  let pipe: ShortNameFormatPipe;

  beforeEach(() => {
    pipe = new ShortNameFormatPipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should format the name correctly', () => {
    const name = 'John Doe';
    const result = pipe.transform(name);

    expect(result).toBe('J. Doe');
  });

  ["John", "John ", " John", " ", null, undefined].forEach(name => {
    it(`should return "No name available." if the name is "${name}"`, () => {
      const result = pipe.transform(name);
    
      expect(result).toBe('No name available.');
    });
  });
});