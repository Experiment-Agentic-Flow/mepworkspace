import { TestBed } from '@angular/core/testing';
import { applyFilter, StartsWithPipe, ContainsPipe } from './list-filters.pipe';


describe('list-filters', () => {

    describe('applyFilter', () => {
        it('should include all items when the filter is not defined', () => {
            const result = applyFilter([{}], null, null);
            expect(result).toEqual([{}]);
        });

        it('should include all items when there is a single filter criteria and the value is blank, null or undefined', () => {
            const result = applyFilter([{ name: 'item-a' }], { name: '' }, null);
            expect(result).toEqual([{ name: 'item-a' }]);
        });

        it('should run the match function on those items where the filter criteria is not blank, null or undefined', () => {
            const matcher = (a, b) => { return true; }
            
            const result = applyFilter(
                [{ name: 'item-a', isActive: false }],
                { isActive: false },
                matcher
            );
            expect(result).toEqual([{ name: 'item-a', isActive: false }]);
        });

        it('should exclude an item if any one of the filter criteria do not match', () => {
            const matcher = (a, b) => { return a === b; }
            const result = applyFilter(
                [{ name: 'item-a', isActive: false }, { name: 'item-b', isActive: true }],
                { name: '', isActive: true },
                matcher
            );
            expect(result).toEqual([{ name: 'item-b', isActive: true }]);
        });

        it('should include an item if all the filter criteria match', () => {
            const matcher = (a, b) => { return true; }
            const result = applyFilter(
                [{ name: 'item-a', isActive: true }],
                { name: '', isActive: true },
                matcher
            );
            expect(result).toEqual([{ name: 'item-a', isActive: true }]);
        });
    });

    describe('startsWith', () => {
        it('should include only those items that start with the specified criteria value ignoring casing', () => {
            
            // Arrange
            const subject = new StartsWithPipe();
            const list = [{ name: 'item-a'}, { name: 'item-b'}, { name: 'other'}];
            const filter = { name: 'ITEM' }
            
            // Act
            const result = subject.transform(list, filter);
            
            // Assert
            expect(result).toEqual([{ name: 'item-a' }, { name: 'item-b'}]);
        });
    });

    describe('contains', () => {
        it('should include only those items that contain the specified criteria value, ignoring casing', () => {
            
            // Arrange
            const subject = new ContainsPipe();
            const list = [{ name: 'item -x- a'}, { name: 'item -x- b'}, { name: 'item-c'}];
            const filter = { name: '-X-' }
            
            // Act
            const result = subject.transform(list, filter);
            
            // Assert
            expect(result).toEqual([{ name: 'item -x- a' }, { name: 'item -x- b'}]);
        });
    });
});
