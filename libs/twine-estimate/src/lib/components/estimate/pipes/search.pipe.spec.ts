import { SearchPipe } from './search.pipe';

describe('SearchPipe', () => {
    it('transform', () => {
        let subject = new SearchPipe();
        expect(subject).toBeDefined();
        expect(subject.transform(undefined, undefined, 0).length).toBe(0);

        let items = [];
        expect(subject.transform(items, undefined, 0)).toBe(items);
        expect(subject.transform(items, ' ', 1)).toBe(items);

        items.push({name: 'abc'}, {name: 'def'});
        expect(subject.transform(items, 'abc', 3, 'name').length).toBe(1);
    });
});