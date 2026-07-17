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
import {
  PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS,
  PREVIEW_SPECIALIZED_ASSEMBLY_STEP_ORDER_BY_CATEGORY,
  PREVIEW_SPECIALIZED_ASSEMBLY_UNKNOWN_STEP_ORDER,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { featureScopeName } from '../../transloco.scope';

describe('ItemPreviewGridComponent', () => {
  let component: ItemPreviewGridComponent;
  let fixture: ComponentFixture<ItemPreviewGridComponent>;
  let getGridOptions: jest.Mock;
  let gridOptionsStub: any;
  let assemblyFacadeStub: { previewAssemblyItems: ReturnType<typeof signal> };
  let coreTakeoffApiStub: { activeTakeoff: ReturnType<typeof signal> };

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
        stepOrder: PREVIEW_SPECIALIZED_ASSEMBLY_STEP_ORDER_BY_CATEGORY[AssemblyCategory.SpecializedBase],
      }),
      expect.objectContaining({
        assemblyItemId: 'item-accessories',
        groupHeaderLabel: `${featureScopeName}.specializedTakeoffPanel.accessoriesTitle`,
        categoryColor: PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedAccessories],
        stepOrder: PREVIEW_SPECIALIZED_ASSEMBLY_STEP_ORDER_BY_CATEGORY[AssemblyCategory.SpecializedAccessories],
      }),
      expect.objectContaining({
        assemblyItemId: 'item-wiring',
        groupHeaderLabel: `${featureScopeName}.specializedTakeoffPanel.wiringTitle`,
        categoryColor: PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedWiring],
        stepOrder: PREVIEW_SPECIALIZED_ASSEMBLY_STEP_ORDER_BY_CATEGORY[AssemblyCategory.SpecializedWiring],
      }),
      expect.objectContaining({
        assemblyItemId: 'item-unknown',
        groupHeaderLabel: 'Unknown item',
        categoryColor: 'transparent',
        stepOrder: PREVIEW_SPECIALIZED_ASSEMBLY_UNKNOWN_STEP_ORDER,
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
    expect(component.gridOptions.allowColumnReordering).toBe(false);
    expect(component.gridOptions.noDataText).toBe('assembliesTakeoffFeature.assemblyItems.noItems');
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
    expect(component.gridOptions.toolbarOptions.items[0]).toEqual(expect.objectContaining(defaultDeleteToolbarItem));
    expect(component.gridOptions.toolbarOptions.items[1]).toEqual(expect.objectContaining(defaultAddToolbarItem));
  });

  it('should set category color css variable for itemDescription data cells', () => {
    fixture.detectChanges();
    const setPropertySpy = jest.fn();

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: 'itemDescription' },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy } },
    } as any);

    expect(setPropertySpy).toHaveBeenCalledWith('--category-color', '#123456');
  });

  it('should skip category color css variable when cell is not the item description data cell or has no color', () => {
    fixture.detectChanges();
    const setPropertySpy = jest.fn();

    component.gridOptions.onCellPrepared({
      rowType: 'group',
      column: { dataField: 'itemDescription' },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy } },
    } as any);

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: 'size' },
      data: { categoryColor: '#123456' },
      cellElement: { style: { setProperty: setPropertySpy } },
    } as any);

    component.gridOptions.onCellPrepared({
      rowType: 'data',
      column: { dataField: 'itemDescription' },
      data: {},
      cellElement: { style: { setProperty: setPropertySpy } },
    } as any);

    expect(setPropertySpy).not.toHaveBeenCalled();
  });
});
