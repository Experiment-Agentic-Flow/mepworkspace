import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, signal } from '@angular/core';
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
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import dxDataGrid, {
  CellPreparedEvent,
  ContextMenuPreparingEvent,
  EditorPreparingEvent,
  FilterRow,
  OptionChangedEvent,
} from 'devextreme/ui/data_grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { MepGridRowEditingService } from '../../services/mep-grid-row-editing.service';
import { MEPGridOptionsDirective } from './configuration/mep-grid-options.directive';
import {
  createExtensionMethods,
  defaultMEPExtensionMethods,
  MEPExtensionMethods,
} from './extensions/extension-methods';
import { MEPGridComponent } from './mep-grid.component';
import { createColumnOptions, MEPColumnOptions, rowSelectorColumn } from './options/column-options';
import { createGridOptions } from './options/grid-options';
import { CustomCellTemplateLoaderService } from './services/custom-cell-template-loader.service';
import { FilterRowConfigurationService } from './services/filter-row-configuration.service';
import { BaseCellTemplateComponent } from './templates/common/base-cell-template.component';
import { CommonCellTemplatesComponent } from './templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './templates/common/common-header-cell-templates.component';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import dxTreeList from 'devextreme/ui/tree_list';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mock-cell-template',
  standalone: false,
})
class MockCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'wrapper-component',
  template: `
    <mep-grid>
      <div *mepTemplate="let data of 'custom-template'">customized text</div>
    </mep-grid>
  `,
})
class GridWrapperComponent {}

