import { NonDeletedPipe } from './non-deleted-pipe';

describe('Pipe', () => {
  it('pipe transform', () => {
    const subject = new NonDeletedPipe();
    expect(subject).toBeDefined();
    expect(subject.transform(undefined, undefined).length).toBe(0);

    const items = [];
    expect(subject.transform(items, undefined)).toEqual(items);

    items.push({ name: 'abc', isDeleted: true }, { name: 'def', isDeleted: false });
    expect(subject.transform(items, 'name').length).toBe(2);

    expect(subject.transform(items, undefined).length).toBe(1);
    expect(subject.getPropertyValue(undefined, '')).toBe(undefined);
  });
});
