import { FilterSource, ValueChecked } from './filter-source';
import { NoneCondition } from '@hcworkspace/ecui/ui-common';

describe(FilterSource.name, () => {
    it('should cover the rest', () => {
        const subject = new FilterSource('cost', 'Cost');
        subject.condition = new NoneCondition();
        subject.filterByValueChecked = {'1': new ValueChecked(true), '2': new ValueChecked(true)};

        expect(subject.dispalySource.length).toBe(0);

        subject.addItem({id:'1', name:undefined, checked: true});
        expect(subject.dispalySource.length).toBe(1);

        subject.addItem(subject.dispalySource[0]);
        expect(subject.dispalySource.length).toBe(2);
    });
})