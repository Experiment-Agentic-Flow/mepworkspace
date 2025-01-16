import { LetterListPipe } from './letter-list.pipe';

describe('LetterListPipe', () => {
  let pipe: LetterListPipe;

  beforeEach(() => {
    pipe = new LetterListPipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should transform to proper letters', () => {
    expect(pipe.transform(0)).toBe('a');
    expect(pipe.transform(1)).toBe('b');
    expect(pipe.transform(2)).toBe('c');
  });
});