describe('MEPGridComponent', () => {
  let fixture: ComponentFixture<MEPGridComponent>;
  let component: MEPGridComponent;

  const queryDxGrid = () => {
    return fixture.debugElement
      .query(By.directive(DxDataGridTestDoubleComponent))
      .injector.get(DxDataGridTestDoubleComponent);
  };

  const initComponent = (withDetectChanges: boolean = true) => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{
      columns: [{}],
      toolbarOptions: { reorderItems: { isVisible: signal(false) } },
      filterRow: {},
    };
    if (withDetectChanges) {
      fixture.detectChanges();
    }
    return { fixture, component };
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
    }).compileComponents();
    TestBed.overrideProvider(MepGridRowEditingService, { useValue: rowEditingService });
    TestBed.overrideProvider(CustomCellTemplateLoaderService, { useValue: customCellTemplateLoaderService });
    TestBed.overrideProvider(FilterRowConfigurationService, { useValue: filterRowConfigurationService });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should set the grid datasource', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    fixture.componentInstance.gridOptions = <any>{
      columns: [{}],
      toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
      dataSource: [{ itemDescription: 'item description 1' }, { itemDescription: 'item description 2' }],
      filterRow: {},
    };
    fixture.detectChanges();
    expect(fixture.componentInstance.dxGrid.dataSource).toEqual([
      { itemDescription: 'item description 1' },
      { itemDescription: 'item description 2' },
    ]);
  });

  it('should expose the underlying dxGrid', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    fixture.componentInstance.gridOptions = <any>{
      columns: [{}],
      toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
      filterRow: {},
    };

    fixture.detectChanges();

    expect(fixture.componentInstance.dxGrid).toBeDefined();
  });

  it('should throw an error if the grid config does not contain any column options', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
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

      const { fixture } = initComponent(false);
      const emitSpy = jest.spyOn(fixture.componentInstance.gridApiReady, 'emit');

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
      const { fixture, component } = initComponent(false);

      const emitSpy = jest.spyOn(component.gridApiReady, 'emit');
      fixture.detectChanges();
      const api = emitSpy.mock.lastCall[0];
      const lastFocusedCell = document.createElement('div');
      component.dxGrid = {
        instance: {
          editCell: jest.fn().mockName('editCell'),
          focus: jest.fn().mockName('focus'),
          getCellElement: jest.fn().mockName('getCellElement').mockReturnValue(lastFocusedCell),
        },
        focusedRowIndex: 0,
        focusedColumnIndex: 2,
      } as any;

      api.focusLastEditedCell();

      expect(component.dxGrid.instance.editCell).toHaveBeenCalledWith(0, 2);
      expect(component.dxGrid.instance.getCellElement).toHaveBeenCalledWith(0, 2);
      expect(component.dxGrid.instance.focus).toHaveBeenCalledWith(lastFocusedCell);
    });
  });

  describe('Row Moved', () => {
    const gridRows = [{ data: { id: 'A' } }, { data: { id: 'B' } }, { data: { id: 'C' } }, { data: { id: 'D' } }];

    it('should emit moving an item between two lists in an upward direction', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [{}],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        showSelectedItemsCount: true,
      } as any;
      component.dxGrid = <any>{
        instance: {
          getKeyByRowIndex: jest.fn().mockImplementation((index) => gridRows[index].data.id),
        },
      };

      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxDataGrid = {
        name: 'dxDataGrid',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn()
      };

      Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);
      // Act (move C upward / forward be between A and B)
      const rowMoved = { fromIndex: 2, toIndex: 1, itemData: { id: 'A' }, fromComponent: mockDxDataGrid , toComponent: mockDxDataGrid };
      const emitSpy = jest.spyOn(fixture.componentInstance.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: 'A',
        upperBoundKey: 'B',
      });
    });

    it('should emit moving an item between two lists in a downward direction', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [{}],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        showSelectedItemsCount: true,
      } as any;
      component.dxGrid = <any>{
        instance: {
          getKeyByRowIndex: jest.fn().mockImplementation((index) => gridRows[index].data.id),
        },
      };

      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

     const mockDxDataGrid = {
      name: 'dxDataGrid',
      option: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
      dispose: jest.fn(),
      element: jest.fn().mockReturnValue(document.createElement('div')),
      instance: jest.fn()
    };

    Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);

      // Act (move B downward / backward to be between C and D)
      const rowMoved = { fromIndex: 1, toIndex: 2, itemData: { id: 'B' }, fromComponent: mockDxDataGrid, toComponent: mockDxDataGrid };
      const emitSpy = jest.spyOn(fixture.componentInstance.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: 'C',
        upperBoundKey: 'D',
      });
    });

    it('should emit moving an item at the top of the grid', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [{}],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        showSelectedItemsCount: true,
      } as any;
      component.dxGrid = <any>{
        instance: {
          getKeyByRowIndex: jest.fn().mockImplementation((index) => (gridRows[index] ? gridRows[index].data.id : null)),
        },
      };

      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxDataGrid = {
        name: 'dxDataGrid',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn()
      };

      Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);

      // Act (move A to be last item)
      const rowMoved = { fromIndex: 0, toIndex: 3, itemData: { id: 'A' }, fromComponent: mockDxDataGrid, toComponent: mockDxDataGrid };
      const emitSpy = jest.spyOn(fixture.componentInstance.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: 'D',
        upperBoundKey: null,
      });
    });

    it('should emit moving an item at the bottom of the grid', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [{}],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        showSelectedItemsCount: true,
      } as any;
      component.dxGrid = <any>{
        instance: {
          getKeyByRowIndex: jest.fn().mockImplementation((index) => (gridRows[index] ? gridRows[index].data.id : null)),
        },
      };

      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxDataGrid = {
        name: 'dxDataGrid',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn()
      };

      Object.setPrototypeOf(mockDxDataGrid, dxDataGrid.prototype);

      // Act (move D to be first item)
      const rowMoved = { fromIndex: 3, toIndex: 0, itemData: { id: 'D' }, fromComponent: mockDxDataGrid, toComponent: mockDxDataGrid };
      const emitSpy = jest.spyOn(fixture.componentInstance.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith({
        itemToMove: rowMoved.itemData,
        lowerBoundKey: null,
        upperBoundKey: 'A',
      });
    });

    it('should not emit moving an item when moving action was performed outside the grid', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [{}],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        showSelectedItemsCount: true,
      } as any;

      const isRowOrderingActiveSignal = (component as any).isRowOrderingActive;
      isRowOrderingActiveSignal.set(true);

      const mockDxTreeList = {
        name: 'dxTreeList',
        option: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        dispose: jest.fn(),
        element: jest.fn().mockReturnValue(document.createElement('div')),
        instance: jest.fn()
      };

      Object.setPrototypeOf(mockDxTreeList, dxTreeList.prototype);

      // Act (move row outside the grid)
      const rowMoved = {fromComponent: mockDxTreeList};
      const emitSpy = jest.spyOn(fixture.componentInstance.onRowMoved, 'emit');
      component.onDragEnd(rowMoved as any);

      // Assert
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('Row Editing', () => {
    it('should configure the row editing service with the editing options', () => {
      const rowService = TestBed.inject(MepGridRowEditingService);
      jest.spyOn(rowService, 'setEditingOptions');
      const { component } = initComponent();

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
        const { component } = initComponent();
        const eventArgs = {};

        // Act
        component[eventName](eventArgs);

        expect(eventSpy).toHaveBeenCalledWith(eventArgs);
      });
    });
  });

  describe('Templates', () => {
    describe('common templates', () => {
      it(`should load common cell templates`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement.query(By.directive(CommonCellTemplatesComponent));
        expect(commonCellTemplates).toBeTruthy();
      });

      it(`should load common header cell templates`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement.query(By.directive(CommonCellTemplatesComponent));
        expect(commonCellTemplates).toBeTruthy();
      });

      it(`should configure the common cell header templates with the specified currency symbol`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{
          currencySymbol: '$',
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonHeaderCellTemplates = fixture.debugElement
          .query(By.directive(CommonHeaderCellTemplatesComponent))
          .injector.get(CommonHeaderCellTemplatesComponent);
        expect(commonHeaderCellTemplates.currencySymbol).toEqual('$');
      });

      it(`should configure the common cell templates with the specified extension methods`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{
          extensionMethods: createExtensionMethods(),
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement
          .query(By.directive(CommonCellTemplatesComponent))
          .injector.get(CommonCellTemplatesComponent);
        expect(commonCellTemplates.extensionMethods).toEqual(defaultMEPExtensionMethods);
      });
    });
  });

  describe('Custom templates', () => {
    it('should call the loadCustomCellTemplates with the correct parameters', () => {
      const { component } = initComponent();
      const customCellTemplateLoaderService = TestBed.inject(CustomCellTemplateLoaderService);

      const loadCustomCellTemplatesSpy = jest.spyOn(customCellTemplateLoaderService, 'loadCustomCellTemplates');

      component.ngOnInit();

      expect(loadCustomCellTemplatesSpy).toHaveBeenCalledWith(
        component.gridOptions.columns,
        component.gridOptions.extensionMethods,
        component.templateHost
      );
    });
  });

  describe('Summary totals', () => {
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
          }
        },
      };

      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        summary: { totalsLabelText: 'Totals' },
        columns: [],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();

      fixture.componentInstance.onGridContentReady(contentReadyEventArgs);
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
          }
        },
      };

      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        summary: { totalsLabelText: 'Totals' },
        columns: [],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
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
          }
        },
      };

      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        summary: null,
        columns: [],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();

      fixture.componentInstance.onGridContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.innerHTML).toEqual('');
    }));

    it('should apply the overall totals styling in addition to any custom styling that has been defined for summary total items', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const options = <any>{
        columns: [],
        summary: {
          totalItems: [{ cssClass: 'custom-class' }],
        },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.componentInstance.gridOptions = options;
      fixture.detectChanges();

      expect(options.summary.totalItems[0].cssClass).toEqual('custom-class overall-total');
    });
  });

  describe('Selection change', () => {
    it('should update the count of the selected items in the dedicated template in the toolbar, if an item is selected or deselected', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [{}],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        showSelectedItemsCount: true,
      } as any;
      component.dxGrid = {
        instance: {
          option: jest
            .fn()
            .mockName('toolbar')
            .mockReturnValue({
              items: [{ id: 'selectedItemsCount', htmlTemplateRef: {} }] as MEPToolbarItem[],
            }),
        },
      } as any;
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
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [{}],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        showSelectedItemsCount: false,
      } as any;
      component.dxGrid = {
        instance: {
          option: jest
            .fn()
            .mockName('toolbar')
            .mockReturnValue({
              items: [] as MEPToolbarItem[],
            }),
        },
      } as any;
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
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [{}],
        editing: {},
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      component.dxGrid = <any>{
        instance: {
          option: jest.fn().mockName('toolbar').mockReturnValue({
            items: [],
          }),
          repaint: jest.fn().mockName('repaint'),
        },
      };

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
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;
        component.gridOptions = <any>{
          columns: [{}],
          editing: {},
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        component.dxGrid = <any>{
          instance: {
            option: jest.fn().mockName('toolbar').mockReturnValue({
              items: [],
            }),
            repaint: jest.fn().mockName('repaint'),
          },
        };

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
    it('should addEventListener when expected', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [] as MEPColumnOptions[],
        editing: {},
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };

      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const column2 = createColumnOptions({ caption: 'caption2', dataField: 'quantity' });

      component.gridOptions.columns.push(column1);
      component.gridOptions.columns.push(column2);

      fixture.detectChanges();

      const cellElement = document.createElement('div');

      const cellPreparedEventWrongType = {
        rowType: '',
        columnIndex: 0,
        cellElement: <any>cellElement,
      } as CellPreparedEvent;
      const cellPreparedEventBadColumn = {
        rowType: 'header',
        columnIndex: 3,
        cellElement: <any>cellElement,
      } as CellPreparedEvent;
      const cellPreparedEvent = {
        rowType: 'header',
        columnIndex: 1,
        cellElement: <any>cellElement,
      } as CellPreparedEvent;

      jest.spyOn(cellElement, 'addEventListener');

      component.onCellPrepared(cellPreparedEventWrongType);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEventBadColumn);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEvent);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.gridOptions.showColumnHeaderTooltips = true;
      component.onCellPrepared(cellPreparedEvent);
      expect(cellElement.addEventListener).toHaveBeenCalled();
    });

    it('should setCellElementDisabled when expected', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [] as MEPColumnOptions[],
        editing: {},
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };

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
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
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

    it('should mouseOverCellHandler', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const cellElement = document.createElement('div');

      jest.spyOn(component, 'setElementTooltipFromColumn');
      component.mouseOverCellHandler(cellElement, column1);
      expect(component.setElementTooltipFromColumn).toHaveBeenCalled();
    });

    it('should setElementTooltipFromColumn', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const column2 = createColumnOptions({
        caption: 'caption2',
        dataField: 'quantity',
        columnHeaderTooltip: 'tooltip2',
      });
      const cellElement = document.createElement('div');
      let tooltip = '';

      component.setElementTooltipFromColumn(cellElement, undefined);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBeFalsy();

      component.setElementTooltipFromColumn(cellElement, column1);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBe('caption1');

      component.setElementTooltipFromColumn(cellElement, column2);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBe('tooltip2');
    });
  });

  describe('should disabled cell editing via onEditorPreparing', () => {
    it('should setEditorEventDisabled when expected', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [] as MEPColumnOptions[],
        editing: {},
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
        disableCellEditor: undefined,
      };

      fixture.detectChanges();

      const epEventWrongType = { parentType: '' } as EditorPreparingEvent;
      const epEvent = {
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
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      const epEvent = {
        parentType: 'data',
        editorElement: { style: {} },
        editorOptions: { disabled: false },
      } as EditorPreparingEvent;
      component.setEditorEventDisabled(epEvent);
      expect(epEvent.editorOptions.disabled).toBe(true);
    });
  });

  describe('Summary read only cell', () => {
    it('should apply read only class for disable column editing', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        editing: {
          allowUpdating: true,
        },
        columns: [
          {
            allowEditing: false,
          },
        ],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('read-only-cell');
    });

    it('should apply read only class for all column when grid allow updating false', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        editing: {
          allowUpdating: false,
        },
        columns: [
          {
            allowEditing: false,
            cssClass: 'custom-class',
          },
          {
            allowEditing: true,
          },
        ],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('custom-class read-only-cell');
      expect(columns[1].cssClass).toEqual('read-only-cell');
    });
  });

  describe('Toolbar', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.dxGrid = <any>{
        instance: {
          on: jest.fn().mockName('on'),
          option: jest.fn().mockName('option'),
          repaint: jest.fn().mockName('repaint'),
          columnOption: jest.fn().mockName('columnOption'),
          getVisibleColumns: jest
            .fn()
            .mockName('getVisibleColumns')
            .mockReturnValue([{ name: 'itemId' }]),
          element: jest
            .fn()
            .mockName('element')
            .mockReturnValue({
              querySelector: jest.fn().mockName('querySelector'),
            }),
        },
      };
    });
    describe('prepareToolbar', () => {
      it('should put the searchPanel to the left side of the toolbar if is visible', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              dataField: 'itemId',
            },
          ],
          toolbarOptions: {
            items: [{ template: '123456', location: 'after' }],
            visible: true,
            reorderItems: { isVisible: signal(false) },
          },
          searchPanel: { visible: true },
          filterRow: {},
          selection: { showRowSelector: true },
        };
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              name: 'itemId',
            },
          ],
          toolbarOptions: {
            items: [{ template: '123456' }],
            visible: false,
            reorderItems: { isVisible: signal(false) },
          },
          filterRow: {},
        };
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should not set the grid toolbar if toolbarOptions is null', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              name: 'itemId',
            },
          ],
          toolbarOptions: null,
          filterRow: {},
        };
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should not set the grid toolbar if tool bar options not provided', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              dataField: 'itemId',
            },
          ],
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should add custom class and id to the toolbar element', () => {
        component.gridOptions = <any>{
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnGrouping' }],
            visible: true,
            elementAttr: {
              class: 'custom-toolbar-class',
              id: 'custom-toolbar-id',
            },
            reorderItems: { isVisible: signal(false) },
          },
          selection: { showRowSelector: true },
        };
        const toolbarElementMock: HTMLElement = document.createElement('div');
        component.dxGrid.instance.element().querySelector = jest.fn().mockReturnValue(toolbarElementMock);
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        expect(toolbarElementMock.classList.contains('custom-toolbar-class')).toBe(true);
        expect(toolbarElementMock.id).toBe('custom-toolbar-id');
      });

      it('should not add custom class and id if toolbar element does not exist', () => {
        component.gridOptions = <any>{
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnGrouping' }],
            visible: true,
            elementAttr: {
              class: 'custom-toolbar-class',
              id: 'custom-toolbar-id',
            },
            reorderItems: { isVisible: signal(false) },
          },
          selection: { showRowSelector: true },
        };
        component.dxGrid.instance.element().querySelector = jest.fn().mockReturnValue(null);
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.element().querySelector).toHaveBeenCalled();
      });

      it('should not add custom class and id if elementAttr is not provided', () => {
        component.gridOptions = <any>{
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnGrouping' }],
            visible: true,
            reorderItems: { isVisible: signal(false) },
          },
          selection: { showRowSelector: true },
        };
        component.dxGrid.instance.element().querySelector = jest.fn().mockReturnValue('div');
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.element().querySelector).toHaveBeenCalled();
      });

      it('should set totalItemsCount when showSelectedItemsCount and summary.totalItems are true', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;

        component.gridOptions = {
          showSelectedItemsCount: true,
          summary: {
            totalItems: [{ column: 'id', summaryType: 'count' }]
          }
        } as any;

        const contentReadyEvent = {
          element: { offsetHeight: 500 },
          component: {
            getTotalSummaryValue: jest.fn().mockReturnValue(10)
          }
        };

        component.onGridContentReady(contentReadyEvent);

        expect(component.totalItemsCount()).toEqual(10);
        expect(contentReadyEvent.component.getTotalSummaryValue).toHaveBeenCalledWith('count');
      });
    });

    describe('onToolbarItemClicked', () => {
      it('should call the toolbarItemClicked method on the toolbarOptions', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [{ itemId: 'dataField' }],
          toolbarOptions: {
            items: [{ template: '123456' }],
            visible: true,
            toolbarItemClicked() {},
            reorderItems: { isVisible: signal(false) },
          },
          filterRow: {},
          selection: { showRowSelector: true },
        };

        jest.spyOn(component.gridOptions.toolbarOptions, 'toolbarItemClicked');
        fixture.detectChanges();
        component.onToolbarItemClicked('');

        expect(component.gridOptions.toolbarOptions.toolbarItemClicked).toHaveBeenCalled();
      });
    });
  });

  describe('Row Selector', () => {
    it('should show the row selector column when grid does not have checkbox mode selection and showRowSelector is enabled', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          showCheckBoxesMode: 'none',
        },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.columns[0].dataField).toEqual(rowSelectorColumn.dataField);
    });

    it('should not show the row selector column when grid have checkbox mode selection and showRowSelector is enabled', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          showCheckBoxesMode: 'always',
        },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.columns[0].dataField).not.toEqual(rowSelectorColumn.dataField);
    });

    it('should deselect the currently selected row when clicked', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const gridOptions = <any>{
        columns: [
          {
            name: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      component.gridOptions = gridOptions;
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
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;
        const gridOptions = <any>{
          columns: [
            {
              dataField: 'itemId',
            },
          ],
          selection: {
            showRowSelector: true,
            mode: 'single',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        component.gridOptions = gridOptions;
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
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const gridOptions = <any>{
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      component.gridOptions = gridOptions;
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
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const gridOptions = <any>{
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      component.gridOptions = gridOptions;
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
    const setupReOrderingFixture = () => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = <any>{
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
        filterRow: {},
      };

      return fixture;
    };

    describe('Toolbar item', () => {
      it('should display the toolbar item as active when the item is clicked', () => {
        setupReOrderingFixture();
        fixture.detectChanges();

        jest.spyOn(component.dxGrid.instance, 'option');
        jest.spyOn(component.dxGrid.instance, 'clearSorting');
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        reorderItems.itemClicked();

        expect(reorderItems.templateClass()).toEqual('reorder-items-active');
      });

      it('should not display the toolbar item as active when item is toggled', () => {
        setupReOrderingFixture();
        fixture.detectChanges();

        jest.spyOn(component.dxGrid.instance, 'option');
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        reorderItems.itemClicked();
        reorderItems.itemClicked();

        expect(reorderItems.templateClass()).toEqual('');
      });

      it('should disable the toolbar item when the grid is empty', () => {
        setupReOrderingFixture();
        component.gridOptions.noDataInfoGraphic = {
          imageSrc: 'noData.svg',
          message: 'no data',
          title: 'no data title',
          showOnlyOnInitialLoad: true,
        };
        fixture.detectChanges();

        jest.spyOn(component.dxGrid.instance, 'option');
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        component.dxGrid.onOptionChanged.emit(<any>{
          fullName: 'dataSource',
          value: [],
        });

        expect(reorderItems.isDisabled()).toBeTruthy();
      });

      describe('Tooltip', () => {
        it('should display default disabled text when reordering was disabled by the consumer and no disabled text was provided', () => {
          setupReOrderingFixture();
          component.gridOptions.toolbarOptions.reorderItems = {
            isVisible: signal(true),
            isDisabled: signal(true),
            disabledText: null,
          };
          fixture.detectChanges();

          jest.spyOn(component.dxGrid.instance, 'option');
          component.ngAfterViewInit();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItemsDisabled');
        });

        it('should display the provided disabled text when reordering was disabled by the consumer', () => {
          setupReOrderingFixture();
          component.gridOptions.toolbarOptions.reorderItems = {
            isVisible: signal(true),
            isDisabled: signal(true),
            disabledText: signal('disabledText'),
          };
          fixture.detectChanges();

          jest.spyOn(component.dxGrid.instance, 'option');
          component.ngAfterViewInit();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('disabledText');
        });

        it('should display disabled text when grid is empty', () => {
          setupReOrderingFixture();
          component.gridOptions.noDataInfoGraphic = {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
            showOnlyOnInitialLoad: true,
          };
          fixture.detectChanges();

          jest.spyOn(component.dxGrid.instance, 'option');
          component.ngAfterViewInit();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          component.dxGrid.onOptionChanged.emit(<any>{
            fullName: 'dataSource',
            value: [],
          });

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItemsDisabledEmptyGrid');
        });

        it('should display disabled text when a new row is being added', () => {
          setupReOrderingFixture();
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

          jest.spyOn(component.dxGrid.instance, 'option');
          component.ngAfterViewInit();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItemsDisabledAddingRow');
        });

        it('should show default text when the toolbar item is active', () => {
          setupReOrderingFixture();
          fixture.detectChanges();

          jest.spyOn(component.dxGrid.instance, 'option');
          component.ngAfterViewInit();

          const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
          const reorderItems = toolbarArgs.items.find((item) => item.id === 'reorderItems');

          expect(reorderItems.tooltip()).toEqual('mepGrid.toolbar.reorderItems');
        });
      });
    });

    describe('Row selector', () => {
      it('should hide the row selector column when reordering is activated', () => {
        setupReOrderingFixture();
        fixture.detectChanges();

        jest.spyOn(component.dxGrid.instance, 'columnOption');
        component.ngAfterViewInit();
        component.dxGrid.onOptionChanged.emit({ fullName: 'rowDragging.showDragIcons', value: true } as any);

        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('rowSelector', 'visible', false);
      });

      it('should show the row selector column when reordering is not activated and show row selector is enabled', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;
        component.gridOptions = <any>{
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
          filterRow: {},
        };
        fixture.detectChanges();

        jest.spyOn(component.dxGrid.instance, 'columnOption');
        component.ngAfterViewInit();
        component.dxGrid.onOptionChanged.emit({ fullName: 'rowDragging.showDragIcons', value: false } as any);

        expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('rowSelector', 'visible', true);
      });
    });

    describe('Row drag icons', () => {
      it('should show the drag icons when the reorder option is clicked', () => {
        setupReOrderingFixture();
        fixture.detectChanges();
        jest.spyOn(component.dxGrid.instance, 'option');

        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        // Act
        reorderItemOption.itemClicked();

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeTrue();
      });

      it('should hide the drag icons when the reorder option is clicked while already active', () => {
        setupReOrderingFixture();
        fixture.detectChanges();
        jest.spyOn(component.dxGrid.instance, 'option');

        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');

        // Act
        reorderItemOption.itemClicked(); // Show
        reorderItemOption.itemClicked(); // Hide

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeFalse();
      });

      it('should hide the row drag icons when a column sort option is changed', () => {
        setupReOrderingFixture();
        fixture.detectChanges();
        const optionChangedEvent = new EventEmitter<OptionChangedEvent>();
        component.dxGrid.onOptionChanged = optionChangedEvent;
        jest.spyOn(component.dxGrid.instance, 'option');

        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');
        reorderItemOption.itemClicked(); // Show

        // Act
        optionChangedEvent.next({ fullName: 'columns[0].sortOrder', value: 'asc' } as any);

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeFalse();
      });

      it('should NOT hide the row drag icons when some other option is changed', () => {
        setupReOrderingFixture();
        fixture.detectChanges();
        const optionChangedEvent = new EventEmitter<OptionChangedEvent>();
        component.dxGrid.onOptionChanged = optionChangedEvent;
        jest.spyOn(component.dxGrid.instance, 'option');
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const reorderItemOption = toolbarArgs.items.find((item) => item.id === 'reorderItems');
        reorderItemOption.itemClicked(); // Show

        // Act
        optionChangedEvent.next({ fullName: 'other', value: 'asc' } as any);

        // Assert
        expect(component.showRowDragAndDropIcons()).toBeTrue();
      });

      it('should cancel row ordering when a new row is being inserted', () => {
        setupReOrderingFixture();
        const newRowActiveSignal = signal(false);
        const rowEditingService = TestBed.inject(MepGridRowEditingService);
        Object.defineProperty(rowEditingService, 'isNewRowActive', {
          get: jest.fn().mockReturnValue(newRowActiveSignal),
        });
        fixture.detectChanges();
        const optionChangedEvent = new EventEmitter<OptionChangedEvent>();
        component.dxGrid.onOptionChanged = optionChangedEvent;
        jest.spyOn(component.dxGrid.instance, 'option');

        component.ngAfterViewInit();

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
        setupReOrderingFixture();
        fixture.detectChanges();
        jest.spyOn(component.dxGrid.instance, 'option');
        component.ngAfterViewInit();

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
        setupReOrderingFixture();
        const gridApiReadySpy = jest.spyOn(component.gridApiReady, 'emit');
        fixture.detectChanges();
        jest.spyOn(component.dxGrid.instance, 'option');
        component.ngAfterViewInit();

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
    })
  });

  describe('noDataInfoGraphic', () => {
    it('should NOT show when there is no configuration', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [{}],
        dataSource: [],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();

      const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(noDataPlaceholder).toBeNull();
    });

    it('should ignore non-datasource change events', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [{}],
        dataSource: [{ itemDescription: 'item description 1' }],
        noDataInfoGraphic: {
          imageSrc: 'noData.svg',
          message: 'no data',
          title: 'no data title',
          showOnlyOnInitialLoad: false,
        },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };

      fixture.detectChanges();

      fixture.componentInstance.gridOptions.dataSource = [];
      fixture.componentInstance.dxGrid.onOptionChanged.emit(<any>{
        fullName: 'Other than datasource change',
        value: fixture.componentInstance.gridOptions.dataSource,
      });

      fixture.detectChanges();
      const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

      expect(noDataPlaceholder).toBeNull();
    });

    describe('Initial load', () => {
      it('should show when the datasource has NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };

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
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [{ itemDescription: 'item description 1' }],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes loading and has NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((eventName, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jest.fn().mockName('totalCount').mockReturnValue(0),
        } as any;

        dataSourceDataChangedCallBack();
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource finishes loading and has data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((eventName, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jest.fn().mockName('totalCount').mockReturnValue(1),
        } as any;

        dataSourceDataChangedCallBack();
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the custom store finishes loading and has NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new CustomStore(<any>{}) as any;
        let dataSourceDataChangedCallBack: (e: { data: any[]; totalCount: number }) => void;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((loaded, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.detectChanges();

        const eventData = { data: [], totalCount: 0 };
        dataSourceDataChangedCallBack(eventData);
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the custom store finishes loading and has data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new CustomStore();
        let dataSourceDataChangedCallBack: (e: { data: any[]; totalCount: number }) => void;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((loaded, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.detectChanges();

        const eventData = { data: [{}], totalCount: 1 };
        dataSourceDataChangedCallBack(eventData);
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });
    });

    describe('Reload', () => {
      it('should show when the datasource is replaced with an empty datasource', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [{ itemDescription: 'item description 1' }],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };

        fixture.detectChanges();

        fixture.componentInstance.gridOptions.dataSource = [];
        fixture.componentInstance.dxGrid.onOptionChanged.emit(<any>{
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
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [{ itemDescription: 'item description 1' }],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
            showOnlyOnInitialLoad: true,
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };

        fixture.detectChanges();
        fixture.componentInstance.gridOptions.dataSource = [];
        fixture.componentInstance.dxGrid.onOptionChanged.emit(<any>{
          fullName: 'dataSource',
          value: fixture.componentInstance.gridOptions.dataSource,
        });

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes re-loading with NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((eventName, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jest
            .fn()
            .mockName('totalCount')
            .mockReturnValue(1) // first call has data
            .mockReturnValue(0), // second call does not have data
        } as any;

        dataSourceDataChangedCallBack(); // initial load
        dataSourceDataChangedCallBack(); // re-load

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource finishes re-loading with NO data and has been configured to show on initial load ONLY', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jest
          .fn()
          .mockName('on')
          .mockImplementation((eventName, eventCallBack) => {
            dataSourceDataChangedCallBack = eventCallBack;
          });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
            showOnlyOnInitialLoad: true,
          },
          toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jest
            .fn()
            .mockName('totalCount')
            .mockReturnValue(1) // first call has data
            .mockReturnValue(0), // second call does not have data
        } as any;

        dataSourceDataChangedCallBack(); // initial load
        dataSourceDataChangedCallBack(); // re-load

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });
    });
  });

  describe('Column picker', () => {
    const columnPickerActionId = 'columnPicker';
    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = createGridOptions({
        columns: [{}],
        dataSource: [],
      });
      component.dxGrid = <any>{
        instance: {
          on: jest.fn().mockName('on'),
          option: jest.fn().mockName('option'),
          repaint: jest.fn().mockName('repaint'),
          columnOption: jest.fn().mockName('columnOption'),
          getVisibleColumns: jest
            .fn()
            .mockName('getVisibleColumns')
            .mockReturnValue([{ name: 'itemId' }]),
          element: jest
            .fn()
            .mockName('element')
            .mockReturnValue({
              querySelector: jest.fn().mockName('querySelector'),
            }),
        },
      };
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.reorderItems.isVisible = signal(false);
      component.gridOptions.toolbarOptions.showColumnPicker = true;
    });

    describe('Toolbar button', () => {
      it('should NOT show when the picker is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnPicker = false;
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        expect(toolbarArgs.items).not.toEqual(
          expect.arrayContaining([expect.objectContaining({ id: columnPickerActionId })])
        );
      });

      it('should be positioned in the left side of the toolbar', () => {
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(expect.objectContaining({ id: columnPickerActionId, location: 'before' }));
      });

      it('should display the column picker image', () => {
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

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
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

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

        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          expect.objectContaining({
            id: 'columnPicker',
            tooltipText: 'translated-tooltip',
          })
        );
      });
    });

    describe('Sizing', () => {
      it('should set the maximum height of the picker based on the initial size of the grid that takes into account a static toolbar offset of 45px', () => {
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.onContentReady.emit({ element: { offsetHeight: 100 },
          component: {
            totalCount() {
              return 10;
            }
          }
         });

        expect(component.columnPickerMaxHeight).toEqual('55px');
      });

      it('should set the maximum height of the picker based on the current size of the grid when clicking on the column picker button, that takes into account a static toolbar offset of 45px', () => {
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerMaxHeight).toEqual('155px');
      });

      it('should set the maximum height of the picker based on the re-sized grid that takes into account a static toolbar offset of 45px', () => {
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.onContentReady.emit({ element: { offsetHeight: 100 },
          component: {
            totalCount() {
              return 10;
            }
          }});
        fixture.componentInstance.dxGridElementRef.nativeElement = <any>{ offsetHeight: 200 };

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
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = () => [];
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = () => [{ name: 'columnA' }];
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = () => [{ name: 'columnA' }, { name: 'columnB' }];
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        component.dxGrid.instance.getVisibleColumns = () => [
          { name: 'columnA' },
          { name: 'columnB' },
          { name: 'columnC' },
        ];
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = ((key: any) => {
          if (key === null) {
            return [{ name: 'columnA' }];
          } else if (key === 0) {
            return [{ name: 'columnA' }, { name: 'columnB', isBand: true }];
          }
          return [];
        }) as any;
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = () => [
          { name: 'columnA' },
          { name: 'columnA-1' },
          { name: 'columnA-2' },
        ];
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
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
            columns: [
              { caption: '', name: 'columnA-1', showInColumnChooser: true, visible: false },
              { caption: '', name: 'columnA-2', showInColumnChooser: true, visible: true },
            ],
          },
        ];
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = () => [{ name: 'columnA' }, { name: 'columnA-2' }];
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
        component.dxGrid.onOptionChanged = new EventEmitter();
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
        ];
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = () => [
          { name: 'columnA' },
          { name: 'columnA-1' },
          { name: 'columnA-2' },
        ];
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
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.gridOptions.columns = [
          {
            caption: 'columnC',
            showInColumnChooser: true,
            visible: true,
            columns: [
              { caption: 'columnD', showInColumnChooser: true, visible: true },
              { caption: 'columnAA', showInColumnChooser: true, visible: true },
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
        component.dxGridElementRef = {
          nativeElement: {
            offsetHeight: 200,
          } as HTMLElement,
        };
        component.dxGrid.instance.getVisibleColumns = () => [];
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
        component.dxGrid.instance.beginUpdate = jest.fn().mockName('beginUpdate');
        component.dxGrid.instance.endUpdate = jest.fn().mockName('endUpdate');
        component.dxGrid.instance.columnOption = jest.fn().mockName('columnOption');

        // Act
        component.onColumnPickerSelectionChanged({
          selection: [
            { key: 'columnA', isSelected: true },
            { key: 'columnB', isSelected: true },
          ] as any,
        });

        // Assert
        expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][0]).toEqual('columnA');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][2]).toEqual(true);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][0]).toEqual('columnB');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][2]).toEqual(true);
        expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
      });
    });

    describe('Columns deselected', () => {
      it('should hide columns that have been de-selected', () => {
        fixture.detectChanges();
        component.dxGrid.instance.beginUpdate = jest.fn().mockName('beginUpdate');
        component.dxGrid.instance.endUpdate = jest.fn().mockName('endUpdate');
        component.dxGrid.instance.columnOption = jest.fn().mockName('columnOption');

        // Act
        component.onColumnPickerSelectionChanged({
          selection: [
            { key: 'columnA', isSelected: false },
            { key: 'columnB', isSelected: false },
          ] as any,
        });

        // Assert
        expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][0]).toEqual('columnA');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][2]).toEqual(false);
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][0]).toEqual('columnB');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][2]).toEqual(false);
        expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Grouping Selection Picker', () => {
    const columnGroupingActionId = 'columnGrouping';

    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = createGridOptions({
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
      });
      component.dxGrid = <any>{
        instance: {
          on: jest.fn().mockName('on'),
          option: jest.fn().mockName('option'),
          repaint: jest.fn().mockName('repaint'),
          columnOption: jest.fn().mockName('columnOption'),
          getVisibleColumns: jest
            .fn()
            .mockName('getVisibleColumns')
            .mockReturnValue([{ name: 'itemType' }, { name: 'supplier' }, { name: 'area' }, { name: 'manufacturer' }]),
          element: jest
            .fn()
            .mockName('element')
            .mockReturnValue({
              querySelector: jest.fn().mockName('querySelector'),
            }),
        },
      };
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.showColumnGrouping = true;
      component.gridOptions.toolbarOptions.reorderItems.isVisible = signal(false);
    });

    describe('Toolbar button', () => {
      it('should NOT show when the grouping selection is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnGrouping = false;
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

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

        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnPickerItem).toEqual(
          expect.objectContaining({
            id: 'columnGrouping',
            tooltipText: 'translated-tooltip',
          })
        );
      });

      it('should be positioned in the left side of the toolbar', () => {
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(expect.objectContaining({ id: columnGroupingActionId, location: 'before' }));
      });

      it('should display the grouping selection image', () => {
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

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
        component.dxGrid.onOptionChanged = new EventEmitter();
        component.ngAfterViewInit();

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
          component.dxGrid = <any>{
            instance: {
              columnOption: jest.fn().mockName('columnOption'),
              beginUpdate: jest.fn().mockName('beginUpdate'),
              endUpdate: jest.fn().mockName('endUpdate'),
            },
          };

          component.onGroupingChanged();
          fixture.detectChanges();

          expect(mockCustomCellTemplateComponent.instance.isGroupingApplied).toBeTrue();
        });
      });
    });
  });

  describe('Load Grouping Selection From State Storage', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;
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

      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [
          {
            columns: [
              {
                dataField: 'itemType',
                caption: 'Item Type',
                allowGrouping: true,
                customCellTemplate: {
                  templateName: 'cell-template',
                  component: MockCellTemplateComponent,
                },
              },
            ],
          },
        ],
        grouping: { onGroupingSelectionChanged() {} },
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        filterRow: {},
      };
      fixture.detectChanges();
    });

    it('should emit an grouping selection change event', () => {
      component.allGroups = [
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ];
      component.dxGrid = <any>{
        instance: {
          on: jest.fn().mockName('on'),
          columnOption: jest.fn().mockName('columnOption'),
          getVisibleColumns: () => {
            return [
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
            ];
          },
        },
        onOptionChanged: new EventEmitter(),
      };
      jest.spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

      component.gridOptions.toolbarOptions.showColumnGrouping = true;
      component.ngAfterViewInit();

      expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith(['supplier', 'itemType']);
    });

    it('should set grouping applied on custom components', () => {
      component.allGroups = [
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ];
      component.dxGrid = <any>{
        instance: {
          on: jest.fn().mockName('on'),
          columnOption: jest.fn().mockName('columnOption'),
          getVisibleColumns: () => {
            return [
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
            ];
          },
        },
        onOptionChanged: new EventEmitter(),
      };

      component.gridOptions.toolbarOptions.showColumnGrouping = true;
      component.ngAfterViewInit();

      expect(component.isGroupingApplied).toBeTrue();
      expect(mockCustomCellTemplateComponent.instance.isGroupingApplied).toBeTrue();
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

      component.dxGrid = <any>{
        onOptionChanged: new EventEmitter(),
        instance: {
          on: jest.fn().mockName('on'),
          columnOption: jest.fn().mockName('columnOption'),
          getVisibleColumns: () => {
            return [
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
            ];
          },
          option: jest.fn().mockName('option'),
          repaint: jest.fn().mockName('repaint'),
          element: jest
            .fn()
            .mockName('element')
            .mockReturnValue({
              querySelector: jest.fn().mockName('querySelector'),
            }),
        },
      };
      jest.spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

      component.gridOptions.toolbarOptions.showColumnGrouping = true;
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
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        trimValues: false,
        filterRow: {},
      };

      jest.spyOn(filterRowConfigurationService, 'performFilterRowTranslations').mockReturnValue(translatedFilterRow);
      fixture.detectChanges();

      expect(component.gridOptions.filterRow).toBe(translatedFilterRow);
    });
  });

  describe('onGridContextMenuPreparing()', () => {
    it('should emit the context menu preparing event', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        columns: [],
        toolbarOptions: { showColumnGrouping: false, reorderItems: { isVisible: signal(false) } },
        trimValues: false,
        filterRow: {},
      } as any;
      fixture.detectChanges();

      jest.spyOn(component.onContextMenuPreparing, 'emit').mockImplementation();
      const event: ContextMenuPreparingEvent = { items: [] } as ContextMenuPreparingEvent;

      component.onGridContextMenuPreparing(event);

      expect(component.onContextMenuPreparing.emit).toHaveBeenCalledWith(event);
    });
  });

  describe('Selected Items Count', () => {
    const selectedItemsCountId = 'selectedItemsCount';

    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = {
        toolbarOptions: { visible: true, items: [], reorderItems: { isVisible: false } },
        showSelectedItemsCount: true,
        selection: { showRowSelector: false },
      } as any;
      component.dxGrid = <any>{
        instance: {
          on: jest.fn().mockName('on'),
          option: jest.fn().mockName('option'),
          repaint: jest.fn().mockName('repaint'),
          element: jest
            .fn()
            .mockName('element')
            .mockReturnValue({
              querySelector: jest.fn().mockName('querySelector'),
            }),
        },
      };
    });

    it('should not show when the selected items count grid option is disabled', () => {
      component.gridOptions.showSelectedItemsCount = false;
      component.ngAfterViewInit();

      const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

      expect(toolbarArgs.items).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ id: selectedItemsCountId })])
      );
    });

    it('should be positioned in the left side of the toolbar', () => {
      component.dxGrid.instance.getSelectedRowKeys = jest.fn().mockName('getSelectedRowKeys').mockReturnValue([]);
      component.ngAfterViewInit();

      const toolbarArgs = (component.dxGrid.instance.option as any as jest.Mock).mock.calls[0][1];

      const selectedItemsCountItem = toolbarArgs.items.find((i) => i.id === selectedItemsCountId);
      expect(selectedItemsCountItem).toEqual(expect.objectContaining({ id: selectedItemsCountId, location: 'before' }));
    });

    it('should not be added as a toolbar item if it already exists', () => {
      component.dxGrid.instance.getSelectedRowKeys = jest.fn().mockName('getSelectedRowKeys').mockReturnValue([]);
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
      component.dxGrid.instance.getSelectedRowKeys = jest.fn().mockName('getSelectedRowKeys').mockReturnValue([]);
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
      expect(selectedItemsCountItem).toEqual(expect.objectContaining({
        id: selectedItemsCountId,
        location: 'before',
        htmlTemplateRef: component.itemsCountTemplate
      }));

      expect(component.selectedItemsCount()).toBe(0);
    });
  });
});
