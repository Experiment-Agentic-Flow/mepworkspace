import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemPreviewGridComponent } from './item-preview-grid.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ItemPreviewGridConfig } from './configuration/item-preview-grid.config';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockModule } from 'ng-mocks';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { signal } from '@angular/core';

describe('ItemPreviewGridComponent', () => {
  let component: ItemPreviewGridComponent;
  let fixture: ComponentFixture<ItemPreviewGridComponent>;
  let getGridOptions: jest.Mock;
  let gridOptionsStub: any;
  let assemblyFacadeStub: { previewAssemblyItems: ReturnType<typeof signal> };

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
      providers: [{ provide: AssemblyFacade, useValue: assemblyFacadeStub }],
    })
      .overrideComponent(ItemPreviewGridComponent, {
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

  it('should bind dataSource from previewAssemblyItems signal', () => {
    const previewItems = [{ assemblyItemId: 'item-1' } as any];
    assemblyFacadeStub.previewAssemblyItems.set(previewItems);

    fixture.detectChanges();

    expect(component.gridOptions.dataSource).toEqual(previewItems);
  });

  it('should configure grid behavior and toolbar options on init', () => {
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toBe('cell');
    expect(component.gridOptions.editing.refreshMode).toBe('repaint');
    expect(component.gridOptions.scrolling.showScrollbar).toBe('onHover');
    expect(component.gridOptions.selection.showRowSelector).toBe(true);
    expect(component.gridOptions.repaintChangesOnly).toBe(true);
    expect(component.gridOptions.showColumnHeaderTooltips).toBe(true);
    expect(component.gridOptions.allowColumnReordering).toBe(false);
    expect(component.gridOptions.noDataText).toBe('assembliesTakeoffFeature.assemblyItems.noItems');
    expect(component.gridOptions.toolbarOptions.visible).toBe(true);
    expect(component.gridOptions.toolbarOptions.elementAttr).toEqual({
      id: 'assemblyItemsGridToolbar',
      class: 'mep-toolbar-compact',
    });
    expect(component.gridOptions.toolbarOptions.items[0]).toEqual(expect.objectContaining(defaultDeleteToolbarItem));
    expect(component.gridOptions.toolbarOptions.items[1]).toEqual(expect.objectContaining(defaultAddToolbarItem));
  });
});
