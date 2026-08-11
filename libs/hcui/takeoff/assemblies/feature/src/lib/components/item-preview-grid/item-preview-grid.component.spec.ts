import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemPreviewGridComponent } from './item-preview-grid.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ItemPreviewGridConfig } from './configuration/item-preview-grid.config';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockModule } from 'ng-mocks';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { signal } from '@angular/core';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import {
  PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS,
  SpecializedTakeoffStages,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { featureScopeName } from '../../transloco.scope';

describe('ItemPreviewGridComponent', () => {
  let component: ItemPreviewGridComponent;
  let fixture: ComponentFixture<ItemPreviewGridComponent>;
  let getGridOptions: jest.Mock;
  let gridOptionsStub: any;
  let assemblyFacadeStub: { previewAssemblyItems: ReturnType<typeof signal> };
  let coreTakeoffApiStub: { activeTakeoff: ReturnType<typeof signal> };
  let userSettingsApiStub: UserSettingsApi;
  let userSettingsState: Record<string, any>;

  beforeEach(async () => {
    gridOptionsStub = {
      columns: [{ dataField: 'itemDescription' }],
      editing: {},
      scrolling: {},
      selection: {},
      toolbarOptions: {
        items: [],
      },
    };

    getGridOptions = jest.fn(() => gridOptionsStub);
    assemblyFacadeStub = { previewAssemblyItems: signal([]) };
    coreTakeoffApiStub = { activeTakeoff: signal({ description: 'Base Assembly Name' } as any) };
    userSettingsState = {};
    userSettingsApiStub = {
      updateUserSettings: jest.fn(),
      userSettings: (() => userSettingsState) as any,
      loadedPromise: jest.fn() as any,
      linkedSetting: jest.fn() as any,
    } as jest.Mocked<UserSettingsApi>;

    await TestBed.configureTestingModule({
      imports: [
        ItemPreviewGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AssemblyFacade, useValue: assemblyFacadeStub },
        { provide: CoreTakeoffApi, useValue: coreTakeoffApiStub },
        { provide: UserSettingsApi, useValue: userSettingsApiStub },
      ],
    }).overrideComponent(ItemPreviewGridComponent, {
      remove: {
        imports: [SharedUserInterfaceMepGridModule],
      },
      add: {
        imports: [MockModule(SharedUserInterfaceMepGridModule)],
      },
    });

    TestBed.overrideProvider(ItemPreviewGridConfig, {
      useValue: {
        getGridOptions,
      },
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(ItemPreviewGridComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should initialize grid options from config', () => {
    fixture.detectChanges();

    expect(getGridOptions).toHaveBeenCalled();
    expect(component.gridOptions).toBe(gridOptionsStub);
  });

  it('should map preview items with group labels, category colors and step order', () => {
    const previewItems = [
      {
        assemblyItemId: 'item-base',
        assemblyCategory: AssemblyCategory.SpecializedBase,
        itemDescription: 'Base item',
      },
      {
        assemblyItemId: 'item-accessories',
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        itemDescription: 'Accessories item',
      },
      {
        assemblyItemId: 'item-wiring',
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        itemDescription: 'Wiring item',
      },
      {
        assemblyItemId: 'item-unknown',
        assemblyCategory: 999 as unknown as AssemblyCategory,
        itemDescription: 'Unknown item',
      },
    ] as any;
    assemblyFacadeStub.previewAssemblyItems.set(previewItems);

    expect(component.dataSource()).toEqual([
      expect.objectContaining({
        assemblyItemId: 'item-base',
        groupHeaderLabel: 'Base Assembly Name',
        categoryColor: PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedBase],
        stepOrder: SpecializedTakeoffStages.BaseAssembly,
      }),
      expect.objectContaining({
        assemblyItemId: 'item-accessories',
        groupHeaderLabel: `${featureScopeName}.specializedTakeoffPanel.accessoriesTitle`,
        categoryColor: PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedAccessories],
        stepOrder: SpecializedTakeoffStages.Accessories,
      }),
      expect.objectContaining({
        assemblyItemId: 'item-wiring',
        groupHeaderLabel: `${featureScopeName}.specializedTakeoffPanel.wiringTitle`,
        categoryColor: PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedWiring],
        stepOrder: SpecializedTakeoffStages.Wiring,
      }),
      expect.objectContaining({
        assemblyItemId: 'item-unknown',
        groupHeaderLabel: 'Unknown item',
        categoryColor: 'transparent',
        stepOrder: Number.MAX_SAFE_INTEGER,
      }),
    ]);
  });

  it('should fall back to empty group label for base when active takeoff description is missing', () => {
    const previewItems = [
      {
        assemblyItemId: 'item-base',
        assemblyCategory: AssemblyCategory.SpecializedBase,
        itemDescription: 'Base item',
      },
    ] as any;
    coreTakeoffApiStub.activeTakeoff.set(undefined as any);
    assemblyFacadeStub.previewAssemblyItems.set(previewItems);

    expect(component.dataSource()[0].groupHeaderLabel).toBe('');
  });

  it('should configure grid behavior and toolbar options on init', () => {
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toBe('cell');
    expect(component.gridOptions.editing.refreshMode).toBe('repaint');
    expect(component.gridOptions.scrolling.showScrollbar).toBe('onHover');
    expect(component.gridOptions.scrolling.mode).toBe('infinite');
    expect(component.gridOptions.selection.showRowSelector).toBe(true);
    expect(component.gridOptions.grouping).toEqual({ autoExpandAll: true, allowCollapsing: false });
    expect(component.gridOptions.repaintChangesOnly).toBe(true);
    expect(component.gridOptions.showColumnHeaderTooltips).toBe(true);
    expect(component.gridOptions.allowColumnReordering).toBe(true);
    expect(component.gridOptions.noDataText).toBe('assembliesTakeoffFeature.assemblyItems.noItems');
    expect(component.gridOptions.stateStoring.enabled).toBe(true);
    expect(component.gridOptions.stateStoring.type).toBe('custom');
    expect(component.gridOptions.stateStoring.customSave).toBeDefined();
    expect(component.gridOptions.stateStoring.customLoad).toBeDefined();
    expect(component.gridOptions.summary).toEqual({
      groupItems: [
        {
          column: 'stepOrder',
          summaryType: 'min',
          name: 'stepOrderMin',
        },
      ],
    });
    expect(component.gridOptions.sortByGroupSummaryInfo).toEqual([
      {
        summaryItem: 'stepOrderMin',
        groupColumn: 'groupHeaderLabel',
        sortOrder: 'asc',
      },
    ]);
    expect(component.gridOptions.toolbarOptions.visible).toBe(true);
    expect(component.gridOptions.toolbarOptions.elementAttr).toEqual({
      id: 'assemblyItemsGridToolbar',
      class: 'mep-toolbar-compact',
    });
    expect(component.gridOptions.toolbarOptions.showColumnPicker).toBe(true);
    expect(component.gridOptions.toolbarOptions.columnPickerLocation).toBe('right');
    expect(component.gridOptions.toolbarOptions.items[0]).toEqual(expect.objectContaining(defaultDeleteToolbarItem));
    expect(component.gridOptions.toolbarOptions.items[1]).toEqual(expect.objectContaining(defaultAddToolbarItem));
  });

  it('should save and load state through user settings for specialized preview grid', () => {
    fixture.detectChanges();

    const savedState = {
      columns: [{ dataField: 'itemDescription', visibleIndex: 0, visible: true, width: 400 }],
    };

    userSettingsState = {
      specializedPreviewGrid: savedState,
    };

    component.gridOptions.stateStoring.customSave({
      ...savedState,
      selectedRowKeys: ['1'],
      pageIndex: 2,
    } as any);

    const loadedState = component.gridOptions.stateStoring.customLoad();

    expect(userSettingsApiStub.updateUserSettings).toHaveBeenCalledWith('specializedPreviewGrid', {
      columns: savedState.columns,
    });
    expect(loadedState).toEqual(savedState);
  });

  it('should apply the ribbon to the first data column after the row selector', () => {
    fixture.detectChanges();
    const setPropertySpy = jest.fn();
    const removePropertySpy = jest.fn();

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: 'itemDescription' },
      component: {
        getVisibleColumns: () => [{ type: 'selection' }, { dataField: 'itemDescription' }, { dataField: 'size' }],
      },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy, removeProperty: removePropertySpy } },
    } as any);

    expect(removePropertySpy).toHaveBeenCalledWith('--category-color');
    expect(setPropertySpy).toHaveBeenCalledWith('--category-color', '#123456');

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: 'rowSelector' },
      component: {
        getVisibleColumns: () => [{ type: 'selection' }, { dataField: 'itemDescription' }, { dataField: 'size' }],
      },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy, removeProperty: removePropertySpy } },
    } as any);

    expect(setPropertySpy).toHaveBeenCalledTimes(1);
  });

  it('should move the ribbon to the next visible data column when the first one after row selector disappears', () => {
    fixture.detectChanges();
    const setPropertySpy = jest.fn();
    const removePropertySpy = jest.fn();

    const firstDataColumn = 'firstDataColumn';
    const secondDataColumn = 'secondDataColumn';

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: firstDataColumn },
      component: {
        getVisibleColumns: () => [
          { type: 'selection' },
          { dataField: firstDataColumn },
          { dataField: secondDataColumn },
        ],
      },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy, removeProperty: removePropertySpy } },
    } as any);

    expect(setPropertySpy).toHaveBeenCalledWith('--category-color', '#123456');

    setPropertySpy.mockClear();

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: secondDataColumn },
      component: {
        getVisibleColumns: () => [{ type: 'selection' }, { dataField: secondDataColumn }],
      },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy, removeProperty: removePropertySpy } },
    } as any);

    expect(removePropertySpy).toHaveBeenCalledWith('--category-color');
    expect(setPropertySpy).toHaveBeenCalledWith('--category-color', '#123456');
  });

  it('should not throw or set ribbon styles when cell element is missing', () => {
    fixture.detectChanges();
    const isRibbonTargetColumnSpy = jest.spyOn(component as any, 'isRibbonTargetColumn');

    expect(() => {
      component.gridOptions.onCellPrepared({
        rowType: 'data',
        column: { dataField: 'itemDescription' },
        data: { categoryColor: '#123456' },
        cellElement: undefined,
      } as any);
    }).not.toThrow();

    expect(isRibbonTargetColumnSpy).not.toHaveBeenCalled();
  });

  it('should load saved state when passing live grid columns into customLoad', () => {
    fixture.detectChanges();

    component.gridOptions.columns.push({ dataField: 'size' } as any);

    userSettingsState = {
      specializedPreviewGrid: {
        columns: [{ dataField: 'itemDescription', visibleIndex: 0, visible: true, width: 400 }],
      },
    };

    const loadedState = component.gridOptions.stateStoring.customLoad();

    expect(loadedState).toEqual(userSettingsState.specializedPreviewGrid);
  });

  it('should skip category color css variable when cell is not the item description data cell or has no color', () => {
    fixture.detectChanges();
    const setPropertySpy = jest.fn();
    const removePropertySpy = jest.fn();

    component.gridOptions.onCellPrepared({
      rowType: 'group',
      column: { dataField: 'itemDescription' },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy, removeProperty: removePropertySpy } },
    } as any);

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: 'size' },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy, removeProperty: removePropertySpy } },
    } as any);

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: 'itemDescription' },
      data: {},
      cellElement: { style: { setProperty: setPropertySpy, removeProperty: removePropertySpy } },
    } as any);

    expect(setPropertySpy).not.toHaveBeenCalled();
  });
});
