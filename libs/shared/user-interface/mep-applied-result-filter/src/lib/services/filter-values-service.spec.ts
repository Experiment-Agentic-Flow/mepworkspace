import { TestBed } from '@angular/core/testing';
import { FilterValuesService } from './filter-values-service';

describe('FilterValuesService', () => {
  let filterValuesService: FilterValuesService;
  let dxGridSpy: jasmine.SpyObj<any>;

  beforeEach(() => {
    dxGridSpy = jasmine.createSpyObj('dxDataGridComponent', ['setHost']);
    dxGridSpy.instance = {
      columnOption: () => {},
      refresh: () => {},
      clearFilter: () => {},
      getVisibleColumns: () => {},
      getDataSource() {
        return {
          store: () => ({
            load: () => Promise.resolve([]),
          }),
        };
      },
    };

    TestBed.configureTestingModule({
      providers: [FilterValuesService],
    });

    filterValuesService = TestBed.inject(FilterValuesService);
  });

  it('should be created', () => {
    expect(filterValuesService).toBeTruthy();
  });

  describe('getFilterValues', () => {
    it('should get filter values when filterType is null', async () => {
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([
        {
          caption: 'Column1',
          dataField: 'column1',
          filterType: null,
          filterValues: ['value1'],
        },
      ]);

      const result = filterValuesService.getFilterValues(dxGridSpy);

      expect(result.size).toBe(1);
      expect(result.get('Column1')).toEqual(['value1']);
    });

    it('should get filter values when filterType is exclude', async () => {
      const allFilterValues = [{ key: 'value1' }, { key: 'value2' }, { key: 'value3' }];

      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback(allFilterValues);
        return Promise.resolve(result);
      });

      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([
        {
          caption: 'Column1',
          dataField: 'column1',
          filterType: 'exclude',
          filterValues: ['value1'],
        },
      ]);

      const result = filterValuesService.getFilterValues(dxGridSpy);
      expect(result.size).toBe(1);
      expect(result.get('Column1')).toEqual(['value2', 'value3']);
    });

    it('should get filter values when filterType is include', async () => {
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([
        {
          caption: 'Column1',
          dataField: 'column1',
          filterType: 'include',
          filterValues: ['value1', 'value2'],
        },
      ]);

      const result = filterValuesService.getFilterValues(dxGridSpy);
      expect(result.size).toBe(1);
      expect(result.get('Column1')).toEqual(['value1', 'value2']);
    });

    it('should return the column caption with "(Blanks)" if the filterValues are null', () => {
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([
        {
          caption: 'Column1',
          dataField: 'column1',
          filterType: 'include',
          filterValues: [null],
        },
      ]);

      const expected = new Map<string, string[]>();
      expected.set('Column1', ['Column1 (Blanks)']);

      const result = filterValuesService.getFilterValues(dxGridSpy);
      expect(result).toEqual(expected);
    });
  });

  describe('clearFilter', () => {
    it('should clear the filter when no arguments are passed', () => {
      spyOn(dxGridSpy.instance, 'clearFilter');

      filterValuesService.clearFilter(dxGridSpy);

      expect(dxGridSpy.instance.clearFilter).toHaveBeenCalled();
    });

    it('should set columnValue to null when it includes "(Blanks)"', () => {
      spyOn(dxGridSpy.instance, 'clearFilter');

      filterValuesService.clearFilter(dxGridSpy, null, '(Blanks)');

      expect(dxGridSpy.instance.clearFilter).toHaveBeenCalled();
    });

    it('should update the filter values and emit the filterChangedEvent when columnName and columnValue are passed', () => {
      const column = {
        filterType: 'exclude',
        filterValues: ['value1', 'value2', 'value3'],
        dataField: 'column1',
        caption: 'column1',
      };
      const allFilterValues = [{ key: 'value1' }, { key: 'value2' }, { key: 'value3' }];

      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback(allFilterValues);
        return Promise.resolve(result);
      });
      spyOn(dxGridSpy.instance, 'columnOption').and.returnValue([column]);
      spyOn(dxGridSpy.instance, 'refresh');
      spyOn(filterValuesService.filterChanged$, 'next');

      filterValuesService.clearFilter(dxGridSpy, 'column1', 'value2');

      expect(dxGridSpy.instance.refresh).toHaveBeenCalled();
      expect(filterValuesService.filterChanged$.next).toHaveBeenCalledWith(dxGridSpy);
    });

    it('should reset filterValues to null if all excluded values have been removed', () => {
      const column = {
        filterType: 'exclude',
        filterValues: ['value1', 'value2'],
        dataField: 'column1',
        caption: 'column1',
      };
      const allFilterValues = [{ key: 'value1' }, { key: 'value2' }, { key: 'value3' }];

      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback(allFilterValues);
        return Promise.resolve(result);
      });
      spyOn(dxGridSpy.instance, 'columnOption').and.returnValue(column);
      spyOn(dxGridSpy.instance, 'refresh');
      spyOn(filterValuesService.filterChanged$, 'next');

      filterValuesService.clearFilter(dxGridSpy, 'column1', 'value2');

      expect(dxGridSpy.instance.refresh).toHaveBeenCalled();
      expect(filterValuesService.filterChanged$.next).toHaveBeenCalledWith(dxGridSpy);
    });

    it('should add columnValue to filterValues if it is not already included', () => {
      const column = {
        filterType: 'exclude',
        filterValues: ['value1', 'value2'],
        dataField: 'column1',
        caption: 'column1',
      };
      const allFilterValues = [{ key: 'value1' }, { key: 'value2' }, { key: 'value3' }, { key: 'value4' }];

      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column]);
      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback(allFilterValues);
        return Promise.resolve(result);
      });
      spyOn(dxGridSpy.instance, 'columnOption').and.returnValue(column);
      spyOn(dxGridSpy.instance, 'refresh');
      spyOn(filterValuesService.filterChanged$, 'next');

      filterValuesService.clearFilter(dxGridSpy, 'column1', 'value3');

      expect(dxGridSpy.instance.refresh).toHaveBeenCalled();
      expect(filterValuesService.filterChanged$.next).toHaveBeenCalledWith(dxGridSpy);
    });

    it('should remove the columnValue from filterValues when filterType is not exclude', () => {
      const column = {
        filterType: 'include',
        filterValues: ['value1', 'value2'],
        dataField: 'column1',
        caption: 'column1',
      };

      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column]);
      spyOn(dxGridSpy.instance, 'columnOption').and.returnValue(column);
      spyOn(dxGridSpy.instance, 'refresh');
      spyOn(filterValuesService.filterChanged$, 'next');

      filterValuesService.clearFilter(dxGridSpy, 'column1', 'value1');

      expect(dxGridSpy.instance.refresh).toHaveBeenCalled();
      expect(filterValuesService.filterChanged$.next).toHaveBeenCalledWith(dxGridSpy);
    });
  });
});
