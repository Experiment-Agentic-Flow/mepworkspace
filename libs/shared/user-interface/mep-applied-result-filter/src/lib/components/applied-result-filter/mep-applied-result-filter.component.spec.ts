import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { MEPAppliedResultFilterComponent } from './mep-applied-result-filter.component';
import dxDataGrid from 'devextreme/ui/data_grid';
import { OptionChangedEventInfo } from 'devextreme/core/dom_component';

describe('MEPAppliedResultFilterComponent', () => {
  let component: MEPAppliedResultFilterComponent;
  let fixture: ComponentFixture<MEPAppliedResultFilterComponent>;
  let dxGridSpy: jasmine.SpyObj<any>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      declarations: [MEPAppliedResultFilterComponent, MockComponent(ChipComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
    component = fixture.componentInstance;
    component.gridOptions = <any>{};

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
    component.gridInstance = dxGridSpy.instance;

    component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Chip Component', () => {
    it('should set filter id', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.id).toEqual('1');
    });

    it('should show filter text', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.text).toEqual('manufacturer1');
    });

    it('should show clear button by default', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeTruthy();
    });

    it('should show default background color if custom config not provided', () => {
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.backgroundColor).toEqual('#CBCDD6');
    });

    it('should show default text color if custom config not provided', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#363545');
    });

    it('should show clear button when custom config showChipClearbutton set to true', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { showChipClearButton: true };
      component.gridOptions = <any>{
        onOptionChanged: () => {},
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeTruthy();
    });

    it('should not show clear button when custom config showChipClearbutton set to false', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { showChipClearButton: false };
      component.gridOptions = <any>{
        onOptionChanged: () => {},
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeFalsy();
    });

    it('should show custom background color if custom config chipBackgroundColor is set', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { chipBackgroundColor: '#FFFFFF' };
      component.gridOptions = <any>{
        onOptionChanged: () => {},
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.backgroundColor).toEqual('#FFFFFF');
    });

    it('should show default text color if custom config chipTextColor is set', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { chipTextColor: '#FFFFFF' };
      component.gridOptions = <any>{
        onOptionChanged: () => {},
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#FFFFFF');
    });
  });

  describe('onOptionChanged', () => {
    beforeEach(() => {
      component.gridInstance = null;
      component.appliedResultFilters = null;
      const column = { caption: 'Column 1', filterValues: ['Value 1', 'Value 2'] };
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column]);
      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback([{ key: 'Value 1' }, { key: 'Value 2' }]);
        return Promise.resolve(result);
      });
    });

    it('should be able to call gridOptions onOptionChanged', () => {
      const dxGrid = {
        instance: () => dxGridSpy.instance,
      };

      component.gridInstance = null;
      expect(component.gridOptions.onOptionChanged).not.toBeNull();

      component.gridOptions.onOptionChanged({
        component: dxGrid as unknown as dxDataGrid,
        fullName: null,
      } as unknown as OptionChangedEventInfo<dxDataGrid<any, any>>);

      expect(component.gridInstance).toEqual(dxGridSpy.instance);
    });

    it('should assign grid instance and set filters when event full name is filter', () => {
      const dxGrid = {
        instance: () => dxGridSpy.instance,
      };

      const expected = [
        {
          filterKey: 'Column 1',
          id: '0',
          filterText: 'Value 1',
        },
        {
          filterKey: 'Column 1',
          id: '1',
          filterText: 'Value 2',
        },
      ];

      component.onOptionChanged({ component: dxGrid as unknown as dxDataGrid, fullName: 'filter' });

      expect(component.gridInstance).toEqual(dxGridSpy.instance);
      expect(component.appliedResultFilters).toEqual(expected);
    });

    it('should assign grid instance and set filters when event full name is filter', () => {
      const dxGrid = {
        instance: () => dxGridSpy.instance,
      };

      const expected = [
        {
          filterKey: 'Column 1',
          id: '0',
          filterText: 'Value 1',
        },
        {
          filterKey: 'Column 1',
          id: '1',
          filterText: 'Value 2',
        },
      ];

      component.onOptionChanged({ component: dxGrid as unknown as dxDataGrid, fullName: 'datasource' });

      expect(component.gridInstance).toEqual(dxGridSpy.instance);
      expect(component.appliedResultFilters).toEqual(expected);
    });

    it('should assign grid instance but no filters set when fullName is not datasource or filter', () => {
      const dxGrid = {
        instance: () => dxGridSpy.instance,
      };

      component.onOptionChanged({ component: dxGrid as unknown as dxDataGrid, fullName: 'test' });

      expect(component.gridInstance).toEqual(dxGridSpy.instance);
      expect(component.appliedResultFilters).toEqual(null);
    });

    it('should assign grid instance but no filters set when fullName is null', () => {
      const dxGrid = {
        instance: () => dxGridSpy.instance,
      };

      component.onOptionChanged({ component: dxGrid as unknown as dxDataGrid, fullName: null });

      expect(component.gridInstance).toEqual(dxGridSpy.instance);
      expect(component.appliedResultFilters).toEqual(null);
    });
  });

  describe('mapAppliedFilters', () => {
    it('should create filter array', () => {
      const map = new Map<string, string[]>();
      map.set('Column 1', ['Column 1 - Value 1', 'Column 1 - Value 2']);
      map.set('Column 2', ['Column 2 - Value 1', 'Column 2 - Value 2']);

      const expected = [
        {
          filterKey: 'Column 1',
          id: '0',
          filterText: 'Column 1 - Value 1',
        },
        {
          filterKey: 'Column 1',
          id: '1',
          filterText: 'Column 1 - Value 2',
        },
        {
          filterKey: 'Column 2',
          id: '2',
          filterText: 'Column 2 - Value 1',
        },
        {
          filterKey: 'Column 2',
          id: '3',
          filterText: 'Column 2 - Value 2',
        },
      ];

      const result = component.mapAppliedFilters(map);
      expect(result).toEqual(expected);
    });
  });

  describe('getFilterValues', () => {
    it('should return an empty map when no columns have filters', () => {
      const column1 = { caption: 'Column 1', filterValues: null };
      const column2 = { caption: 'Column 2', filterValues: null };

      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column1, column2]);

      const result = component.getFilterValues();
      expect(result.size).toBe(0);
    });

    it('should return the column caption with "(Blanks)" if filter type is not specified and the filter value is null', () => {
      const column1 = { caption: 'Column 1', filterValues: [null] };
      const column2 = { caption: 'Column 2', filterValues: null };
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column1, column2]);

      const expected = new Map<string, string[]>();
      expected.set('Column 1', ['Column 1 (Blanks)']);

      const result = component.getFilterValues();

      expect(result).toEqual(expected);
      expect(dxGridSpy.instance.getVisibleColumns).toHaveBeenCalled();
    });

    it('should return the column caption with "(Blanks)" if filter is exclude and the filter value is null', () => {
      const column = { caption: 'Column 1', filterType: 'EXCLUDE', filterValues: ['Value 1', 'Value 2'] };
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column]);
      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback([{ key: null }, { key: 'Value 1' }, { key: 'Value 2' }]);
        return Promise.resolve(result);
      });

      const expected = new Map<string, string[]>();
      expected.set('Column 1', ['Column 1 (Blanks)']);

      const result = component.getFilterValues();

      expect(result).toEqual(expected);
      expect(dxGridSpy.instance.getVisibleColumns).toHaveBeenCalled();
    });

    it('should return multiple values if filter type is not specified and the are multiple filter values', () => {
      const column = { caption: 'Column 1', filterValues: [null, 'Value 1', 'Value 2'] };
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column]);

      const expected = new Map<string, string[]>();
      expected.set('Column 1', ['Column 1 (Blanks)', 'Value 1', 'Value 2']);

      const result = component.getFilterValues();

      expect(result).toEqual(expected);
      expect(dxGridSpy.instance.getVisibleColumns).toHaveBeenCalled();
    });
  });

  describe('clearFilter', () => {
    it('should clear the filter when no arguments are passed', () => {
      spyOn(dxGridSpy.instance, 'clearFilter');

      component.clearFilter(null);

      expect(dxGridSpy.instance.clearFilter).toHaveBeenCalled();
    });

    it('should clear filter when type not specified', () => {
      const column = { caption: 'Column 1', filterValues: [null, 'Value 2'] };
      spyOn(dxGridSpy.instance, 'columnOption').and.returnValue(column);
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column]);
      spyOn(dxGridSpy.instance, 'refresh');
      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback([{ key: null }, { key: 'Value 2' }]);
        return Promise.resolve(result);
      });
      component.appliedResultFilters = [
        {
          filterKey: 'Column 1',
          id: '0',
          filterText: 'Column 1 - (Blanks)',
        },
        {
          filterKey: 'Column 1',
          id: '1',
          filterText: 'Value 2',
        },
      ];

      const expected = [
        {
          filterKey: 'Column 1',
          id: '0',
          filterText: 'Value 2',
        },
      ];

      component.clearFilter(component.appliedResultFilters[0].id);

      expect(dxGridSpy.instance.columnOption).toHaveBeenCalled();
      expect(dxGridSpy.instance.getVisibleColumns).toHaveBeenCalled();
      expect(dxGridSpy.instance.refresh).toHaveBeenCalled();
      expect(component.appliedResultFilters).toEqual(expected);
    });

    it('should clear filter when type is excluded', () => {
      const column = { caption: 'Column 1', filterType: 'exclude', filterValues: [] };
      spyOn(dxGridSpy.instance, 'columnOption').and.returnValue(column);
      spyOn(dxGridSpy.instance, 'getVisibleColumns').and.returnValue([column]);
      spyOn(dxGridSpy.instance, 'refresh');
      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback([{ key: 'Value 1' }, { key: 'Value 2' }]);
        return Promise.resolve(result);
      });
      component.appliedResultFilters = [
        {
          filterKey: 'Column 1',
          id: '0',
          filterText: 'Value 1',
        },
        {
          filterKey: 'Column 1',
          id: '1',
          filterText: 'Value 2',
        },
      ];

      const expected = [
        {
          filterKey: 'Column 1',
          id: '0',
          filterText: 'Value 2',
        },
      ];

      component.clearFilter(component.appliedResultFilters[0].id);

      expect(dxGridSpy.instance.columnOption).toHaveBeenCalled();
      expect(dxGridSpy.instance.getVisibleColumns).toHaveBeenCalled();
      expect(dxGridSpy.instance.refresh).toHaveBeenCalled();
      expect(component.appliedResultFilters).toEqual(expected);
    });
  });
});
