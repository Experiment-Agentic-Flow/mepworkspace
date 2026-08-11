import { CommonModule } from '@angular/common';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Input,
  signal,
  provideZoneChangeDetection,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DevextremeTestDoublesModule,
  DxDataGridTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import {
  MepToolbarComponent,
  MEPToolbarItem,
  ToolbarTemplatesComponent,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import dxDataGrid, {
  CellPreparedEvent,
  ContextMenuPreparingEvent,
  EditorPreparingEvent,
  FilterRow,
} from 'devextreme/ui/data_grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { MepGridRowEditingService } from '../../services/mep-grid-row-editing.service';
import { MepGridColumnContextMenuService } from '../../services/mep-grid-column-context-menu.service';
import { MEPGridOptionsDirective } from './configuration/mep-grid-options.directive';
import {
  createExtensionMethods,
  defaultMEPExtensionMethods,
  MEPExtensionMethods,
} from './extensions/extension-methods';
import { MEPGridComponent } from './mep-grid.component';
import { createColumnOptions, rowSelectorColumn } from './options/column-options';
import { CustomCellTemplateLoaderService } from './services/custom-cell-template-loader.service';
import { FilterRowConfigurationService } from './services/filter-row-configuration.service';
import { BaseCellTemplateComponent } from './templates/common/base-cell-template.component';
import { CommonCellTemplatesComponent } from './templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './templates/common/common-header-cell-templates.component';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import dxTreeList from 'devextreme/ui/tree_list';
import { validateDevExtremeLicense } from 'devextreme-validator';
import CustomStore from 'devextreme/data/custom_store';

validateDevExtremeLicense();

@Component({
  selector: 'mock-cell-template',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

describe('MEPGridComponent', () => {
  const initComponent = (customGridOptions = {}) => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = setupMepGridOptions(customGridOptions);

    return { fixture, component };
  };

  /**
   * Helper function to set up standardized MEP grid options with customizable overrides
   */
  const setupMepGridOptions = (customGridOptions: any) => {
    const defaultOptions = {
      columns: [{}],
      toolbarOptions: {
        showColumnGrouping: false,
        reorderItems: { isVisible: signal(false) },
      },
      filterRow: {},
      grouping: {},
      selection: {
        showRowSelector: true,
        enabled: true,
        mode: 'multiple',
      },
    };

    return { ...defaultOptions, ...customGridOptions } as any;
  };

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    const rowEditingService = MockService(MepGridRowEditingService, {
      isNewRowActive: signal(false),
      isRowValid: signal(false),
      isRowDirty: signal(false),
      isRowEditing: signal(false),
    });

    const customCellTemplateLoaderService = MockService(CustomCellTemplateLoaderService, {
      loadCustomCellTemplates: jest.fn().mockReturnValue([]),
    });

    const filterRowConfigurationService = MockService(FilterRowConfigurationService, {
      performFilterRowTranslations: jest.fn().mockReturnValue([]),
    });
    TestBed.configureTestingModule({
      imports: [
        CommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      declarations: [
        MEPGridComponent,
        ContentHostDirective,
        MockComponent(CommonHeaderCellTemplatesComponent),
        MockComponent(CommonCellTemplatesComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(MEPGridOptionsDirective),
        MockDirective(MEPTemplateDirective),
        MockComponent(ToolbarTemplatesComponent),
        MockComponent(MepInfographicComponent),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
    const columnContextMenuService = MockService(MepGridColumnContextMenuService, {
      addMenuItems: jest.fn(),
      fitColumn: jest.fn(),
      fitAllColumns: jest.fn(),
      setupColumnAutoFitOnSeparatorDblClick: jest.fn(),
    });
    TestBed.overrideProvider(MepGridRowEditingService, { useValue: rowEditingService });
    TestBed.overrideProvider(CustomCellTemplateLoaderService, { useValue: customCellTemplateLoaderService });
    TestBed.overrideProvider(FilterRowConfigurationService, { useValue: filterRowConfigurationService });
    TestBed.overrideProvider(MepGridColumnContextMenuService, { useValue: columnContextMenuService });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Datasource', () => {
    it('should set the grid datasource', () => {
      const { fixture, component } = initComponent({
        dataSource: [{ itemDescription: 'item description 1' }, { itemDescription: 'item description 2' }],
      });

      fixture.detectChanges();

      expect(component.dxGrid.dataSource).toEqual([
        { itemDescription: 'item description 1' },
        { itemDescription: 'item description 2' },
      ]);
    });

    it('should use the dataSource input when provided', () => {
      const signalData = [{ itemDescription: 'signal item 1' }, { itemDescription: 'signal item 2' }];
      const { fixture, component } = initComponent({
        dataSource: [{ itemDescription: 'options item' }],
      });

      fixture.componentRef.setInput('dataSource', signalData);
      fixture.detectChanges();

      expect(component.dxGrid.dataSource).toEqual(signalData);
    });

    it('should fall back to gridOptions.dataSource when dataSource input is not provided', () => {
      const optionsData = [{ itemDescription: 'options item 1' }];
      const { fixture, component } = initComponent({
        dataSource: optionsData,
      });

      fixture.detectChanges();

      expect(component.resolvedDataSource()).toEqual(optionsData);
      expect(component.dxGrid.dataSource).toEqual(optionsData);
    });
  });

  it('should throw an error if the grid config does not contain any column options', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    fixture.componentInstance.gridOptions = { columns: null as any };
    expect(() => fixture.detectChanges()).toThrow();
  });

  it('should have the spinner enabled initially', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(fixture.componentInstance.isLoadPanelDisabled).toEqual(false);
  });

  describe('Grid Api', () => {
    it('should emit the grid api as part of the gridApiReady event during initialization', () => {
      const rowService = TestBed.inject(MepGridRowEditingService);
      const newRowActiveSignal = signal(false).asReadonly();
      const rowValidSignal = signal(false).asReadonly();
      const rowHasChangesSignal = signal(false).asReadonly();
      const rowIsEditingSignal = signal(false).asReadonly();
      Object.defineProperty(rowService, 'isNewRowActive', {
        get: jest.fn().mockReturnValue(newRowActiveSignal),
      });
      Object.defineProperty(rowService, 'isRowValid', {
        get: jest.fn().mockReturnValue(rowValidSignal),
      });
      Object.defineProperty(rowService, 'isRowDirty', {
        get: jest.fn().mockReturnValue(rowHasChangesSignal),
      });
      Object.defineProperty(rowService, 'isRowEditing', {
        get: jest.fn().mockReturnValue(rowIsEditingSignal),
      });

      const { fixture, component } = initComponent({});
      const emitSpy = jest.spyOn(component.gridApiReady, 'emit');

      fixture.detectChanges();

      expect(emitSpy).toHaveBeenCalled();
      const api = emitSpy.mock.lastCall[0];
      expect(api).toEqual(
        expect.objectContaining({
          isNewRowActive: newRowActiveSignal,
          isRowValid: rowValidSignal,
          isRowDirty: rowHasChangesSignal,
          isRowEditing: rowIsEditingSignal,
        })
      );
    });

    it('should focus last edited cell', () => {
      const rowService = TestBed.inject(MepGridRowEditingService);
      const newRowActiveSignal = signal(false).asReadonly();
      const newRowValidSignal = signal(false).asReadonly();
      const newRowHasChangesSignal = signal(false).asReadonly();
      Object.defineProperty(rowService, 'isNewRowActive', {
        get: jest.fn().mockReturnValue(newRowActiveSignal),
      });
      Object.defineProperty(rowService, 'isRowValid', {
        get: jest.fn().mockReturnValue(newRowValidSignal),
      });
      Object.defineProperty(rowService, 'isRowDirty', {
        get: jest.fn().mockReturnValue(newRowHasChangesSignal),
      });
      jest.spyOn(rowService, 'focusLastEditedCell');
      const { fixture, component } = initComponent();

      const emitSpy = jest.spyOn(component.gridApiReady, 'emit');
      fixture.detectChanges();
      const api = emitSpy.mock.lastCall[0];
      const lastFocusedCell = document.createElement('div');
      const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
      dxGridTestDouble.instance.getCellElement.mockReturnValue(lastFocusedCell);
      dxGridTestDouble.focusedRowIndex = 0;
      dxGridTestDouble.focusedColumnIndex = 2;

      api.focusLastEditedCell();

      expect(rowService.focusLastEditedCell).toHaveBeenCalledWith(component.dxGrid);
    });
  });

  describe('Row Moved', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;
    const gridRows = [{ data: { id: 'A' } }, { data: { id: 'B' } }, { data: { id: 'C' } }, { data: { id: 'D' } }];

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        showSelectedItemsCount: true,
      }));
      fixture.detectChanges();

      const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
      dxGridTestDouble.instance.getKeyByRowIndex.mockImplementation((index) =>
        gridRows[index] ? gridRows[index].data.id : null
      );
    });

    it('should emit moving an item between two lists in an upward direction', () => {
      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxDataGrid = {
        name: 'dxDataGrid',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn(),
      };

      Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);
      // Act (move C upward / forward be between A and B)
      const rowMoved = {
        fromIndex: 2,
        toIndex: 1,
        itemData: { id: 'A' },
        fromComponent: mockDxDataGrid,
        toComponent: mockDxDataGrid,
      };
      const emitSpy = jest.spyOn(component.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: 'A',
        upperBoundKey: 'B',
      });
    });

    it('should emit moving an item between two lists in a downward direction', () => {
      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxDataGrid = {
        name: 'dxDataGrid',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn(),
      };

      Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);

      // Act (move B downward / backward to be between C and D)
      const rowMoved = {
        fromIndex: 1,
        toIndex: 2,
        itemData: { id: 'B' },
        fromComponent: mockDxDataGrid,
        toComponent: mockDxDataGrid,
      };
      const emitSpy = jest.spyOn(component.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: 'C',
        upperBoundKey: 'D',
      });
    });

    it('should emit moving an item at the top of the grid', () => {
      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxDataGrid = {
        name: 'dxDataGrid',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn(),
      };

      Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);

      // Act (move A to be last item)
      const rowMoved = {
        fromIndex: 0,
        toIndex: 3,
        itemData: { id: 'A' },
        fromComponent: mockDxDataGrid,
        toComponent: mockDxDataGrid,
      };
      const emitSpy = jest.spyOn(component.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: 'D',
        upperBoundKey: null,
      });
    });

    it('should emit moving an item at the bottom of the grid', () => {
      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxDataGrid = {
        name: 'dxDataGrid',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn(),
      };

      Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);

      // Act (move D to be first item)
      const rowMoved = {
        fromIndex: 3,
        toIndex: 0,
        itemData: { id: 'D' },
        fromComponent: mockDxDataGrid,
        toComponent: mockDxDataGrid,
      };
      const emitSpy = jest.spyOn(component.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: null,
        upperBoundKey: 'A',
      });
    });

    it('should not emit moving an item when moving action was performed outside the grid', () => {
      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxTreeList = {
        name: 'dxTreeList',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn(),
      };

      Object.setPrototypeOf(mockDxTreeList, dxTreeList.prototype);

      // Act (move row outside the grid)
      const rowMoved = { fromComponent: mockDxTreeList };
      const emitSpy = jest.spyOn(component.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('Row Editing', () => {
    it('should configure the row editing service with the editing options', () => {
      const rowService = TestBed.inject(MepGridRowEditingService);
      jest.spyOn(rowService, 'setEditingOptions');
      const { fixture, component } = initComponent();

      fixture.detectChanges();

      expect(rowService.setEditingOptions).toHaveBeenCalledWith(component.gridOptions.editing);
    });

    [
      'onSaved',
      'onEditCanceled',
      'onNewRowInitialized',
      'onFocusedCellChanging',
      'onRowValidating',
      'onEditorPreparing',
      'onEditingStart',
      'onCellPrepared',
    ].forEach((eventName: keyof MepGridRowEditingService) => {
      it(`should delegate the event: ${eventName} to the row editing service`, () => {
        const rowService = TestBed.inject(MepGridRowEditingService);
        const eventSpy = jest.spyOn(rowService, eventName as any);
        const { fixture, component } = initComponent();
        fixture.detectChanges();

        // Act
        const eventArgs = {};
        component[eventName](eventArgs);

        expect(eventSpy).toHaveBeenCalledWith(eventArgs);
      });
    });

    it(`should NOT delegate editingStart to the row editing service if consumer cancelled`, () => {
      const consumerCancellingEditingStart = (e) => {
        e.cancel = true;
      };
      const rowService = TestBed.inject(MepGridRowEditingService);
      const eventSpy = jest.spyOn(rowService, 'onEditingStart' as any);
      const { fixture, component } = initComponent();
      component.gridOptions.onEditingStart = consumerCancellingEditingStart;
      fixture.detectChanges();

      // Act
      const eventArgs = { cancel: false };
      consumerCancellingEditingStart(eventArgs);
      component.gridOptions.onEditingStart(eventArgs as any);

      expect(eventSpy).not.toHaveBeenCalledWith(eventArgs);
    });

    it(`should delegate editingStart to the row editing service if consumer did NOT cancel`, () => {
      const consumerNonCancellingEditingStart = (e) => {
        e.cancel = false;
      };
      const rowService = TestBed.inject(MepGridRowEditingService);
      const eventSpy = jest.spyOn(rowService, 'onEditingStart' as any);
      const { fixture, component } = initComponent();
      component.gridOptions.onEditingStart = consumerNonCancellingEditingStart;
      fixture.detectChanges();

      // Act
      const eventArgs = { cancel: false };
      consumerNonCancellingEditingStart(eventArgs);
      component.gridOptions.onEditingStart(eventArgs as any);

      expect(eventSpy).toHaveBeenCalledWith(eventArgs);
    });
  });

  describe('Templates', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent());
    });

    describe('Common Templates', () => {
      it(`should configure the common cell header templates with the specified currency symbol`, () => {
        component.gridOptions.currencySymbol = '$';
        fixture.detectChanges();

        const commonHeaderCellTemplates = fixture.debugElement
          .query(By.directive(CommonHeaderCellTemplatesComponent))
          .injector.get(CommonHeaderCellTemplatesComponent);
        expect(commonHeaderCellTemplates.currencySymbol).toEqual('$');
      });

      it(`should configure the common cell templates with the specified extension methods`, () => {
        component.gridOptions.extensionMethods = createExtensionMethods();
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement
          .query(By.directive(CommonCellTemplatesComponent))
          .injector.get(CommonCellTemplatesComponent);
        expect(commonCellTemplates.extensionMethods).toEqual(defaultMEPExtensionMethods);
      });
    });

    describe('Custom Templates', () => {
      it('should call the loadCustomCellTemplates with the correct parameters', () => {
        const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);

        const loadCustomCellTemplatesSpy = jest.spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates');

        component.ngOnInit();

        expect(loadCustomCellTemplatesSpy).toHaveBeenCalledWith(
          component.gridOptions.columns,
          component.gridOptions.extensionMethods,
          component.templateHost
        );
      });

      it('should call the loadCustomCellTemplates with the correct parameters when grid options are changed', () => {
        const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);

        const loadCustomCellTemplatesSpy = jest.spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates');

        component.gridOptions = {
          columns: [
            {
              dataField: 'newColumn2',
              name: 'newColumn2 ',
            },
            {
              dataField: 'newColumn1',
              name: 'newColumn1',
            },
          ],
        };

        component.ngOnChanges({
          gridOptions: {
            previousValue: {
              ...component.gridOptions,
              columns: [
                {
                  dataField: 'oldColumn1',
                  name: 'oldColumn1',
                },
                {
                  dataField: 'oldColumn2',
                  name: 'oldColumn2',
                },
              ],
            },
            currentValue: component.gridOptions,
            firstChange: false,
            isFirstChange: () => false,
          },
        });

        expect(loadCustomCellTemplatesSpy).toHaveBeenCalledWith(
          component.gridOptions.columns,
          component.gridOptions.extensionMethods,
          component.templateHost
        );
      });

      it('should update extensionMethods on custom cell template components when extensionMethods changes', () => {
        const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);
        const mockComponentRef = { setInput: jest.fn() };
        jest.spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates').mockReturnValue([mockComponentRef]);
        component.ngOnInit();

        const newExtensionMethods = createExtensionMethods();
        component.gridOptions.extensionMethods = newExtensionMethods;

        component.ngDoCheck();

        expect(mockComponentRef.setInput).toHaveBeenCalledWith('extensionMethods', newExtensionMethods);
      });

      it('should not update extensionMethods on custom cell template components when extensionMethods has not changed', () => {
        const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);
        const mockComponentRef = { setInput: jest.fn() };
        jest.spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates').mockReturnValue([mockComponentRef]);
        component.ngOnInit();

        component.gridOptions.extensionMethods = createExtensionMethods();
        component.ngDoCheck();
        mockComponentRef.setInput.mockClear();

        component.ngDoCheck();

        expect(mockComponentRef.setInput).not.toHaveBeenCalled();
      });
    });
  });

  describe('Summary totals', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        summary: { totalsLabelText: 'Totals' },
      }));
    });
    it('should add the totals label within the footer', fakeAsync(() => {
      const grid = document.createElement('div');
      const totalFooter = document.createElement('div');
      totalFooter.className = 'dx-datagrid-total-footer';
      const totalLabelContainer = document.createElement('div');
      totalLabelContainer.className = 'dx-datagrid-content';
      totalFooter.append(totalLabelContainer);
      grid.append(totalFooter);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
          updateDimensions: jest.fn(),
        },
      };

      fixture.detectChanges();

      component.onGridContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.textContent).toEqual('Totals');
      expect(totalLabelContainer.children.length).toEqual(1);
      expect(totalLabelContainer.children[0].className).toEqual('overall-total-label');
    }));

    it('should not add the totals label within the footer when the event element does not have the proper class set', fakeAsync(() => {
      const grid = document.createElement('div');
      const totalFooter = document.createElement('div');
      totalFooter.className = 'dx-datagrid-total-footer';
      const totalLabelContainer = document.createElement('div');
      totalLabelContainer.className = 'dx-datagrid-new-content';
      totalFooter.append(totalLabelContainer);
      grid.append(totalFooter);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
          updateDimensions: jest.fn(),
        },
      };

      fixture.detectChanges();

      fixture.componentInstance.onGridContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.innerHTML).toEqual('');
    }));

    it('should not add the totals label within the footer when summary in null', fakeAsync(() => {
      const grid = document.createElement('div');
      const totalFooter = document.createElement('div');
      totalFooter.className = 'dx-datagrid-total-footer';
      const totalLabelContainer = document.createElement('div');
      totalLabelContainer.className = 'dx-datagrid-content';
      totalFooter.append(totalLabelContainer);
      grid.append(totalFooter);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
          updateDimensions: jest.fn(),
        },
      };

      component.gridOptions.summary = null;
      fixture.detectChanges();

      fixture.componentInstance.onGridContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.innerHTML).toEqual('');
    }));

    it('should apply the overall totals styling in addition to any custom styling that has been defined for summary total items', () => {
      component.gridOptions.summary = {
        totalItems: [{ cssClass: 'custom-class' }],
      };
      fixture.detectChanges();

      expect(component.gridOptions.summary.totalItems[0].cssClass).toEqual('custom-class overall-total');
    });
  });

  describe('Selection change', () => {
    let component: MEPGridComponent;
    let fixture: ComponentFixture<MEPGridComponent>;
    let dxGridTestDouble: DxDataGridTestDoubleComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        showSelectedItemsCount: true,
      }));
      fixture.detectChanges();

      dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
      dxGridTestDouble.instance.option.mockReturnValue({
        items: [] as MEPToolbarItem[],
      });
    });
    it('should update the count of the selected items in the dedicated template in the toolbar, if an item is selected or deselected', () => {
      dxGridTestDouble.instance.option.mockReturnValue({
        items: [{ id: 'selectedItemsCount', htmlTemplateRef: {} }] as MEPToolbarItem[],
      });
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = jest
        .fn()
        .mockName('translate')
        .mockImplementation((key) => {
          if (key === 'mepGrid.toolbar.selectedItemsCount') {
            return 'selected items';
          }
          return '';
        });
      const onSelectionChangedEvent = {
        selectedRowKeys: ['key1', 'key2'],
        selectedRowsData: [
          { id: 1, name: 'Row 1' },
          { id: 2, name: 'Row 2' },
        ],
      };

      component.onSelectionChanged(onSelectionChangedEvent);

      const toolbarItems = component.dxGrid.instance.option('toolbar').items as MEPToolbarItem[];
      const selectedItemsCountItem = toolbarItems.find((item) => item.id === 'selectedItemsCount');
      expect(selectedItemsCountItem).toBeDefined();
      expect(component.selectedItemsCount()).toBe(2);
    });

    it('should not update the count of the selected items showSelectedItemsCount options is not enabled', () => {
      const onSelectionChangedEvent = {
        selectedRowKeys: ['key1', 'key2'],
        selectedRowsData: [
          { id: 1, name: 'Row 1' },
          { id: 2, name: 'Row 2' },
        ],
      };

      component.onSelectionChanged(onSelectionChangedEvent);

      const toolbarItems = component.dxGrid.instance.option('toolbar').items as MEPToolbarItem[];
      expect(component.dxGrid.instance.option).not.toHaveBeenCalledWith('toolbar.items', toolbarItems);
    });

    it('should emit when onSelectionChanged is called and update isRowSelected', () => {
      jest.spyOn(component.selectedRowEvent, 'emit');
      const row = <any>{
        selectedRowKeys: '12',
        selectedRowsData: [],
      };
      component.isRowSelected = false;

      component.onSelectionChanged(row);

      fixture.detectChanges();
      expect(component.selectedRowEvent.emit).toHaveBeenCalledWith(row.selectedRowsData);
      expect(component.isRowSelected).toBeTrue();
    });

    [
      { event: undefined },
      { event: { selectedRowsData: [] } },
      { event: { selectedRowKeys: [], selectedRowsData: [] } },
    ].forEach((testCase) => {
      it('should not emit when onSelectionChanged is called and event has no selected row data and update isRowSelected', () => {
        jest.spyOn(component.selectedRowEvent, 'emit');
        component.isRowSelected = true;

        component.onSelectionChanged(<any>testCase.event);

        fixture.detectChanges();
        expect(component.selectedRowEvent.emit).not.toHaveBeenCalled();
        expect(component.isRowSelected).toBeFalse();
      });
    });
  });

  describe('should deal with column header tooltips and disabled cell editing via onCellPrepared', () => {
    let component: MEPGridComponent;
    let fixture: ComponentFixture<MEPGridComponent>;

    beforeEach(() => {
      ({ fixture, component } = initComponent());
    });

    it('should add tooltip from column options or caption when not specified', () => {
      const column1 = createColumnOptions({ caption: 'caption-1', dataField: 'quantity' });
      const column2 = createColumnOptions({
        caption: 'caption-2',
        dataField: 'description',
        columnHeaderTooltip: 'tooltip-1',
      });
      const column3 = createColumnOptions({ caption: 'caption-3', dataField: 'other' });

      component.gridOptions.columns = [column1, column2, column3];

      fixture.detectChanges();

      const cellElementA = document.createElement('div');
      const cellHeaderElementA = document.createElement('div');
      const cellElementB = document.createElement('div');
      const cellHeaderElementB = document.createElement('div');

      const cellPreparedEventWrongType = {
        rowType: 'other',
        columnIndex: 0,
        cellElement: <any>cellElementA,
      } as CellPreparedEvent;

      const cellPreparedEventFromOptions = {
        rowType: 'header',
        columnIndex: 1,
        cellElement: <any>cellElementA,
      } as CellPreparedEvent;

      const cellPreparedEventFromCaption = {
        rowType: 'header',
        columnIndex: 2,
        cellElement: <any>cellElementB,
      } as CellPreparedEvent;

      const cellPreparedEventOutOfBoundsColumn = {
        rowType: 'header',
        columnIndex: 4,
        cellElement: <any>cellElementA,
      } as CellPreparedEvent;

      let mouseOverHandlerA;
      jest.spyOn(cellElementA, 'addEventListener').mockImplementation((eventType, callback) => {
        mouseOverHandlerA = callback;
      });
      jest.spyOn(cellHeaderElementA, 'setAttribute');
      cellElementA.querySelector = () => cellHeaderElementA;

      let mouseOverHandlerB;
      jest.spyOn(cellElementB, 'addEventListener').mockImplementation((eventType, callback) => {
        mouseOverHandlerB = callback;
      });
      jest.spyOn(cellHeaderElementB, 'setAttribute');
      cellElementB.querySelector = () => cellHeaderElementB;

      component.gridOptions.showColumnHeaderTooltips = true;

      component.onCellPrepared(cellPreparedEventWrongType);
      expect(cellElementA.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEventOutOfBoundsColumn);
      expect(cellElementA.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEventFromOptions);

      // Assert tooltip from column options
      mouseOverHandlerA?.();
      expect(cellHeaderElementA.setAttribute).toHaveBeenCalledWith('title', 'tooltip-1');

      // Assert fallback tooltip from caption
      component.onCellPrepared(cellPreparedEventFromCaption);
      mouseOverHandlerB?.();
      expect(cellHeaderElementB.setAttribute).toHaveBeenCalledWith('title', 'caption-3');
    });

    it('should setCellElementDisabled when expected', () => {
      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const column2 = createColumnOptions({ caption: 'caption2', dataField: 'quantity' });

      component.gridOptions.columns.push(column1);
      component.gridOptions.columns.push(column2);

      fixture.detectChanges();

      const cellElement = document.createElement('div');

      const cellPreparedEventDataBadColumn = {
        rowType: 'data',
        row: { rowIndex: 0 },
        column: { dataField: 'a' },
        cellElement: <any>cellElement,
      } as CellPreparedEvent;
      const cellPreparedEventDataNoDisableCellEditor = {
        rowType: 'data',
        row: { rowIndex: 0 },
        column: { dataField: 'a' },
        cellElement: <any>cellElement,
      } as CellPreparedEvent;
      const cellPreparedEvent = {
        rowType: 'data',
        row: { rowIndex: 0 },
        column: { dataField: 'a' },
        cellElement: <any>cellElement,
      } as CellPreparedEvent;

      jest.spyOn(component, 'setCellElementDisabled');

      component.onCellPrepared(cellPreparedEventDataBadColumn);
      expect(component.setCellElementDisabled).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEventDataNoDisableCellEditor);
      expect(component.setCellElementDisabled).not.toHaveBeenCalled();

      component.gridOptions.disableCellEditor = (a, b, c) => {
        return true;
      };

      component.onCellPrepared(cellPreparedEvent);
      expect(component.setCellElementDisabled).toHaveBeenCalled();
    });

    it('should setCellElementDisabled', () => {
      const cellElement = document.createElement('div');
      const textElement = document.createElement('span');

      cellElement.querySelector = () => {
        return undefined;
      };

      jest.spyOn(cellElement, 'setAttribute');
      cellElement.querySelector = () => {
        return textElement;
      };

      component.setCellElementDisabled(cellElement);
      expect(cellElement.setAttribute).toHaveBeenCalled();
    });
  });

  describe('should disabled cell editing via onEditorPreparing', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        editing: {},
      }));
    });

    it('should setEditorEventDisabled when expected', () => {
      component.gridOptions.disableCellEditor = null;

      fixture.detectChanges();

      const epEventWrongType = { parentType: '' } as EditorPreparingEvent;
      const epEvent = {
        dataField: 'anyField',
        parentType: 'dataRow',
        editorElement: { style: {} },
        editorOptions: { disabled: false },
        row: {},
      } as EditorPreparingEvent;

      jest.spyOn(component, 'setEditorEventDisabled');

      component.onEditorPreparing(epEventWrongType);
      expect(component.setEditorEventDisabled).not.toHaveBeenCalled();

      component.onEditorPreparing(epEvent);
      expect(component.setEditorEventDisabled).not.toHaveBeenCalled();

      component.gridOptions.disableCellEditor = (a, b, c) => {
        return true;
      };

      component.onEditorPreparing(epEvent);
      expect(component.setEditorEventDisabled).toHaveBeenCalled();
    });

    it('should setEditorEventDisabled', () => {
      const epEvent = {
        parentType: 'data',
        editorElement: { style: {} },
        editorOptions: { disabled: false },
      } as EditorPreparingEvent;

      component.setEditorEventDisabled(epEvent);

      expect(epEvent.editorOptions.disabled).toBe(true);
    });
  });

  describe('Grid read only cell', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        editing: {
          allowUpdating: true,
        },
        columns: [
          {
            allowEditing: false,
          },
        ],
      }));
    });

    it('should apply read only class for disable column editing', () => {
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('read-only-cell');
    });

    it('should apply read only class for all column when grid allow updating false', () => {
      component.gridOptions.editing.allowUpdating = false;
      component.gridOptions.columns = [
        {
          allowEditing: false,
          cssClass: 'custom-class',
        },
        {
          allowEditing: true,
        },
      ];

      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('custom-class read-only-cell');
      expect(columns[1].cssClass).toEqual('read-only-cell');
    });

    it('should apply read only class for column(s) allow editing is false when grid options change', () => {
      fixture.detectChanges();
      component.gridOptions.editing.allowUpdating = true;
      component.gridOptions.columns = [
        {
          name: 'column1',
          allowEditing: false,
          cssClass: 'custom-class',
        },
        {
          name: 'column2',
          allowEditing: true,
        },
      ];

      component.ngOnChanges({
        gridOptions: {
          previousValue: {
            ...component.gridOptions,
            columns: [component.gridOptions.columns[0]],
          },
          currentValue: component.gridOptions,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('custom-class read-only-cell');
    });
  });

  describe('Toolbar', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;
    beforeEach(() => {
      ({ fixture, component } = initComponent({
        editing: {
          allowUpdating: false,
        },
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: { showRowSelector: true },
      }));
    });
    describe('prepareToolbar', () => {
      it('should put the searchPanel to the left side of the toolbar if is visible', () => {
        component.gridOptions.toolbarOptions.items = [{ template: '123456', location: 'after' }];
        component.gridOptions.toolbarOptions.visible = true;
        component.gridOptions.searchPanel = { visible: true };
        fixture.detectChanges();

        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const searchPanelItem = toolbarArgs.items.find((item) => item.name === 'searchPanel');
        expect(searchPanelItem).toEqual({
          name: 'searchPanel',
          location: 'before',
          locateInMenu: 'never',
          sortIndex: 40,
        });
      });

      it('should not set the grid toolbar if visible is false', () => {
        component.gridOptions.toolbarOptions.items = [{ template: '123456' }];
        component.gridOptions.toolbarOptions.visible = false;
        fixture.detectChanges();

        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should not set the grid toolbar if toolbarOptions is null', () => {
        fixture.detectChanges();

        component.gridOptions.toolbarOptions = null;
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should add custom class and id to the toolbar element', () => {
        component.gridOptions.toolbarOptions.items = [{ template: '123456', id: 'columnGrouping' }];
        component.gridOptions.toolbarOptions.visible = true;
        component.gridOptions.toolbarOptions.elementAttr = {
          class: 'custom-toolbar-class',
          id: 'custom-toolbar-id',
        };
        fixture.detectChanges();

        const toolbarElementMock: HTMLElement = document.createElement('div');
        component.dxGrid.instance.element().querySelector = jest.fn().mockReturnValue(toolbarElementMock);

        component.ngAfterViewInit();

        expect(toolbarElementMock.classList.contains('custom-toolbar-class')).toBe(true);
        expect(toolbarElementMock.id).toBe('custom-toolbar-id');
      });

      it('should not add custom class and id if toolbar element does not exist', () => {
        component.gridOptions.toolbarOptions.items = [{ template: '123456', id: 'columnGrouping' }];
        component.gridOptions.toolbarOptions.visible = true;
        component.gridOptions.toolbarOptions.elementAttr = {
          class: 'custom-toolbar-class',
          id: 'custom-toolbar-id',
        };
        fixture.detectChanges();

        component.dxGrid.instance.element().querySelector = jest.fn().mockReturnValue(null);

        component.ngAfterViewInit();

        expect(component.dxGrid.instance.element().querySelector).toHaveBeenCalled();
      });

      it('should not add custom class and id if elementAttr is not provided', () => {
        component.gridOptions.toolbarOptions.items = [{ template: '123456', id: 'columnGrouping' }];
        component.gridOptions.toolbarOptions.visible = true;
        fixture.detectChanges();

        component.dxGrid.instance.element().querySelector = jest.fn().mockReturnValue('div');

        component.ngAfterViewInit();

        expect(component.dxGrid.instance.element().querySelector).toHaveBeenCalled();
      });

      it('should update itemCount when datasource changes and showSelectedItemsCount is true', () => {
        component.gridOptions.showSelectedItemsCount = true;
        fixture.detectChanges();

        const rows = Array.from({ length: 10 }, (_, index) => ({ id: `item-${index}` }));
        component.dxGrid.instance.getDataSource = jest.fn().mockReturnValue(rows);

        component.dxGrid.onOptionChanged.emit(<any>{
          fullName: 'dataSource',
          value: rows,
        });

        expect(component.itemCount()).toEqual(10);
      });
    });

    describe('onToolbarItemClicked', () => {
      it('should call the toolbarItemClicked method on the toolbarOptions', () => {
        component.gridOptions.toolbarOptions.toolbarItemClicked = jest.fn();

        fixture.detectChanges();
        component.onToolbarItemClicked('');

        expect(component.gridOptions.toolbarOptions.toolbarItemClicked).toHaveBeenCalled();
      });
    });
  });

  describe('Row Selector', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;
    beforeEach(() => {
      ({ fixture, component } = initComponent({
        columns: [
          {
            dataField: 'itemId',
          },
        ],
      }));
    });

    it('should show the row selector column when grid does not have checkbox mode selection and showRowSelector is enabled', () => {
      component.gridOptions.selection = {
        showRowSelector: true,
        showCheckBoxesMode: 'none',
      };
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.columns[0].dataField).toEqual(rowSelectorColumn.dataField);
    });

    it('should show the row selector column when grid does not have checkbox mode selection and showRowSelector is enabled when gridOptions change', () => {
      fixture.detectChanges();
      component.gridOptions.selection = {
        showRowSelector: true,
        showCheckBoxesMode: 'none',
      };
      component.gridOptions.columns = [
        {
          dataField: 'itemId',
          name: 'itemId',
        },
        {
          dataField: 'anotherField',
          name: 'anotherField',
        },
      ];

      component.ngOnChanges({
        gridOptions: {
          previousValue: {
            ...component.gridOptions,
            columns: [component.gridOptions.columns[0]],
          },
          currentValue: component.gridOptions,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(fixture.componentInstance.gridOptions.columns[0].dataField).toEqual(rowSelectorColumn.dataField);
    });

    it('should not show the row selector column when grid have checkbox mode selection and showRowSelector is enabled', () => {
      component.gridOptions.selection = {
        showRowSelector: true,
        showCheckBoxesMode: 'always',
      };
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.columns[0].dataField).not.toEqual(rowSelectorColumn.dataField);
    });

    it('should deselect the currently selected row when clicked', () => {
      component.gridOptions.selection = {
        showRowSelector: true,
        mode: 'single',
      };
      fixture.detectChanges();

      const gridInstance = {
        getSelectedRowKeys: jest.fn().mockName('getSelectedRowKeys').mockReturnValue(['id-1']),
        clearSelection: jest.fn().mockName('clearSelection'),
        repaintRows: jest.fn().mockName('repaintRows'),
        getKeyByRowIndex: jest
          .fn()
          .mockName('getKeyByRowIndex')
          .mockImplementation(() => 1)
          .mockReturnValue('id-1'),
      };
      const args = <any>{
        rowIndex: 1,
        column: { name: 'rowSelector' },
        component: {
          instance() {
            return gridInstance;
          },
        },
      };
      component.onCellClick(args);
      expect(args.component.instance().clearSelection).toHaveBeenCalled();
      expect(args.component.instance().repaintRows).toHaveBeenCalledWith([1]);
    });

    [{ rowIndex: undefined }, { rowIndex: 1 }].forEach((testCase) => {
      it('should not change the currently selected row when user clicks off the grid', () => {
        component.gridOptions.selection = {
          showRowSelector: true,
          mode: 'single',
        };
        fixture.detectChanges();

        const gridInstance = {
          getSelectedRowKeys: jest.fn().mockName('getSelectedRowKeys').mockReturnValue['id-1'],
          clearSelection: jest.fn().mockName('clearSelection'),
          repaintRows: jest.fn().mockName('repaintRows'),
          getKeyByRowIndex: jest
            .fn()
            .mockName('getKeyByRowIndex')
            .mockImplementation(() => 1)
            .mockReturnValue('id-1'),
        };
        const args = <any>{
          rowIndex: testCase.rowIndex,
          column: null,
          component: {
            instance() {
              return gridInstance;
            },
          },
        };
        component.onCellClick(args);
        expect(args.component.instance().clearSelection).not.toHaveBeenCalled();
        expect(args.component.instance().repaintRows).not.toHaveBeenCalled();
      });
    });

    it('should not clear selection when row selector cell click of row which is not already selected row', () => {
      component.gridOptions.selection = {
        showRowSelector: true,
        mode: 'single',
      };
      fixture.detectChanges();

      const gridInstance = {
        getSelectedRowKeys: jest.fn().mockName('getSelectedRowKeys').mockReturnValue(['id-1']),
        clearSelection: jest.fn().mockName('clearSelection'),
        repaintRows: jest.fn().mockName('repaintRows'),
        getKeyByRowIndex: jest
          .fn()
          .mockName('getKeyByRowIndex')
          .mockImplementation(() => 1)
          .mockReturnValue('id-2'),
      };
      const args = <any>{
        rowIndex: 1,
        column: { dataField: 'rowSelector' },
        component: {
          instance() {
            return gridInstance;
          },
        },
      };
      component.onCellClick(args);
      expect(args.component.instance().clearSelection).not.toHaveBeenCalled();
      expect(args.component.instance().repaintRows).not.toHaveBeenCalled();
    });

    it('should NOT deselect the currently selected row when another column is clicked', () => {
      component.gridOptions.selection = {
        showRowSelector: true,
        mode: 'single',
      };
      fixture.detectChanges();

      const gridInstance = {
        clearSelection: jest.fn().mockName('clearSelection'),
        repaintRows: jest.fn().mockName('repaintRows'),
      };
      const args = <any>{
        rowIndex: 1,
        column: { dataField: 'other column' },
        component: {
          instance() {
            return gridInstance;
          },
        },
      };
      component.onCellClick(args);
      expect(args.component.instance().clearSelection).not.toHaveBeenCalled();
      expect(args.component.instance().repaintRows).not.toHaveBeenCalled();
    });
  });

  describe('Grid row reordering', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: {
          visible: true,
          showColumnGrouping: false,
          reorderItems: { isVisible: signal(true), isDisabled: signal(false) },
          items: [],
        },
      }));
    });

    const emitDataSourceRows = (count: number) => {
      const rows = Array.from({ length: count }, (_, index) => ({ id: `item-${index}` }));
      component.dxGrid.instance.getDataSource = jest.fn().mockReturnValue(rows);

      component.dxGrid.onOptionChanged.emit(<any>{
        fullName: 'dataSource',
        value: rows,
      });
    };

    describe('Toolbar item', () => {
      it('should display the toolbar item as active when the item is clicked', () => {
        fixture.detectChanges();
        emitDataSourceRows(2);

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        reorderItems.itemClicked();

        expect(reorderItems.templateClass()).toEqual('reorder-items-active');
      });

      it('should not display the toolbar item as active when item is toggled', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        reorderItems.itemClicked();

        expect(reorderItems.templateClass()).toEqual('');
      });

      it('should disable the toolbar item when the grid is empty', () => {
        component.gridOptions.noDataInfoGraphic = {
          imageSrc: 'noData.svg',
          message: 'no data',
          title: 'no data title',
          showOnlyOnInitialLoad: true,
        };
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        emitDataSourceRows(0);

        expect(reorderItems.isDisabled()).toBeTruthy();
      });

      it('should not disable the toolbar item when there are at least 2 items', () => {
        fixture.detectChanges();
        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        emitDataSourceRows(2);

        expect(component.itemCount()).toEqual(2);
        expect(reorderItems.isDisabled()).toBeFalsy();
      });

      it('should disable the toolbar item when there are less than 2 items', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        emitDataSourceRows(1);

        expect(component.itemCount()).toEqual(1);
        expect(reorderItems.isDisabled()).toBeTruthy();
      });

      describe('Tooltip', () => {
        it('should display less than 2 disabled text when grid has less than 2 items', () => {
          fixture.detectChanges();
          emitDataSourceRows(1);

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItemsDisabledLessThan2Rows');
        });

        it('should display default disabled text when reordering was disabled by the consumer and no disabled text was provided', () => {
          component.gridOptions.toolbarOptions.reorderItems = {
            isVisible: signal(true),
            isDisabled: signal(true),
            disabledText: null,
          };
          fixture.detectChanges();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItemsDisabled');
        });

        it('should display the provided disabled text when reordering was disabled by the consumer', () => {
          component.gridOptions.toolbarOptions.reorderItems = {
            isVisible: signal(true),
            isDisabled: signal(true),
            disabledText: signal('disabledText'),
          };
          fixture.detectChanges();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('disabledText');
        });

        it('should display disabled text when grid is empty', () => {
          component.gridOptions.noDataInfoGraphic = {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
            showOnlyOnInitialLoad: true,
          };

          fixture.detectChanges();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          emitDataSourceRows(0);

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItemsDisabledEmptyGrid');
        });

        it('should display disabled text when a new row is being added', () => {
          const rowEditingService = TestBed.inject(MepGridRowEditingService);
          Object.defineProperty(rowEditingService, 'isNewRowActive', {
            get: jest.fn().mockReturnValue(signal(true)),
          });
          component.gridOptions.noDataInfoGraphic = {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
            showOnlyOnInitialLoad: true,
          };
          fixture.detectChanges();
          emitDataSourceRows(2);

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItemsDisabledAddingRow');
        });

        it('should show default text when the toolbar item is active', () => {
          fixture.detectChanges();
          emitDataSourceRows(2);

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItems');
        });
      });
    });

    describe('Row selector', () => {
      it('should hide the row selector column when reordering is activated', () => {
        fixture.detectChanges();

        component.dxGrid.onOptionChanged.emit({ fullName: 'rowDragging.showDragIcons', value: true } as any);

        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('rowSelector', 'visible', false);
      });

      it('should show the row selector column when reordering is not activated and show row selector is enabled', () => {
        fixture.detectChanges();

        component.dxGrid.onOptionChanged.emit({ fullName: 'rowDragging.showDragIcons', value: false } as any);

        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('rowSelector', 'visible', true);
      });
    });

    describe('Row dragging configuration', () => {
      it('should configure push drop feedback mode for row dragging', () => {
        fixture.detectChanges();

        const rowDragging = fixture.debugElement.query(By.css('dxo-data-grid-row-dragging'));

        expect(rowDragging.componentInstance.dropFeedbackMode).toEqual('push');
      });
    });

    describe('Row drag icons', () => {
      it('should show the drag icons when the reorder option is clicked', () => {
        fixture.detectChanges();
        emitDataSourceRows(2);

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        // Act
        reorderItemOption.itemClicked();

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeTrue();
      });

      it('should hide the drag icons when the reorder option is clicked while already active', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        // Act
        reorderItemOption.itemClicked(); // Show
        reorderItemOption.itemClicked(); // Hide

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeFalse();
      });

      it('should hide the row drag icons when a column sort option is changed', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');
        reorderItemOption.itemClicked(); // Show

        // Act
        component.dxGrid.onOptionChanged.next({ fullName: 'columns[0].sortOrder', value: 'asc' } as any);

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeFalse();
      });

      it('should NOT hide the row drag icons when some other option is changed', () => {
        fixture.detectChanges();
        emitDataSourceRows(2);

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');
        reorderItemOption.itemClicked(); // Show

        // Act
        component.dxGrid.onOptionChanged.next({ fullName: 'other', value: 'asc' } as any);

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeTrue();
      });

      it('should cancel row ordering when a new row is being inserted', () => {
        const newRowActiveSignal = signal(false);
        const rowEditingService = TestBed.inject(MepGridRowEditingService);
        Object.defineProperty(rowEditingService, 'isNewRowActive', {
          get: jest.fn().mockReturnValue(newRowActiveSignal),
        });
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');
        reorderItemOption.itemClicked(); // Show

        // Act
        newRowActiveSignal.set(true);
        component.onNewRowInitialized({} as any);

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeFalse();
        expect(component.isRowOrderingDisabled()).toBeTrue();
      });
    });

    describe('Column sorting', () => {
      it('should remove all applied column sorts when item reordering is enabled', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');
        jest.spyOn(component.dxGrid.instance, 'clearSorting');

        // Act
        reorderItemOption.itemClicked();

        // Assert
        expect(component.dxGrid.instance.clearSorting).toHaveBeenCalled();
      });
    });

    describe('Grid Api', () => {
      it('should allow the consumer to deactivate reordering', () => {
        const gridApiReadySpy = jest.spyOn(component.gridApiReady, 'emit');
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderToolbarItem = toolbarArgs.items.find((item) => item.id === 'reorderItems');
        const gridApi = gridApiReadySpy.mock.lastCall[0];

        reorderToolbarItem.itemClicked(); // Enable reordering

        // Act
        gridApi.deactivateReordering();

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeFalsy(); // Disabled
        expect(reorderToolbarItem.templateClass()).toEqual(''); // Not active
      });
    });
  });

  describe('noDataInfoGraphic', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        dataSource: [],
        noDataInfoGraphic: {
          imageSrc: 'noData.svg',
          message: 'no data',
          title: 'no data title',
        },
      }));
    });

    it('should NOT show when there is no configuration', () => {
      component.gridOptions.noDataInfoGraphic = null;
      fixture.detectChanges();

      const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(noDataPlaceholder).toBeNull();
    });

    it('should ignore non-datasource change events', () => {
      component.gridOptions.dataSource = [{ itemDescription: 'item description 1' }];
      component.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad = false;

      fixture.detectChanges();

      // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
      component.dxGrid.onOptionChanged.emit({ fullName: 'dataSource', value: component.gridOptions.dataSource } as any);
      fixture.detectChanges();

      component.gridOptions.dataSource = [];
      component.dxGrid.onOptionChanged.emit(<any>{
        fullName: 'Other than datasource change',
        value: fixture.componentInstance.gridOptions.dataSource,
      });

      fixture.detectChanges();
      const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

      expect(noDataPlaceholder).toBeNull();
    });

    describe('Initial load', () => {
      it('should show when the datasource has NO data', () => {
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
        expect(noDataPlaceholder.message).toEqual('no data');
        expect(noDataPlaceholder.imageSrc).toEqual('noData.svg');
        expect(noDataPlaceholder.title).toEqual('no data title');
      });

      it('should NOT show when the datasource has data', () => {
        component.gridOptions.dataSource = [{ itemDescription: 'item description 1' }];
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));
        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes loading and has NO data', () => {
        const dataSource = new DataSource([]);
        let storeLoadedCallBack = (_result?: { totalCount?: number }) => {};
        const store = {
          on: jest
            .fn()
            .mockName('on')
            .mockImplementation((eventName, eventCallBack) => {
              if (eventName === 'loaded') {
                storeLoadedCallBack = eventCallBack;
              }
            }),
        };
        jest.spyOn(dataSource, 'store').mockReturnValue(<any>store);
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        storeLoadedCallBack({ totalCount: 0 });
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource finishes loading and has data', () => {
        const dataSource = new DataSource([]);
        let storeLoadedCallBack = (_result?: { totalCount?: number }) => {};
        const store = {
          on: jest
            .fn()
            .mockName('on')
            .mockImplementation((eventName, eventCallBack) => {
              if (eventName === 'loaded') {
                storeLoadedCallBack = eventCallBack;
              }
            }),
        };
        jest.spyOn(dataSource, 'store').mockReturnValue(<any>store);
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        storeLoadedCallBack({ totalCount: 1 });
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should ignore datasource totalCount when datasource totalCount is negative', () => {
        const dataSource = new DataSource([]);
        let storeLoadedCallBack = (_result?: { totalCount?: number }) => {};
        const store = {
          on: jest
            .fn()
            .mockName('on')
            .mockImplementation((eventName, eventCallBack) => {
              if (eventName === 'loaded') {
                storeLoadedCallBack = eventCallBack;
              }
            }),
        };
        jest.spyOn(dataSource, 'store').mockReturnValue(<any>store);
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        storeLoadedCallBack({ totalCount: -1 });
        fixture.detectChanges();

        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(component.itemCount()).toEqual(0);
        expect(noDataPlaceholder).toBeDefined();
      });

      it('should use datasource totalCount when it is non-negative', () => {
        const dataSource = new DataSource([]);
        let storeLoadedCallBack = (_result?: { totalCount?: number }) => {};
        const store = {
          on: jest
            .fn()
            .mockName('on')
            .mockImplementation((eventName, eventCallBack) => {
              if (eventName === 'loaded') {
                storeLoadedCallBack = eventCallBack;
              }
            }),
        };
        jest.spyOn(dataSource, 'store').mockReturnValue(<any>store);
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        storeLoadedCallBack({ totalCount: 5 });
        fixture.detectChanges();

        expect(component.itemCount()).toEqual(5);
      });

      it('should show when the custom store finishes loading and has NO data', () => {
        const dataSource = new CustomStore(<any>{}) as any;
        let dataSourceDataChangedCallBack;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((eventName, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        const eventData = { data: [], totalCount: 0 };
        dataSourceDataChangedCallBack(eventData);
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show whenthe custom store finishes loading and has data', () => {
        const dataSource = new CustomStore();
        let dataSourceDataChangedCallBack;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((eventName, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        const eventData = { data: [{}], totalCount: 1 };
        dataSourceDataChangedCallBack(eventData);
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should ignore custom store totalCount when it is negative', () => {
        const dataSource = new CustomStore();
        let dataSourceDataChangedCallBack;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((eventName, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        const eventData = { data: [{}], totalCount: -1 };
        dataSourceDataChangedCallBack(eventData);
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(component.itemCount()).toEqual(0);
        expect(noDataPlaceholder).toBeDefined();
      });
    });

    describe('Reload', () => {
      it('should show when the datasource is replaced with an empty datasource', () => {
        component.gridOptions.dataSource = [{ itemDescription: 'item description 1' }];
        fixture.detectChanges();

        component.gridOptions.dataSource = [];
        component.dxGrid.instance.getDataSource = jest.fn().mockReturnValue(component.gridOptions.dataSource);
        component.dxGrid.onOptionChanged.emit(<any>{
          fullName: 'dataSource',
          value: fixture.componentInstance.gridOptions.dataSource,
        });

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource is replaced with an empty datasource and has been configured to show on initial load ONLY', () => {
        component.gridOptions.dataSource = [{ itemDescription: 'item description 1' }];
        component.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad = true;
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        component.gridOptions.dataSource = [];
        component.dxGrid.instance.getDataSource = jest.fn().mockReturnValue(component.gridOptions.dataSource);
        fixture.componentInstance.dxGrid.onOptionChanged.emit(<any>{
          fullName: 'dataSource',
          value: fixture.componentInstance.gridOptions.dataSource,
        });

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes re-loading with NO data', () => {
        const dataSource = new DataSource([]);
        let storeLoadedCallBack = (_result?: { totalCount?: number }) => {};
        const store = {
          on: jest
            .fn()
            .mockName('on')
            .mockImplementation((eventName, eventCallBack) => {
              if (eventName === 'loaded') {
                storeLoadedCallBack = eventCallBack;
              }
            }),
        };
        jest.spyOn(dataSource, 'store').mockReturnValue(<any>store);
        component.gridOptions.dataSource = dataSource;
        fixture.detectChanges();

        storeLoadedCallBack({ totalCount: 1 });
        fixture.detectChanges();

        storeLoadedCallBack({ totalCount: 0 }); // re-load
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource finishes re-loading with NO data and has been configured to show on initial load ONLY', () => {
        const dataSource = new DataSource([]);
        let storeLoadedCallBack = (_result?: { totalCount?: number }) => {};
        const store = {
          on: jest
            .fn()
            .mockName('on')
            .mockImplementation((eventName, eventCallBack) => {
              if (eventName === 'loaded') {
                storeLoadedCallBack = eventCallBack;
              }
            }),
        };
        jest.spyOn(dataSource, 'store').mockReturnValue(<any>store);
        component.gridOptions.dataSource = dataSource;
        component.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad = true;
        fixture.detectChanges();

        // Mock grid datasource change event since changing datasource in test env does not trigger onOptionChanged event
        component.dxGrid.onOptionChanged.emit({
          fullName: 'dataSource',
          value: component.gridOptions.dataSource,
        } as any);
        fixture.detectChanges();

        storeLoadedCallBack({ totalCount: 1 }); // initial load
        storeLoadedCallBack({ totalCount: 0 }); // re-load

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });
    });
  });

  describe('Column picker', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;
    const columnPickerActionId = 'columnPicker';
    beforeEach(() => {
      ({ fixture, component } = initComponent({ dataSource: [], selection: { showRowSelector: false } }));
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.items = [];
      component.gridOptions.toolbarOptions.showColumnPicker = true;
    });

    describe('Toolbar button', () => {
      it('should NOT show when the picker is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnPicker = false;
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        expect(toolbarArgs.items).not.toEqual(
          expect.arrayContaining([expect.objectContaining({ id: columnPickerActionId })])
        );
      });

      it('should be positioned in the left side of the toolbar by default', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(expect.objectContaining({ id: columnPickerActionId, location: 'before' }));
      });

      it('should be positioned in the left side of the toolbar when columnPickerLocation is "left"', () => {
        component.gridOptions.toolbarOptions.columnPickerLocation = 'left';
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(expect.objectContaining({ id: columnPickerActionId, location: 'before' }));
      });

      it('should be positioned in the right side of the toolbar when columnPickerLocation is "right"', () => {
        component.gridOptions.toolbarOptions.columnPickerLocation = 'right';
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(expect.objectContaining({ id: columnPickerActionId, location: 'after' }));
      });

      it('should display the column picker image', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          expect.objectContaining({
            id: columnPickerActionId,
            template: 'customAction',
            imageSrc: 'assets/shared/images/column-picker.svg',
          })
        );
      });

      it('should open the toolbar popup containing the column picker when clicked', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          expect.objectContaining({
            id: columnPickerActionId,
            showPopupOnClick: true,
            popupTemplateRef: component.columnPickerTemplate,
          })
        );
      });

      it('should display a translated tooltip', () => {
        const transloco = TestBed.inject(TranslocoService);

        transloco.translate = jest
          .fn()
          .mockName('translate')
          .mockImplementation((key) => {
            if (key === 'mepGrid.toolbar.showHideColumns') {
              return 'translated-tooltip';
            }
            return '';
          });

        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          expect.objectContaining({
            id: 'columnPicker',
            tooltipText: 'translated-tooltip',
          })
        );
      });

      it('should not add toolbar item when already configured', () => {
        component.gridOptions.toolbarOptions.items = [
          {
            id: 'columnPicker',
            location: 'after',
            template: 'customAction',
          },
        ];
        fixture.detectChanges();
        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        // Should not add another columnPicker item
        expect(toolbarArgs.items.filter((item) => item.id === 'columnPicker').length).toBe(1);
      });
    });

    describe('Sizing', () => {
      const queryDxGrid = () => {
        return fixture.debugElement
          .query(By.directive(DxDataGridTestDoubleComponent))
          .injector.get(DxDataGridTestDoubleComponent);
      };

      it('should set the maximum height of the picker based on the initial size of the grid that takes into account a static toolbar offset of 45px', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();
        grid.onContentReady.emit({
          element: { offsetHeight: 100 },
          component: {
            totalCount() {
              return 10;
            },
            updateDimensions: jest.fn(),
          },
        });

        expect(component.columnPickerMaxHeight).toEqual('55px');
      });

      it('should set the maximum height of the picker based on the current size of the grid when clicking on the column picker button, that takes into account a static toolbar offset of 45px', () => {
        fixture.detectChanges();
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerMaxHeight).toEqual('155px');
      });

      it('should set the maximum height of the picker based on the re-sized grid that takes into account a static toolbar offset of 45px', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();
        grid.onContentReady.emit({
          element: { offsetHeight: 100 },
          component: {
            totalCount() {
              return 10;
            },
            updateDimensions: jest.fn(),
          },
        });
        component.dxGridElementRef.nativeElement = <any>{ offsetHeight: 200 };

        window.dispatchEvent(new Event('resize'));

        expect(component.columnPickerMaxHeight).toEqual('155px');
      });
    });

    describe('Configuration', () => {
      it('should exclude columns that are configured NOT to be shown in the column chooser', () => {
        component.gridOptions.columns = [
          {
            dataField: 'columnA',
            showInColumnChooser: true,
          },
          {
            dataField: 'columnB',
            showInColumnChooser: false,
          },
        ];
        fixture.detectChanges();
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems).not.toEqual(
          expect.arrayContaining([expect.objectContaining({ key: 'columnB' })])
        );
      });

      it('should exclude columns that are configured NOT to be visible', () => {
        component.gridOptions.columns = [
          {
            name: 'columnA',
            visible: true,
          },
          {
            name: 'columnB',
            visible: false,
          },
        ];
        fixture.detectChanges();
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([{ name: 'columnA' }]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems).not.toEqual(
          expect.arrayContaining([expect.objectContaining({ key: 'columnB' })])
        );
      });

      it('should show columns that have been hidden as de-selected', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: '',
            name: 'columnB',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: '',
            name: 'columnC',
            showInColumnChooser: true,
            visible: true,
          },
        ];
        fixture.detectChanges();
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([{ name: 'columnA' }, { name: 'columnB' }]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.filter((c) => !c.isSelected)).toEqual([
          expect.objectContaining({ key: 'columnC' }),
        ]);
      });

      it('should disable column picker item when column can hide as false', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
            allowHiding: true,
          },
          {
            caption: '',
            name: 'columnB',
            showInColumnChooser: true,
            visible: true,
            allowHiding: true,
          },
          {
            caption: '',
            name: 'columnC',
            showInColumnChooser: true,
            visible: true,
            allowHiding: false,
          },
        ];
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        fixture.detectChanges();

        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([
          { name: 'columnA' },
          { name: 'columnB' },
          { name: 'columnC' },
        ]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.filter((c) => c.disabled)).toEqual([
          expect.objectContaining({ key: 'columnC' }),
        ]);
      });

      it('should show also band columns that have been hidden as de-selected', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: '',
            name: 'columnBand',
            showInColumnChooser: true,
            visible: true,
            columns: [
              {
                caption: '',
                name: 'columnC',
                showInColumnChooser: true,
                visible: true,
              },
              {
                caption: '',
                name: 'columnD',
                showInColumnChooser: true,
                visible: true,
              },
            ],
          },
        ];
        fixture.detectChanges();

        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockImplementation((key: any) => {
          if (key === null) {
            return [{ name: 'columnA' }];
          } else if (key === 0) {
            return [{ name: 'columnA' }, { name: 'columnB', isBand: true }];
          }
          return [];
        });
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.filter((c) => c.key === 'columnBand')).toEqual([
          {
            key: 'columnBand',
            text: '',
            isSelected: false,
            isIndeterminate: false,
            expanded: false,
            parentKey: undefined,
            disabled: true,
            children: [
              {
                key: 'columnC',
                text: '',
                isSelected: false,
                isIndeterminate: false,
                expanded: true,
                children: undefined,
                parentKey: 'columnBand',
                disabled: true,
              },
              {
                key: 'columnD',
                text: '',
                isSelected: false,
                isIndeterminate: false,
                expanded: true,
                children: undefined,
                parentKey: 'columnBand',
                disabled: true,
              },
            ],
          },
        ]);
      });

      it('should show columns that are currently visible as selected', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
            columns: [
              { caption: '', name: 'columnA-1', showInColumnChooser: true, visible: true },
              { caption: '', name: 'columnA-2', showInColumnChooser: true, visible: true },
            ],
          },
          {
            caption: '',
            name: 'columnB',
            showInColumnChooser: true,
            visible: true,
          },
        ];
        fixture.detectChanges();

        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([
          { name: 'columnA' },
          { name: 'columnA-1' },
          { name: 'columnA-2' },
        ]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        const columnA = component.columnPickerItems.find((c) => c.key === 'columnA');

        expect(columnA.isSelected).toEqual(true);
        expect(columnA.children.filter((c) => c.isSelected)).toEqual([
          expect.objectContaining({ key: 'columnA-1' }),
          expect.objectContaining({ key: 'columnA-2' }),
        ]);
      });

      it('should set indeterminate to true for the parent when a child is unselected', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
            columns: [
              {
                caption: '',
                name: 'columnA-1',
                showInColumnChooser: true,
                visible: false,
              },
              {
                caption: '',
                name: 'columnA-2',
                showInColumnChooser: true,
                visible: true,
              },
            ],
          },
        ];
        fixture.detectChanges();
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([{ name: 'columnA' }, { name: 'columnA-2' }]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        const columnA = component.columnPickerItems.find((c) => c.key === 'columnA');

        expect(columnA.isIndeterminate).toEqual(true);
        expect(columnA.children.filter((c) => c.isSelected)).toEqual([expect.objectContaining({ key: 'columnA-2' })]);
        expect(columnA.children.filter((c) => !c.isSelected)).toEqual([expect.objectContaining({ key: 'columnA-1' })]);
      });

      it('should set indeterminate to false for the parent when it has all children selected', () => {
        const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);
        jest.spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates').mockReturnValue([
          {
            instance: {
              isGroupingApplied: false,
            },
          },
          {
            instance: {
              isGroupingApplied: false,
            },
          },
        ]);
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
            columns: [
              {
                caption: '',
                name: 'columnA-1',
                showInColumnChooser: true,
                visible: true,
              },
              {
                caption: '',
                name: 'columnA-2',
                showInColumnChooser: true,
                visible: true,
              },
            ],
          },
        ];
        fixture.detectChanges();
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([
          { name: 'columnA' },
          { name: 'columnA-1' },
          { name: 'columnA-2' },
        ]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        const columnA = component.columnPickerItems.find((c) => c.key === 'columnA');

        expect(columnA.isIndeterminate).toEqual(false);
        expect(columnA.children.filter((c) => c.isSelected)).toEqual([
          expect.objectContaining({ key: 'columnA-1' }),
          expect.objectContaining({ key: 'columnA-2' }),
        ]);
      });

      it('should provide the columns alphabetically sorted', () => {
        component.gridOptions.columns = [
          {
            caption: 'columnC',
            showInColumnChooser: true,
            visible: true,
            columns: [
              {
                caption: 'columnD',
                showInColumnChooser: true,
                visible: true,
              },
              {
                caption: 'columnAA',
                showInColumnChooser: true,
                visible: true,
              },
            ],
          },
          {
            caption: 'columnA',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: 'columnB',
            showInColumnChooser: true,
            visible: true,
          },
        ];
        fixture.detectChanges();
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
        dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([]);
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.map((c) => c.text)).toEqual(['columnA', 'columnB', 'columnC']);
        expect(component.columnPickerItems[2].children.map((c) => c.text)).toEqual(['columnAA', 'columnD']);
      });
    });

    describe('Columns selected', () => {
      it('should show columns that have been selected', () => {
        fixture.detectChanges();

        // Act
        component.onColumnPickerSelectionChanged({
          selection: [
            { key: 'columnA', isSelected: true },
            { key: 'columnB', isSelected: true },
          ] as any,
        });

        // Assert
        expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][0]).toEqual('columnA');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][2]).toEqual(true);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][0]).toEqual('columnB');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][2]).toEqual(true);
        expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
      });
    });

    describe('Columns deselected', () => {
      it('should hide columns that have been de-selected', () => {
        fixture.detectChanges();

        // Act
        component.onColumnPickerSelectionChanged({
          selection: [
            { key: 'columnA', isSelected: false, dataField: 'columnA' },
            { key: 'columnB', isSelected: false },
          ] as any,
        });

        // Assert
        expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][0]).toEqual('columnA');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][2]).toEqual(false);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][0]).toEqual('columnB');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][2]).toEqual(false);
        expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Grouping Selection Picker', () => {
    const columnGroupingActionId = 'columnGrouping';
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        columns: [
          {
            dataField: 'itemType',
            name: 'itemType',
            caption: 'Item Type',
            allowGrouping: true,
            customCellTemplate: {
              templateName: 'cell-template',
              component: MockCellTemplateComponent,
            },
          },
          {
            dataField: 'supplier',
            name: 'supplier',
            caption: 'Supplier',
            allowGrouping: true,
          },
          ,
          {
            dataField: 'area',
            name: 'area',
            caption: 'Area',
            allowGrouping: true,
          },
          {
            dataField: 'manufacturer',
            name: 'manufacturer',
            caption: 'Manufacturer',
            allowGrouping: false,
          },
        ],
        dataSource: [],
        selection: { showRowSelector: false },
        grouping: { onGroupingSelectionChanged: jest.fn() },
      }));

      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.items = [];
      component.gridOptions.toolbarOptions.showColumnGrouping = true;
    });

    describe('Toolbar button', () => {
      it('should NOT show when the grouping selection is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnGrouping = false;
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        expect(toolbarArgs.items).not.toEqual(
          expect.arrayContaining([expect.objectContaining({ id: columnGroupingActionId })])
        );
      });

      it('should display a translated tooltip', () => {
        const transloco = TestBed.inject(TranslocoService);

        jest.spyOn(transloco, 'translate').mockImplementation((key) => {
          if (key === 'mepGrid.grouping.groupings') {
            return 'translated-tooltip';
          }
          return '';
        });

        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          expect.objectContaining({
            id: 'columnGrouping',
            tooltipText: 'translated-tooltip',
          })
        );
      });

      it('should be positioned in the left side of the toolbar', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(expect.objectContaining({ id: columnGroupingActionId, location: 'before' }));
      });

      it('should display the grouping selection image', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          expect.objectContaining({
            id: columnGroupingActionId,
            template: 'customAction',
            imageSrc: 'assets/shared/images/grouping.svg',
          })
        );
      });

      it('should open the toolbar popup containing the column picker when clicked', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          expect.objectContaining({
            id: columnGroupingActionId,
            showPopupOnClick: true,
            popupTemplateRef: component.columnGroupingTemplate,
          })
        );
      });

      it('should not add toolbar item item when already configured', () => {
        component.gridOptions.toolbarOptions.items = [
          {
            id: columnGroupingActionId,
            location: 'after',
            template: 'customAction',
          },
        ];
        fixture.detectChanges();
        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        // Should not add another columnPicker item
        expect(toolbarArgs.items.filter((item) => item.id === columnGroupingActionId).length).toBe(1);
      });

      describe('Grouping selection change', () => {
        it('should emit event while grouping selection change', () => {
          fixture.detectChanges();
          component.groupByColumns = ['itemType', 'supplier'];
          jest.spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

          component.onGroupingChanged();

          expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith([
            'itemType',
            'supplier',
          ]);
        });

        it('should correctly call columnOption for each grouped column', () => {
          fixture.detectChanges();
          component.groupByColumns = ['itemType', 'supplier'];
          component.gridOptions.grouping = {};
          component.dxGrid = <any>{
            instance: {
              columnOption: jest.fn().mockName('columnOption'),
              beginUpdate: jest.fn().mockName('beginUpdate'),
              endUpdate: jest.fn().mockName('endUpdate'),
            },
          };

          component.onGroupingChanged();

          expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][0]).toEqual('itemType');
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][1]).toEqual('groupIndex');
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][2]).toEqual(0);
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][0]).toEqual('supplier');
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][1]).toEqual('groupIndex');
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][2]).toEqual(1);
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][0]).toEqual('area');
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][1]).toEqual('groupIndex');
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[2][2]).toEqual(undefined);
          expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[3]).toEqual(undefined);

          expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
        });

        it('should apply column grouping while grouping selection change', () => {
          let mockCustomCellTemplateComponent = {
            instance: {
              isGroupingApplied: false,
            },
          };
          const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);
          jest
            .spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates')
            .mockReturnValue([mockCustomCellTemplateComponent]);

          fixture.detectChanges();
          component.groupByColumns = ['itemType', 'supplier'];
          component.gridOptions.grouping = {};

          component.onGroupingChanged();
          fixture.detectChanges();

          expect(mockCustomCellTemplateComponent.instance.isGroupingApplied).toBeTrue();
        });
      });
    });
  });
  describe('Load Grouping Selection From State Storage', () => {
    let component: MEPGridComponent;
    let fixture: ComponentFixture<MEPGridComponent>;
    let mockCustomCellTemplateComponent = {
      instance: {
        isGroupingApplied: false,
      },
    };

    beforeEach(() => {
      const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);
      jest
        .spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates')
        .mockReturnValue([mockCustomCellTemplateComponent]);

      ({ fixture, component } = initComponent({
        columns: [
          {
            dataField: 'itemType',
            name: 'itemType',
            caption: 'Item Type',
            allowGrouping: true,
            customCellTemplate: {
              templateName: 'cell-template',
              component: MockCellTemplateComponent,
            },
          },
          {
            dataField: 'supplier',
            name: 'supplier',
            caption: 'Supplier',
            allowGrouping: true,
          },
          {
            dataField: 'area',
            name: 'area',
            caption: 'Area',
            allowGrouping: true,
          },
          {
            dataField: 'manufacturer',
            name: 'manufacturer',
            caption: 'Manufacturer',
            allowGrouping: false,
          },
        ],
        grouping: {
          onGroupingSelectionChanged: jest.fn(),
        },
      }));
      component.gridOptions.toolbarOptions.showColumnGrouping = true;
      fixture.detectChanges();
      const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
      dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([
        {
          name: 'itemType',
          groupIndex: 1,
        },
        {
          name: 'supplier',
          groupIndex: 0,
        },
        {
          name: 'itemDescription',
        },
      ]);
    });

    it('should emit an grouping selection change event', () => {
      component.allGroups = [
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ];
      jest.spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

      component.ngAfterViewInit();

      expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith(['supplier', 'itemType']);
    });

    it('should set grouping applied on custom components', () => {
      component.allGroups = [
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ];

      component.ngAfterViewInit();

      expect(component.isGroupingApplied()).toBeTrue();
      expect(mockCustomCellTemplateComponent.instance.isGroupingApplied).toBeTrue();
    });

    it('should set grouping applied on custom components when grid options changes', (done) => {
      component.allGroups = [
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ];

      component.ngOnChanges({
        gridOptions: {
          previousValue: {
            ...component.gridOptions,
            columns: [component.gridOptions.columns[0]],
          },
          currentValue: component.gridOptions,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      requestAnimationFrame(() => {
        expect(component.isGroupingApplied()).toBeTrue();
        expect(mockCustomCellTemplateComponent.instance.isGroupingApplied).toBeTrue();
        done();
      });
    });

    it('should show selected groupings in selection popup if column have allow grouping enabled', () => {
      component.gridOptions.selection = { showRowSelector: true };
      component.gridOptions.columns = [
        {
          name: 'itemType',
          caption: 'itemType',
          allowGrouping: true,
          visible: true,
        },
        {
          name: 'supplier',
          caption: 'supplier',
          allowGrouping: true,
          visible: true,
        },
        {
          name: 'itemDescription',
          caption: 'itemDescription',
          visible: true,
        },
      ];
      const dxGridTestDouble = component.dxGrid as any as DxDataGridTestDoubleComponent;
      dxGridTestDouble.instance.getVisibleColumns.mockReturnValue([
        {
          name: 'itemType',
          groupIndex: 1,
        },
        {
          name: 'supplier',
          groupIndex: 0,
        },
        {
          name: 'itemDescription',
        },
      ]);
      jest.spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.items = [{ template: '123456', location: 'after' }];

      component.ngAfterViewInit();

      expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith(['supplier', 'itemType']);
      expect(component.allGroups).toEqual([
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ]);
    });
  });

  describe('Filter Row', () => {
    it('should configure the filter row descriptions', () => {
      const filterRowConfigurationService = TestBed.inject(FilterRowConfigurationService);
      const translatedFilterRow: FilterRow = { operationDescriptions: { between: 'translated' } } as FilterRow;
      jest.spyOn(filterRowConfigurationService, 'performFilterRowTranslations').mockReturnValue(translatedFilterRow);
      const { fixture, component } = initComponent();

      fixture.detectChanges();

      expect(component.gridOptions.filterRow).toBe(translatedFilterRow);
    });
  });

  describe('onGridContextMenuPreparing()', () => {
    it('should emit the context menu preparing event', () => {
      const { component } = initComponent({ trimValues: false, filterRow: {} });

      jest.spyOn(component.onContextMenuPreparing, 'emit');
      const event: ContextMenuPreparingEvent = { items: [] } as ContextMenuPreparingEvent;

      component.onGridContextMenuPreparing(event);

      expect(component.onContextMenuPreparing.emit).toHaveBeenCalledWith(event);
    });

    it('should call addMenuItems when showContextMenu is enabled', () => {
      const { fixture, component } = initComponent({ showContextMenu: true, showSortMenuItems: true, filterRow: {} });
      fixture.detectChanges();
      const columnContextMenuService = TestBed.inject(MepGridColumnContextMenuService);
      const event: ContextMenuPreparingEvent = { items: [] } as ContextMenuPreparingEvent;

      component.onGridContextMenuPreparing(event);

      expect(columnContextMenuService.addMenuItems).toHaveBeenCalledWith(event, true);
    });

    it('should NOT call addMenuItems when showContextMenu is disabled', () => {
      const { fixture, component } = initComponent({ showContextMenu: false, filterRow: {} });
      fixture.detectChanges();
      const columnContextMenuService = TestBed.inject(MepGridColumnContextMenuService);
      const event: ContextMenuPreparingEvent = { items: [] } as ContextMenuPreparingEvent;

      component.onGridContextMenuPreparing(event);

      expect(columnContextMenuService.addMenuItems).not.toHaveBeenCalled();
    });

    it('should pass showSortMenuItems flag to addMenuItems', () => {
      const { fixture, component } = initComponent({ showContextMenu: true, showSortMenuItems: false, filterRow: {} });
      fixture.detectChanges();
      const columnContextMenuService = TestBed.inject(MepGridColumnContextMenuService);
      const event: ContextMenuPreparingEvent = { items: [] } as ContextMenuPreparingEvent;

      component.onGridContextMenuPreparing(event);

      expect(columnContextMenuService.addMenuItems).toHaveBeenCalledWith(event, false);
    });

    it('should add mep-grid-context-menu class to .dx-context-menu elements when showContextMenu is enabled', (done) => {
      const { fixture, component } = initComponent({ showContextMenu: true, filterRow: {} });
      fixture.detectChanges();
      const contextMenuEl = document.createElement('div');
      contextMenuEl.classList.add('dx-context-menu');
      document.body.appendChild(contextMenuEl);
      const event: ContextMenuPreparingEvent = { items: [] } as ContextMenuPreparingEvent;

      component.onGridContextMenuPreparing(event);

      requestAnimationFrame(() => {
        expect(contextMenuEl.classList.contains('mep-grid-context-menu')).toBe(true);
        document.body.removeChild(contextMenuEl);
        done();
      });
    });

    it('should NOT add mep-grid-context-menu class to .dx-context-menu elements when showContextMenu is disabled', (done) => {
      const { fixture, component } = initComponent({ showContextMenu: false, filterRow: {} });
      fixture.detectChanges();
      const contextMenuEl = document.createElement('div');
      contextMenuEl.classList.add('dx-context-menu');
      document.body.appendChild(contextMenuEl);
      const event: ContextMenuPreparingEvent = { items: [] } as ContextMenuPreparingEvent;

      component.onGridContextMenuPreparing(event);

      requestAnimationFrame(() => {
        expect(contextMenuEl.classList.contains('mep-grid-context-menu')).toBe(false);
        document.body.removeChild(contextMenuEl);
        done();
      });
    });
  });

  describe('setupColumnAutoFitOnSeparatorDblClick', () => {
    const setupWithGrid = (showContextMenu: boolean) => {
      const { fixture, component } = initComponent({ showContextMenu, filterRow: {} });
      fixture.detectChanges();
      const nativeElement = document.createElement('div');
      component.dxGridElementRef = { nativeElement } as any;
      return { component, nativeElement };
    };

    it('should call the service with the native element, grid instance and destroyed$ when showContextMenu is enabled', () => {
      const { component, nativeElement } = setupWithGrid(true);
      const columnContextMenuService = TestBed.inject(MepGridColumnContextMenuService);

      component.ngAfterViewInit();

      expect(columnContextMenuService.setupColumnAutoFitOnSeparatorDblClick).toHaveBeenCalledWith(
        nativeElement,
        component.dxGrid.instance,
        expect.any(Object) // destroyed$ Subject
      );
    });

    it('should NOT call the service when showContextMenu is disabled', () => {
      const { component } = setupWithGrid(false);
      const columnContextMenuService = TestBed.inject(MepGridColumnContextMenuService);

      component.ngAfterViewInit();

      expect(columnContextMenuService.setupColumnAutoFitOnSeparatorDblClick).not.toHaveBeenCalled();
    });
  });

  describe('Selected Items Count', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;
    const selectedItemsCountId = 'selectedItemsCount';

    beforeEach(() => {
      ({ fixture, component } = initComponent({ selection: { showRowSelector: false } }));
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.items = [];
      component.gridOptions.showSelectedItemsCount = true;
    });

    it('should not show when the selected items count grid option is disabled', () => {
      component.gridOptions.showSelectedItemsCount = false;
      fixture.detectChanges();

      const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

      expect(toolbarArgs.items).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ id: selectedItemsCountId })])
      );
    });

    it('should be positioned in the left side of the toolbar', () => {
      fixture.detectChanges();

      const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

      const selectedItemsCountItem = toolbarArgs.items.find((i) => i.id === selectedItemsCountId);
      expect(selectedItemsCountItem).toEqual(expect.objectContaining({ id: selectedItemsCountId, location: 'before' }));
    });

    it('should not be added as a toolbar item if it already exists', () => {
      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items = [{ id: selectedItemsCountId }];
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = jest
        .fn()
        .mockName('translate')
        .mockImplementation((key) => {
          if (key === 'mepGrid.toolbar.selectedItemsCount') {
            return 'selected items';
          }
          return '';
        });
      component.ngAfterViewInit();

      const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

      const selectedItemsCountItem = toolbarArgs.items.find((i) => i.id === selectedItemsCountId);
      expect(selectedItemsCountItem).toBeDefined();
      expect(transloco.translate).not.toHaveBeenCalled();
    });

    it('should show initially that no item is selected', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = jest
        .fn()
        .mockName('translate')
        .mockImplementation((key) => {
          if (key === 'mepGrid.toolbar.selectedItemsCount') {
            return 'selected items';
          }
          return '';
        });
      fixture.detectChanges();

      const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

      const selectedItemsCountItem = toolbarArgs.items.find((i) => i.id === selectedItemsCountId);
      expect(selectedItemsCountItem).toEqual(
        expect.objectContaining({
          id: selectedItemsCountId,
          location: 'before',
          htmlTemplateRef: component.itemsCountTemplate,
        })
      );

      expect(component.selectedItemsCount()).toBe(0);
    });

    it('should clear selection when onClearGridSelection is called', () => {
      fixture.detectChanges();
      component.selectedItemsCount.set(5);
      component.isRowSelected = true;
      component.dxGrid = {
        instance: {
          clearSelection: jest.fn().mockImplementation(() => {
            component.onSelectionChanged({} as any);
          }),
        },
      } as any;
      jest.spyOn(component.dxGrid.instance, 'clearSelection');
      component.onClearGridSelection();

      expect(component.selectedItemsCount()).toBeUndefined();
      expect(component.isRowSelected).toBeFalse();
      expect(component.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
    });
  });

  describe('Filters Count', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;
    const filtersCountId = 'filtersCount';
    const filtersSeparatorId = 'filtersSeparator';

    beforeEach(() => {
      ({ fixture, component } = initComponent({
        columns: [
          { dataField: 'itemId', name: 'itemId', caption: 'Item ID' },
          { dataField: 'description', name: 'description', caption: 'Description' },
        ],
        toolbarOptions: {
          visible: true,
          items: [],
          reorderItems: { isVisible: signal(false), isDisabled: signal(false) },
        },
        showFiltersCount: true,
      }));
    });

    describe('Toolbar integration', () => {
      it('should add filters count item to toolbar when showFiltersCount is true', () => {
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const filtersCountItem = toolbarArgs.items.find((item) => item.id === filtersCountId);
        const separatorItem = toolbarArgs.items.find((item) => item.id === filtersSeparatorId);

        expect(filtersCountItem).toEqual(
          expect.objectContaining({
            id: filtersCountId,
            location: 'before',
            htmlTemplateRef: component.filtersCountTemplate,
            visible: true,
          })
        );
        expect(separatorItem).toEqual(
          expect.objectContaining({
            id: filtersSeparatorId,
            template: 'toolbarSeparator',
            location: 'before',
            isVisible: expect.any(Function),
          })
        );
      });

      it('should not add filters count item to toolbar when showFiltersCount is false', () => {
        component.gridOptions.showFiltersCount = false;
        fixture.detectChanges();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const filtersCountItem = toolbarArgs.items.find((item) => item.id === filtersCountId);
        const separatorItem = toolbarArgs.items.find((item) => item.id === filtersSeparatorId);

        expect(filtersCountItem).toBeUndefined();
        expect(separatorItem).toBeUndefined();
      });

      it('should not duplicate filters count item when already present', () => {
        fixture.detectChanges();
        // Call prepareToolbar again to simulate potential duplicate addition
        (component as any).prepareToolbar();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const filtersCountItems = toolbarArgs.items.filter((item) => item.id === filtersCountId);

        expect(filtersCountItems.length).toEqual(1);
      });

      it('should return early from setupGridFiltersCountLabel when filters count item already exists', () => {
        fixture.detectChanges();

        // Create a toolbar items array that already contains the filters count item
        const existingToolbarItems = [
          { id: 'filtersCount', name: 'existing filters count' },
          { id: 'other', name: 'other item' },
        ];

        // Call setupGridFiltersCountLabel directly
        (component as any).setupGridFiltersCountLabel(existingToolbarItems);

        // Should return early and not add another filters count item
        const filtersCountItems = existingToolbarItems.filter((item) => item.id === 'filtersCount');
        expect(filtersCountItems.length).toEqual(1);
        expect(filtersCountItems[0].name).toEqual('existing filters count');
      });

      it('should add separator and filters count item when called directly', () => {
        fixture.detectChanges();
        const toolbarItems = [];

        (component as any).setupGridFiltersCountLabel(toolbarItems);

        expect(toolbarItems).toHaveLength(2);

        const [separatorItem, filtersCountItem] = toolbarItems;

        expect(separatorItem).toMatchObject({
          id: filtersSeparatorId,
          template: 'toolbarSeparator',
          location: 'before',
        });
        expect(filtersCountItem).toMatchObject({
          id: filtersCountId,
          location: 'before',
          visible: true,
        });
        expect(filtersCountItem.htmlTemplateRef).toBe(component.filtersCountTemplate);

        // Test separator visibility based on filters count
        component.filtersCount.set(0);
        expect(separatorItem.isVisible()).toBe(false);

        component.filtersCount.set(1);
        expect(separatorItem.isVisible()).toBe(true);
      });
    });

    describe('Filter count calculation', () => {
      beforeEach(() => {
        fixture.detectChanges();
        // Mock getVisibleColumns to return test columns
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: null, filterValues: null },
          { name: 'description', filterValue: null, filterValues: null },
        ]);
      });

      it('should initialize filters count to 0', () => {
        expect(component.filtersCount()).toBe(0);
      });

      it('should count filter row values correctly', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: 'test', filterValues: null },
          { name: 'description', filterValue: null, filterValues: null },
        ]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(1);
      });

      it('should count header filter values correctly', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: null, filterValues: ['value1', 'value2'] },
          { name: 'description', filterValue: null, filterValues: null },
        ]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(1);
      });

      it('should count both filter row and header filter values', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: 'test', filterValues: null },
          { name: 'description', filterValue: null, filterValues: ['value1'] },
        ]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(2);
      });

      it('should ignore null, undefined, and empty string filter values', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: null, filterValues: null },
          { name: 'description', filterValue: undefined, filterValues: undefined },
          { name: 'amount', filterValue: '', filterValues: [] },
        ]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(0);
      });

      it('should count row filter values correctly including edge cases', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'stringValue', filterValue: 'non-empty string', filterValues: null },
          { name: 'zeroValue', filterValue: 0, filterValues: null },
          { name: 'falseValue', filterValue: false, filterValues: null },
          { name: 'nullValue', filterValue: null, filterValues: null },
          { name: 'undefinedValue', filterValue: undefined, filterValues: undefined },
          { name: 'emptyString', filterValue: '', filterValues: null },
        ]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(3);
      });

      it('should count header filter values correctly including edge cases', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'arrayValue', filterValue: null, filterValues: ['non-empty array'] },
          { name: 'numberArrayValue', filterValue: null, filterValues: [123] },
          { name: 'nullValue', filterValue: null, filterValues: null },
          { name: 'undefinedValue', filterValue: undefined, filterValues: undefined },
          { name: 'emptyArray', filterValue: null, filterValues: [] },
        ]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(2);
      });

      it('should set filters count to 0 when no visible columns exist', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(0);
      });

      it('should set filters count to 0 when getVisibleColumns returns null', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue(null);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(component.filtersCount()).toBe(0);
      });
    });

    describe('Filter count updates', () => {
      it('should update filters count onGridContentReady', () => {
        const updateFiltersCountSpy = jest.spyOn(component as any, 'updateFiltersCount');
        fixture.detectChanges();
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: 'test', filterValues: null },
          { name: 'description', filterValue: null, filterValues: ['value1'] },
        ]);

        component.onGridContentReady({ component: component.dxGrid.instance, element: {} });

        expect(updateFiltersCountSpy).toHaveBeenCalled();
        expect(component.filtersCount()).toBe(2);
      });

      it('should update item count via itemCountService.update when totalCount() returns a valid number', () => {
        const itemCountService = (component as any).itemCountService;
        const updateSpy = jest.spyOn(itemCountService, 'update');
        fixture.detectChanges();

        component.onGridContentReady({
          component: { ...component.dxGrid.instance, totalCount: () => 3, updateDimensions: jest.fn() },
          element: {},
        });

        expect(updateSpy).toHaveBeenCalledWith(3);
      });

      it('should not call itemCountService.update when totalCount() returns a negative value', () => {
        const itemCountService = (component as any).itemCountService;
        const updateSpy = jest.spyOn(itemCountService, 'update');
        fixture.detectChanges();

        component.onGridContentReady({
          component: { ...component.dxGrid.instance, totalCount: () => -1, updateDimensions: jest.fn() },
          element: {},
        });

        expect(updateSpy).not.toHaveBeenCalled();
      });

      it('should not call itemCountService.update when showFiltersCount is false', () => {
        const { component: localComponent } = initComponent({
          columns: [{ dataField: 'itemId', name: 'itemId', caption: 'Item ID' }],
          toolbarOptions: {
            visible: true,
            items: [],
            reorderItems: { isVisible: signal(false), isDisabled: signal(false) },
          },
          showFiltersCount: false,
        });
        const itemCountService = (localComponent as any).itemCountService;
        const updateSpy = jest.spyOn(itemCountService, 'update');

        localComponent.onGridContentReady({
          component: { totalCount: () => 5, updateDimensions: jest.fn() },
          element: {},
        });

        expect(updateSpy).not.toHaveBeenCalled();
      });
    });

    describe('Clear filters functionality', () => {
      beforeEach(() => {
        fixture.detectChanges();

        // Ensure dxGrid instance is properly mocked with all required methods
        component.dxGrid.instance = {
          ...component.dxGrid.instance,
          getVisibleColumns: jest.fn().mockReturnValue([
            { name: 'itemId', filterValue: 'test', filterValues: null, selectedFilterOperation: null },
            { name: 'description', filterValue: null, filterValues: ['value1'], selectedFilterOperation: null },
          ]),
          columnOption: jest.fn(),
          beginUpdate: jest.fn(),
          endUpdate: jest.fn(),
          clearSelection: jest.fn(),
        } as any;
      });

      it('should clear all filter row values', () => {
        component.onClearFilters();

        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('itemId', 'filterValue', null);
      });

      it('should clear all header filter values', () => {
        component.onClearFilters();

        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('description', 'filterValues', null);
      });

      it('should clear selected filter operations if set', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: 'test', filterValues: null, selectedFilterOperation: 'contains' },
          { name: 'description', filterValue: null, filterValues: ['value1'], selectedFilterOperation: 'startswith' },
          { name: 'price', filterValue: 100, filterValues: null, selectedFilterOperation: null },
          { name: 'category', filterValue: null, filterValues: null, selectedFilterOperation: undefined },
        ]);

        component.onClearFilters();

        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('itemId', 'selectedFilterOperation', null);
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith(
          'description',
          'selectedFilterOperation',
          null
        );
        expect(component.dxGrid.instance.columnOption).not.toHaveBeenCalledWith(
          'price',
          'selectedFilterOperation',
          null
        );
        expect(component.dxGrid.instance.columnOption).not.toHaveBeenCalledWith(
          'category',
          'selectedFilterOperation',
          null
        );
      });

      it('should use beginUpdate and endUpdate for batch operations', () => {
        component.onClearFilters();

        expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalled();
        expect(component.dxGrid.instance.endUpdate).toHaveBeenCalled();
      });

      it('should clear selection after clearing filters', () => {
        component.onClearFilters();

        expect(component.dxGrid.instance.clearSelection).toHaveBeenCalled();
      });

      it('should handle columns with no active filters', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          { name: 'itemId', filterValue: null, filterValues: null, selectedFilterOperation: null },
          { name: 'description', filterValue: undefined, filterValues: [], selectedFilterOperation: undefined },
        ]);

        expect(() => component.onClearFilters()).not.toThrow();
        expect(component.dxGrid.instance.columnOption).not.toHaveBeenCalled();
      });

      it('should clear filters with edge case values', () => {
        component.dxGrid.instance.getVisibleColumns = jest.fn().mockReturnValue([
          {
            name: 'stringValue',
            filterValue: 'non-empty string',
            filterValues: null,
            selectedFilterOperation: 'contains',
          },
          { name: 'zeroValue', filterValue: 0, filterValues: null, selectedFilterOperation: 'between' },
          { name: 'falseValue', filterValue: false, filterValues: null, selectedFilterOperation: '=' },
          {
            name: 'arrayValue',
            filterValue: null,
            filterValues: ['non-empty array'],
            selectedFilterOperation: 'startswith',
          },
          { name: 'numberArrayValue', filterValue: null, filterValues: [123], selectedFilterOperation: 'endswith' },
          { name: 'nullValue', filterValue: null, filterValues: null, selectedFilterOperation: null },
          { name: 'emptyString', filterValue: '', filterValues: [], selectedFilterOperation: undefined },
        ]);

        component.onClearFilters();

        // Should clear active filter values (non-null, non-undefined, non-empty)
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('stringValue', 'filterValue', null);
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('zeroValue', 'filterValue', null);
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('falseValue', 'filterValue', null);
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('arrayValue', 'filterValues', null);
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('numberArrayValue', 'filterValues', null);

        // Should clear active filter operations
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith(
          'stringValue',
          'selectedFilterOperation',
          null
        );
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith(
          'zeroValue',
          'selectedFilterOperation',
          null
        );
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith(
          'falseValue',
          'selectedFilterOperation',
          null
        );
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith(
          'arrayValue',
          'selectedFilterOperation',
          null
        );
        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith(
          'numberArrayValue',
          'selectedFilterOperation',
          null
        );

        // Should not clear inactive filters (null, undefined, empty)
        expect(component.dxGrid.instance.columnOption).not.toHaveBeenCalledWith('nullValue', 'filterValue', null);
        expect(component.dxGrid.instance.columnOption).not.toHaveBeenCalledWith('emptyString', 'filterValue', null);
        expect(component.dxGrid.instance.columnOption).not.toHaveBeenCalledWith(
          'nullValue',
          'selectedFilterOperation',
          null
        );
        expect(component.dxGrid.instance.columnOption).not.toHaveBeenCalledWith(
          'emptyString',
          'selectedFilterOperation',
          null
        );
      });
    });
  });

  describe('Container Resize Observation', () => {
    let resizeCallback: ResizeObserverCallback;
    let mockObserve: jest.Mock;
    let mockDisconnect: jest.Mock;
    const originalResizeObserver = (global as any).ResizeObserver;

    beforeAll(() => {
      mockObserve = jest.fn();
      mockDisconnect = jest.fn();

      (global as any).ResizeObserver = jest.fn((callback: ResizeObserverCallback) => {
        resizeCallback = callback;
        return { observe: mockObserve, disconnect: mockDisconnect, unobserve: jest.fn() };
      });
    });

    afterAll(() => {
      (global as any).ResizeObserver = originalResizeObserver;
    });

    beforeEach(() => {
      mockObserve.mockClear();
      mockDisconnect.mockClear();
      ((global as any).ResizeObserver as jest.Mock).mockClear();
    });

    it('should create a ResizeObserver and observe the grid element on init', () => {
      const { fixture } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      expect(global.ResizeObserver).toHaveBeenCalled();
      expect(mockObserve).toHaveBeenCalled();
    });

    it('should add resizing class and attach focusedCellChanged and cellClick listeners when container width changes', () => {
      const { fixture, component } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      const gridEl = component.dxGridElementRef.nativeElement;
      jest.spyOn(gridEl, 'offsetWidth', 'get').mockReturnValue(500);

      resizeCallback([] as any, {} as any);

      expect(gridEl.classList.contains('mep-grid--container-resizing')).toBe(true);
      expect(component.dxGrid.instance.on).toHaveBeenCalledWith('focusedCellChanged', expect.any(Function));
      expect(component.dxGrid.instance.on).toHaveBeenCalledWith('cellClick', expect.any(Function));
    });

    it('should not add resizing class when width has not changed', () => {
      const { fixture, component } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      const gridEl = component.dxGridElementRef.nativeElement;
      const initialWidth = gridEl.offsetWidth;
      jest.spyOn(gridEl, 'offsetWidth', 'get').mockReturnValue(initialWidth);

      resizeCallback([] as any, {} as any);

      expect(gridEl.classList.contains('mep-grid--container-resizing')).toBe(false);
    });

    it('should not attach multiple listeners on repeated resize callbacks', () => {
      const { fixture, component } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      const gridEl = component.dxGridElementRef.nativeElement;
      let width = 500;
      jest.spyOn(gridEl, 'offsetWidth', 'get').mockImplementation(() => width++);

      // Clear mocks from ngAfterViewInit setup
      (component.dxGrid.instance.on as jest.Mock).mockClear();

      resizeCallback([] as any, {} as any);
      resizeCallback([] as any, {} as any);
      resizeCallback([] as any, {} as any);

      // Should only attach once since revealHandler is still pending
      const focusedCellChangedCalls = (component.dxGrid.instance.on as jest.Mock).mock.calls.filter(
        ([eventName]) => eventName === 'focusedCellChanged'
      );
      const cellClickCalls = (component.dxGrid.instance.on as jest.Mock).mock.calls.filter(
        ([eventName]) => eventName === 'cellClick'
      );
      expect(focusedCellChangedCalls.length).toBe(1);
      expect(cellClickCalls.length).toBe(1);
    });

    it('should remove resizing class and detach both listeners when focusedCellChanged fires', () => {
      const { fixture, component } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      const gridEl = component.dxGridElementRef.nativeElement;
      jest.spyOn(gridEl, 'offsetWidth', 'get').mockReturnValue(500);

      resizeCallback([] as any, {} as any);

      // Get the handler that was attached
      const onCall = (component.dxGrid.instance.on as jest.Mock).mock.calls.find(
        ([eventName]) => eventName === 'focusedCellChanged'
      );
      const revealHandler = onCall[1];

      // Simulate focusedCellChanged firing
      revealHandler();

      expect(gridEl.classList.contains('mep-grid--container-resizing')).toBe(false);
      expect(component.dxGrid.instance.off).toHaveBeenCalledWith('focusedCellChanged', revealHandler);
      expect(component.dxGrid.instance.off).toHaveBeenCalledWith('cellClick', revealHandler);
    });

    it('should remove resizing class when cellClick fires (same cell re-clicked after resize)', () => {
      const { fixture, component } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      const gridEl = component.dxGridElementRef.nativeElement;
      jest.spyOn(gridEl, 'offsetWidth', 'get').mockReturnValue(500);

      resizeCallback([] as any, {} as any);

      // Get the resize revealHandler attached to cellClick (last registration, not the component's own onCellClick)
      const cellClickCalls = (component.dxGrid.instance.on as jest.Mock).mock.calls.filter(
        ([eventName]) => eventName === 'cellClick'
      );
      const revealHandler = cellClickCalls[cellClickCalls.length - 1][1];

      // Simulate cellClick firing (user clicks the same already-focused cell)
      revealHandler();

      expect(gridEl.classList.contains('mep-grid--container-resizing')).toBe(false);
      expect(component.dxGrid.instance.off).toHaveBeenCalledWith('focusedCellChanged', revealHandler);
      expect(component.dxGrid.instance.off).toHaveBeenCalledWith('cellClick', revealHandler);
    });

    it('should allow re-attaching listener after previous handler has fired', () => {
      const { fixture, component } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      const gridEl = component.dxGridElementRef.nativeElement;
      let width = 500;
      jest.spyOn(gridEl, 'offsetWidth', 'get').mockImplementation(() => width);

      // Clear mocks
      (component.dxGrid.instance.on as jest.Mock).mockClear();

      // First resize
      width = 600;
      resizeCallback([] as any, {} as any);

      // Get and invoke reveal handler
      const firstOnCall = (component.dxGrid.instance.on as jest.Mock).mock.calls.find(
        ([eventName]) => eventName === 'focusedCellChanged'
      );
      firstOnCall[1]();

      // Second resize — should attach a new listener
      width = 700;
      resizeCallback([] as any, {} as any);

      const focusedCellChangedCalls = (component.dxGrid.instance.on as jest.Mock).mock.calls.filter(
        ([eventName]) => eventName === 'focusedCellChanged'
      );
      expect(focusedCellChangedCalls.length).toBe(2);
    });

    it('should disconnect ResizeObserver on destroy', () => {
      const { fixture, component } = initComponent({ filterRow: {} });
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(mockDisconnect).toHaveBeenCalled();
    });
  });
});
