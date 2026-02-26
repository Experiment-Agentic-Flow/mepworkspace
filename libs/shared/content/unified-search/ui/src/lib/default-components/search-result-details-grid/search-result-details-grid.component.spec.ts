import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import {
  defaultMEPGridOptions,
  MEPGridComponent,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { SearchResultDetailsGridComponent } from './search-result-details-grid.component';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('SearchResultDetailsGridComponent ', () => {
  let component: SearchResultDetailsGridComponent;
  let fixture: ComponentFixture<SearchResultDetailsGridComponent>;

  const details = [{ id: 'id1' }, { id: 'id2' }];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepGridModule],
      declarations: [SearchResultDetailsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
    component = fixture.componentInstance;
    component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
    component.details = details;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('Grid Detail Data', () => {
    it('should load the details on first load', () => {
      initComponent();
      expect(component.gridOptions.dataSource).toEqual(details);
    });

    it('should show spinner when grid is shown and data is not loaded', () => {
      const fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      const component = fixture.componentInstance;
      component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
      component.details = [];
      component.detailsSpinnerVisible = true;
      fixture.detectChanges();

      expect(component.spinnerVisible).toBe(true);
    });

    it('should refresh the details when details change', () => {
      initComponent();

      const optionSpy = jest.fn();
      component.detailsGrid = <any>{ dxGrid: <any>{ instance: <any>{ option: optionSpy } } };

      // Simulate input change
      const newDetails = [{ id: 'id3' }, { id: 'id4' }];
      component.details = newDetails;
      component.ngOnChanges({
        details: {
          currentValue: newDetails,
          previousValue: details,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(optionSpy).toHaveBeenCalledWith('dataSource', newDetails);
    });

    it('should hide spinner after grid is populated', () => {
      initComponent();

      const optionSpy = jest.fn();
      component.detailsGrid = <any>{ dxGrid: <any>{ instance: <any>{ option: optionSpy } } };
      component.detailsSpinnerVisible = true;

      // Simulate input change
      const newDetails = [{ id: 'id3' }, { id: 'id4' }];
      component.details = newDetails;
      component.ngOnChanges({
        details: {
          currentValue: newDetails,
          previousValue: details,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.spinnerVisible).toBe(false);
    });

    it('should validate the details are unique', () => {
      // Test with unique IDs - should not throw
      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
      component.details = [{ id: 'id1' }, { id: 'id2' }, { id: 'id3' }];

      expect(() => fixture.detectChanges()).not.toThrow();
    });

    it('should throw error when details have missing id property', () => {
      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
      component.details = [{ id: 'id1' }, { id: null }, { id: 'id3' }] as any;

      expect(() => fixture.detectChanges()).toThrow(
        "[SearchResultDetailsGrid] item(s) missing required 'id' property."
      );
    });

    it('should throw error when details have undefined id property', () => {
      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
      component.details = [{ id: 'id1' }, { id: undefined }, { id: 'id3' }] as any;

      expect(() => fixture.detectChanges()).toThrow(
        "[SearchResultDetailsGrid] item(s) missing required 'id' property."
      );
    });

    it('should throw error when details have duplicate ids', () => {
      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
      component.details = [{ id: 'id1' }, { id: 'id2' }, { id: 'id1' }];

      expect(() => fixture.detectChanges()).toThrow('[SearchResultDetailsGrid] Duplicate id(s) detected');
    });

    it('should not throw error when details array is empty', () => {
      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
      component.details = [];

      expect(() => fixture.detectChanges()).not.toThrow();
    });

    it('should not throw error when details array is null', () => {
      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
      component.details = null as any;

      expect(() => fixture.detectChanges()).not.toThrow();
    });
  });

  describe('Grid Configuration', () => {
    it('should set keyExpr to be id', () => {
      initComponent();
      expect(component.gridOptions.keyExpr).toBe('id');
    });

    it('should set editing mode to be cell', () => {
      initComponent();
      expect(component.gridOptions.editing.mode).toBe('cell');
    });

    it('should configure scrolling to show scrollbar on hover', () => {
      initComponent();
      expect(component.gridOptions.scrolling.showScrollbar).toBe('onHover');
    });

    it('should configure scrolling with virtual row rendering mode', () => {
      initComponent();
      expect(component.gridOptions.scrolling.rowRenderingMode).toBe('virtual');
    });

    it('should configure scrolling mode as virtual', () => {
      initComponent();
      expect(component.gridOptions.scrolling.mode).toBe('virtual');
    });

    it('should set page size to 100', () => {
      initComponent();
      expect(component.gridOptions.paging.pageSize).toBe(100);
    });

    it('should enable column reordering', () => {
      initComponent();
      expect(component.gridOptions.allowColumnReordering).toBe(true);
    });

    it('should clone provided grid options to avoid mutation', () => {
      const originalOptions = defaultMEPGridOptions;
      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(originalOptions) as any;
      component.details = details;
      fixture.detectChanges();

      // Modify the component's grid options
      component.gridOptions.paging.pageSize = 50;

      // Original should remain unchanged
      expect(originalOptions.paging.pageSize).not.toBe(50);
    });

    it('should preserve provided options columns configuration', () => {
      const customOptions = {
        ...defaultMEPGridOptions,
        columns: [{ dataField: 'testColumn', caption: 'Test' }],
      };

      fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
      component = fixture.componentInstance;
      component.detailsGridOptions = signal(customOptions) as any;
      component.details = details;
      fixture.detectChanges();

      expect(component.gridOptions.columns).toEqual([{ dataField: 'testColumn', caption: 'Test' }]);
    });
  });
});
