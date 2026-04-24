import { FilterSource, ValueChecked } from './filter-source';
import { NoneCondition } from './filter-conditions';

describe(FilterSource.name, () => {
    let subject: FilterSource;

    beforeEach(() => {
        subject = new FilterSource('cost', 'Cost');
        subject.condition = new NoneCondition();
        subject.filterByValueChecked = { '1': new ValueChecked(true), '2': new ValueChecked(true) };
    });

    describe('addItem', () => {
        it('should cover the rest', () => { // COVERAGE_ONLY
            expect(subject.dispalySource.length).toBe(0);

            subject.addItem({ id: '1', name: undefined, checked: true });
            expect(subject.dispalySource.length).toBe(1);

            subject.addItem(subject.dispalySource[0]);
            expect(subject.dispalySource.length).toBe(2);
        });
    });

});
