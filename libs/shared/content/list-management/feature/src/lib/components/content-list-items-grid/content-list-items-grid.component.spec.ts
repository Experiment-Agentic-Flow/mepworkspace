import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ContentListFacade,
  ContentListItemFacade,
  ContextFacade,
  CustomStoreProviderService,
  ListItemResolverProvider,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList, ContentListItem, ListItemOptions } from '@hcworkspace/shared/content/list-management/model';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { amberCellNotificationOption, MEPGridComponent, RowMove } from '@hcworkspace/shared/user-interface/mep-grid';
import { OperationToastService } from '../../services/operation-toast.service';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import dxDataGrid from 'devextreme/ui/data_grid';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Observable, Subject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ContentListItemsGridComponent } from './content-list-items-grid.component';
import { TooltipProvider } from './tooltip-provider/tooltip-provider';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { RegionService } from '@hcworkspace/shared/utilities/region';

describe('ContentListItemsGridComponent', () => {
  let translationScope = `${featureScopeName}.contentListsGrid`;
  let fixture: ComponentFixture<ContentListItemsGridComponent>;
  let component: ContentListItemsGridComponent;
  let localStorage: { getItem: jest.Mock; setItem: jest.Mock };

  beforeEach(async () => {
    jest.resetAllMocks();
    localStorage = {
      getItem: jest.fn().mockImplementation(() => {
        return JSON.stringify('favorite-lists-content-search-grid-user-state-user_123');
      }),
      setItem: jest.fn(),
    };

    Object.defineProperty(window, 'localStorage', {
      value: localStorage,
      writable: true,
    });

    const listItemResolverProvider = MockService(ListItemResolverProvider);
    const customStoreProviderService = MockService(CustomStoreProviderService);
    const contentListFacade = MockService(ContentListFacade, {
      selectedList: signal(undefined),
    });
    const contentListItemFacade = MockService(ContentListItemFacade, {
      itemCreatedSuccess$: EMPTY,
      itemCreatedFailure$: EMPTY,
      itemUpdatedSuccess$: EMPTY,
      itemUpdatedFailure$: EMPTY,
      itemListIdUpdatedSuccess$: EMPTY,
      itemListIdUpdatedFailure$: EMPTY,
      itemDeletedFailure$: EMPTY,
      itemDeletedSuccess$: EMPTY,
      itemAddedSuccess$: EMPTY,
      itemMovedSuccess$: EMPTY,
    });

    const mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    const applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });

    const contextFacade = MockService(ContextFacade, {
      isSanitizedContentShown: signal(false),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        ContentListItemsGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
      ],
      providers: [
        { provide: ListItemResolverProvider, useFactory: () => listItemResolverProvider },
        {
          provide: ContentListItemFacade,
          useFactory: () => contentListItemFacade,
        },
        {
          provide: ContentListFacade,
          useFactory: () => contentListFacade,
        },
        {
          provide: CustomStoreProviderService,
          useFactory: () => customStoreProviderService,
        },
        {
          provide: MepDialogService,
          useFactory: () => mepDialogService,
        },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
        {
          provide: OperationToastService,
          useValue: MockService(OperationToastService),
        },
        {
          provide: TooltipProvider,
          useValue: MockService(TooltipProvider),
        },
        {
          provide: RegionService,
          useValue: MockService(RegionService),
        },
        {
          provide: ContextFacade,
          useFactory: () => contextFacade,
        },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(ContentListItemsGridComponent, {
        set: {
          providers: [
            {
              provide: CustomStoreProviderService,
              useFactory: () => customStoreProviderService,
            },
          ],
        },
      })
      .compileComponents();
  });

  function initializeComponent(withDetectChanges = true, overrideItemOptions: Partial<ListItemOptions> = {}) {
    const gridApi = { isNewRowActive: signal(false), isRowDirty: signal(false), deactivateReordering: jest.fn() };
    fixture = TestBed.createComponent(ContentListItemsGridComponent);
    component = fixture.componentInstance;
    component.listItemOptions = {
      columnOptions: [
        {
          caption: 'test',
          dataField: 'test',
        },
      ],
      isAddItemEnabled: signal(false),
      isCreateItemEnabled: signal(false),
      isImportLegacyItemsEnabled: signal(false),
      isReorderingEnabled: signal(true),
      ...overrideItemOptions,
      storageKey: 'test-storage-key',
    } as ListItemOptions;
    if (withDetectChanges) fixture.detectChanges();

    component.onGridApiReady(gridApi);
    return gridApi;
  }

  function getMockDxDataGrid() {
    return {
      instance: MockService(dxDataGrid, {
        addRow: jest.fn(),
        cancelEditData: jest.fn(),
        refresh: jest.fn(),
        closeEditCell: jest.fn(),
        deleteRow: jest.fn(),
        getRowIndexByKey: jest.fn(),
        getVisibleRows: jest.fn(),
        selectRows: jest.fn(),
      }),
    } as DxDataGridComponent;
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('Grid datasource', () => {
    it('should set the dataSource to a CustomStore configured with the current listId', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
      let capturedListIdResolver: () => string;
      jest.spyOn(customStoreProviderService, 'createCustomStore').mockImplementation((listIdResolver: () => string) => {
        capturedListIdResolver = listIdResolver;
        return new CustomStore();
      });

      initializeComponent();

      const resolvedListId = capturedListIdResolver();
      expect(customStoreProviderService.createCustomStore).toHaveBeenCalled();
      expect(resolvedListId).toEqual('1234');
      expect(component.gridOptions.dataSource).toBeInstanceOf(CustomStore);
    });

    it('should set the dataSource to a customStore configured', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
      let capturedListIdResolver: () => string;
      jest
        .spyOn(customStoreProviderService, 'createCustomStore')
        .mockImplementation((listIdResolver: () => string, orderBy?: string) => {
          capturedListIdResolver = listIdResolver;
          return new CustomStore();
        });

      initializeComponent(true);

      expect(customStoreProviderService.createCustomStore).toHaveBeenCalledWith(expect.any(Function));
      expect(component.gridOptions.dataSource).toBeInstanceOf(CustomStore);
    });

    [
      { region: 'UK', expected: '£' },
      { region: 'US', expected: '$' },
      { region: 'CA', expected: '$' },
    ].forEach((testCase) => {
      it('should set currency symbol for gridOptions', () => {
        const regionService = TestBed.inject(RegionService);
        const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        jest.spyOn(applicationSettingsApi, 'region').mockReturnValue(testCase.region as Region);
        jest.spyOn(regionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue(testCase.expected);

        initializeComponent();

        expect(regionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalledWith(testCase.region);
        expect(component.gridOptions.currencySymbol).toEqual(testCase.expected);
      });
    });
  });

  describe('No data infographic', () => {
    it('should show an add items image', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      initializeComponent();

      setTimeout(() => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.imageSrc).toEqual(`assets/shared/images/no-items.svg`);
      }, 0);
    });

    it('should have a translated no data infographic title', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      initializeComponent();

      setTimeout(() => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual(`${translationScope}.noItems`);
      }, 0);
    });

    it('should have a translated no data infographic message', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      initializeComponent();

      setTimeout(() => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual(`${translationScope}.noItemsDescription`);
      }, 0);
    });

    it('should be configured to show always when no data is present', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      initializeComponent();

      setTimeout(() => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
      }, 0);
    });

    it('should reference the add buton when adding items is enabled', () => {
      const transloco = TestBed.inject(TranslocoService);
      jest.spyOn(transloco, 'translate');

      initializeComponent(false, {
        isAddItemEnabled: signal(true),
      });
      fixture.detectChanges();

      expect(transloco.translate).toHaveBeenCalledWith('listManagement.contentListsGrid.noItemsDescription', {
        buttonName: 'listManagement.contentListsGrid.toolbar.addItem',
      });
    });

    it('should reference the create buton when creating items is enabled', () => {
      const transloco = TestBed.inject(TranslocoService);
      jest.spyOn(transloco, 'translate');

      initializeComponent(false, {
        isAddItemEnabled: signal(false),
        isCreateItemEnabled: signal(true),
      });
      fixture.detectChanges();

      expect(transloco.translate).toHaveBeenCalledWith('listManagement.contentListsGrid.noItemsDescription', {
        buttonName: 'listManagement.contentListsGrid.toolbar.createItem',
      });
    });
  });

  describe('Grid refresh', () => {
    it('should refresh the entire grid when selectedList is changed', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      const listMock = {
        id: '1234',
      } as ContentList;
      const listSignal = signal(listMock);
      contentListFacade.selectedList = listSignal;

      initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

      listMock.id = '234';
      listSignal.set(listMock);

      setTimeout(() => {
        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      }, 0);
    });

    it('should refresh the grid on itemAddedSuccess', () => {
      const contentListItemFacade = TestBed.inject(ContentListItemFacade);
      const itemAddedSuccessSubject = new Subject<any>();
      contentListItemFacade.itemAddedSuccess$ = itemAddedSuccessSubject;

      initializeComponent();
      component.mepGrid = <any>{
        dxGrid: getMockDxDataGrid(),
      };

      // Act
      itemAddedSuccessSubject.next({});

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should refresh the grid on itemMovedSuccess', () => {
      const contentListItemFacade = TestBed.inject(ContentListItemFacade);
      const itemMovedSuccessSubject = new Subject<any>();
      contentListItemFacade.itemMovedSuccess$ = itemMovedSuccessSubject;

      initializeComponent();
      component.mepGrid = <any>{
        dxGrid: getMockDxDataGrid(),
      };

      // Act
      itemMovedSuccessSubject.next({});

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should refresh the grid on itemListIdUpdatedSuccess', () => {
      const contentListItemFacade = TestBed.inject(ContentListItemFacade);
      const itemListIdUpdatedSuccessSubject = new Subject<any>();
      contentListItemFacade.itemListIdUpdatedSuccess$ = itemListIdUpdatedSuccessSubject;

      initializeComponent();
      component.mepGrid = <any>{
        dxGrid: getMockDxDataGrid(),
      };

      // Act
      itemListIdUpdatedSuccessSubject.next({});

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should only redraw changes after updates and not refresh the entire grid', () => {
      initializeComponent();

      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          repaintChangesOnly: true,
        })
      );
    });
  });

  describe('Add list item', () => {
    const queryAddToolbarItem = () =>
      component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addContentListItem');

    it('should emit openAddListItem event', () => {
      initializeComponent();
      jest.spyOn(component.addItemClicked, 'emit');

      // Act
      const addItemToolbarItem = queryAddToolbarItem();
      addItemToolbarItem.itemClicked('test');

      expect(component.addItemClicked.emit).toHaveBeenCalledWith(true);
    });

    it('should set the tooltip', () => {
      const tooltipProvider = TestBed.inject(TooltipProvider);
      jest.spyOn(tooltipProvider, 'getAddItemTooltip').mockReturnValue('test tooltip');

      initializeComponent();

      const addItemToolbarItem = queryAddToolbarItem();

      expect(addItemToolbarItem.tooltip()).toEqual('test tooltip');
    });

    it('should show add item to list button when the option to add items is enabled', () => {
      initializeComponent(false, {
        isAddItemEnabled: signal(true),
      });
      fixture.detectChanges();

      const addItemToolbarItem = queryAddToolbarItem();

      expect(addItemToolbarItem.isVisible()).toEqual(true);
    });

    it('should hide add item to list button when the option to add items is disabled', () => {
      initializeComponent(false, {
        isAddItemEnabled: signal(false),
      });
      fixture.detectChanges();

      const addItemToolbarItem = queryAddToolbarItem();
      expect(addItemToolbarItem.isVisible()).toEqual(false);
    });

    it('should disable add item when sanitization filter is applied', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);
      initializeComponent(false, {
        isAddItemEnabled: signal(true),
      });
      fixture.detectChanges();

      const addItemToolbarItem = queryAddToolbarItem();
      expect(addItemToolbarItem.isDisabled()).toBeTruthy();
    });

    it('deactivate item reordering', () => {
      var gridApi = initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

      // Act
      const addItemToolbarItem = queryAddToolbarItem();
      addItemToolbarItem.itemClicked('test');

      expect(gridApi.deactivateReordering).toHaveBeenCalled();
    });
  });

  describe('Create list Item', () => {
    describe('Configuration', () => {
      [{ isCreatedItemEnabled: true }, { isCreatedItemEnabled: false }].forEach((testCase) => {
        it('should toggle grid adding based on the create item option', () => {
          initializeComponent(false);
          component.listItemOptions.isCreateItemEnabled = signal(testCase.isCreatedItemEnabled);
          fixture.detectChanges();

          expect(component.gridOptions.editing).toEqual(
            expect.objectContaining({
              allowAdding: testCase.isCreatedItemEnabled,
            })
          );
        });
      });
    });

    describe('Toolbar button', () => {
      const queryCreateToolbarItem = () =>
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'createContentListItem');

      [
        { isCreateItemEnabled: true, isVisible: true },
        { isCreateItemEnabled: false, isVisible: false },
      ].forEach((testCase) => {
        it('should show / hide the create button based on the create item configuration option', () => {
          initializeComponent(false, {
            isCreateItemEnabled: signal(testCase.isCreateItemEnabled),
          });
          fixture.detectChanges();

          const createToolbarItem = queryCreateToolbarItem();

          expect(createToolbarItem).toEqual(expect.objectContaining({ template: 'createAction' }));
          expect(createToolbarItem.isVisible()).toBe(testCase.isVisible);
        });
      });

      [
        { isSeeded: true, isDisabled: true },
        { isSeeded: false, isDisabled: false },
      ].forEach((testCase) => {
        it('should enable / disable the button based on if the selected list is a seed list', () => {
          const contentListFacade = TestBed.inject(ContentListFacade);
          contentListFacade.selectedList = signal({
            isSeeded: testCase.isSeeded,
          } as ContentList);

          initializeComponent();

          const createToolbarItem = queryCreateToolbarItem();

          expect(createToolbarItem).toEqual(expect.objectContaining({ template: 'createAction' }));
          expect(createToolbarItem.isDisabled()).toBe(testCase.isDisabled);
        });
      });

      it('should disable the create button when a new row is being edited', () => {
        initializeComponent();
        const isNewRowActive = signal(false);
        component.onGridApiReady({ isNewRowActive, isRowDirty: signal(false) });

        const createButton = queryCreateToolbarItem();

        // Act
        isNewRowActive.set(true);

        expect(createButton.isDisabled()).toBeTruthy();
      });

      it('should disable create item when sanitization filter is applied', () => {
        const contextFacade = TestBed.inject(ContextFacade);
        contextFacade.isSanitizedContentShown = signal(true);
        initializeComponent(false, {
          isAddItemEnabled: signal(true),
        });
        fixture.detectChanges();

        const createButton = queryCreateToolbarItem();
        expect(createButton.isDisabled()).toBeTruthy();
      });

      it('should re-enable the create button when a new row is no longer being edited', () => {
        initializeComponent();
        const isNewRowActive = signal(true);
        component.onGridApiReady({ isNewRowActive, isRowDirty: signal(false) });

        const createButton = queryCreateToolbarItem();

        // Act
        isNewRowActive.set(false);

        expect(createButton.isDisabled()).toBeFalsy();
      });

      it('should display the button with translated text', () => {
        initializeComponent();
        const createButton = queryCreateToolbarItem();

        expect(createButton.text).toEqual('listManagement.contentListsGrid.toolbar.createItem');
      });

      describe('Tooltips', () => {
        it('should set the tooltip', () => {
          const tooltipProvider = TestBed.inject(TooltipProvider);
          jest.spyOn(tooltipProvider, 'getCreateItemTooltip').mockReturnValue('test tooltip');

          initializeComponent();

          const createButton = queryCreateToolbarItem();

          expect(createButton.tooltip()).toEqual('test tooltip');
        });
      });
    });

    describe('New row', () => {
      it('should add a new row when the create item button is clicked', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'createContentListItem').itemClicked({});

        expect(component.mepGrid.dxGrid.instance.addRow).toHaveBeenCalled();
      });

      it('should populate the new row with default data', async () => {
        const defaultNewItem = {
          description: '',
          source: 'Source',
          sourceIdentifier: '',
          itemProps: { price: 0.0, priceQuantity: 1, laborHours: 0.0, laborQuantity: 1, measureType: 'count' },
        };

        const itemResolverProvider = TestBed.inject(ListItemResolverProvider);
        jest.spyOn(itemResolverProvider, 'getCurrentResolver').mockReturnValue({
          resolveNewItem() {
            return of(defaultNewItem);
          },
        } as any);
        initializeComponent();
        const newRowArgs: { promise: PromiseLike<any> } = { promise: null };
        component.gridOptions.onInitNewRow(newRowArgs as any);
        const newRowData = await newRowArgs.promise;

        expect(newRowData).toEqual(defaultNewItem);
      });

      it('should remove the new row when the selected list changes', () => {
        const contentListFacade = TestBed.inject(ContentListFacade);
        const listMock = {
          id: '1234',
        } as ContentList;
        const listSignal = signal(listMock);
        contentListFacade.selectedList = listSignal;

        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

        listMock.id = '234';
        listSignal.set(listMock);

        setTimeout(() => {
          expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
        }, 0);
      });
    });

    describe('Toasts', () => {
      it('should show success toast when an item has been created successfully', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const createdSuccessSubject = new Subject<any>();
        contentListItemFacade.itemCreatedSuccess$ = createdSuccessSubject;
        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationSuccess');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        createdSuccessSubject.next({});

        // Assert
        expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
      });

      it('should show error toast when an item failed to be created', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const createdFailureSubject = new Subject<any>();
        contentListItemFacade.itemCreatedFailure$ = createdFailureSubject;
        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationFailure');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        createdFailureSubject.next({});

        // Assert
        expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
      });
    });
  });

  describe('Delete list item', () => {
    const queryDeleteToolbarItem = () =>
      component.gridOptions.toolbarOptions.items.find((item) => item.id === 'deleteContentListItem');

    describe('Toolbar button', () => {
      describe('Disabled state', () => {
        it('should be disabled when there is no item selected', () => {
          initializeComponent();

          const deleteToolbarItem = queryDeleteToolbarItem();

          expect(deleteToolbarItem.isDisabled()).toEqual(true);
        });

        it('should be disabled when an item is deselected', () => {
          initializeComponent();
          component.gridOptions.onSelectionChanged({ selectedRowKeys: ['1234'] } as any);

          const deleteToolbarItem = queryDeleteToolbarItem();

          // Act
          component.gridOptions.onSelectionChanged({ selectedRowKeys: [] } as any);

          // Assert
          expect(deleteToolbarItem.isDisabled()).toEqual(true);
        });

        it('should be disabled when the selected item belongs to a readonly list', () => {
          const contentListFacade = TestBed.inject(ContentListFacade);
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initializeComponent();
          component.gridOptions.onSelectionChanged({ selectedRowKeys: ['1234'] } as any);

          const deleteToolbarItem = queryDeleteToolbarItem();

          expect(deleteToolbarItem.isDisabled()).toEqual(true);
        });

        it('should be enabled when the selected item does NOT belong to a readonly list', () => {
          const contentListFacade = TestBed.inject(ContentListFacade);
          contentListFacade.selectedList = signal({ isSeeded: false } as ContentList);
          initializeComponent();
          component.gridOptions.onSelectionChanged({ selectedRowKeys: ['1234'] } as any);

          const deleteToolbarItem = queryDeleteToolbarItem();

          expect(deleteToolbarItem.isDisabled()).toEqual(false);
        });

        it('should be enabled when adding a new row', () => {
          const contentListFacade = TestBed.inject(ContentListFacade);
          contentListFacade.selectedList = signal({ isSeeded: false } as ContentList);
          initializeComponent();
          const isNewRowActive = signal(false);
          component.onGridApiReady({ isNewRowActive, isRowDirty: signal(false) });

          const deleteToolbarItem = queryDeleteToolbarItem();

          // Act
          isNewRowActive.set(true);

          expect(deleteToolbarItem.isDisabled()).toEqual(false);
        });
      });

      describe('Tooltips', () => {
        it('should set the tooltip', () => {
          const tooltipProvider = TestBed.inject(TooltipProvider);
          jest.spyOn(tooltipProvider, 'getDeleteItemTooltip').mockReturnValue('test tooltip');

          initializeComponent();

          const deleteToolbarItem = queryDeleteToolbarItem();

          expect(deleteToolbarItem.tooltip()).toEqual('test tooltip');
        });
      });
    });

    describe('Delete confirmation dialog', () => {
      it('should open the dialog when the delete button is clicked', () => {
        initializeComponent();

        const mepDialogService = TestBed.inject(MepDialogService);
        const confirmationDialogSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: of(false),
        });
        const deleteToolbarItem = queryDeleteToolbarItem();

        // Act
        deleteToolbarItem.itemClicked('test');

        expect(confirmationDialogSpy).toHaveBeenCalled();
        expect(mepDialogService.customDialog).toHaveBeenCalledWith(
          expect.objectContaining({
            title: `${translationScope}.deleteItemDialogTitle`,
            message: `${translationScope}.deleteItemDialogDescription`,
            primaryButtonText: `${translationScope}.deleteItemDialogConfirmButton`,
          } as MEPDialogOptions)
        );
      });

      it('should call dxGrid deleteRow when the dialog is confirmed', () => {
        const mepDialogService = TestBed.inject(MepDialogService);
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: of(true),
        });

        const contentListFacade = TestBed.inject(ContentListFacade);
        contentListFacade.selectedList = signal({
          id: '1234',
          description: 'test1',
        } as ContentList);

        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.getRowIndexByKey = jest.fn().mockReturnValue(0);

        component.gridOptions.onSelectionChanged({ selectedRowKeys: ['4567'] } as any);
        const deleteToolbarItem = queryDeleteToolbarItem();
        deleteToolbarItem.itemClicked({});

        expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(0);
      });

      it('should NOT call dxGrid deleteRow when the dialog is cancelled', () => {
        const mepDialogService = TestBed.inject(MepDialogService);
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: of(false),
        });

        const contentListFacade = TestBed.inject(ContentListFacade);
        contentListFacade.selectedList = signal({
          id: '1234',
          description: 'test1',
        } as ContentList);

        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

        component.gridOptions.onSelectionChanged({ selectedRowKeys: ['4567'] } as any);
        const deleteToolbarItem = queryDeleteToolbarItem();
        deleteToolbarItem.itemClicked({});

        expect(component.mepGrid.dxGrid.instance.deleteRow).not.toHaveBeenCalled();
      });
    });

    describe('Delete new row', () => {
      it('should delete the new row when no changes done on new row', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.onGridApiReady({ isNewRowActive: signal(true), isRowDirty: signal(false) });

        // Act
        const deleteToolbarItem = queryDeleteToolbarItem();
        deleteToolbarItem.itemClicked({});

        expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
      });

      it('should delete the new row when discard button clicked from the discard changes modal', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.onGridApiReady({ isNewRowActive: signal(true), isRowDirty: signal(true) });
        const mepDialogService = TestBed.inject(MepDialogService);
        jest.spyOn(mepDialogService, 'discardChangesConfirmation').mockReturnValue({
          afterClosed$: of(true),
        });

        // Act
        const deleteToolbarItem = queryDeleteToolbarItem();
        deleteToolbarItem.itemClicked({});

        expect(mepDialogService.discardChangesConfirmation).toHaveBeenCalled();
        expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
      });

      it('should focus last focused cell when cancel button clicked from the discard changes modal', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        const gridApi = {
          isNewRowActive: signal(true),
          isRowDirty: signal(true),
          focusLastEditedCell: jest.fn(),
        };
        component.onGridApiReady(gridApi);
        const mepDialogService = TestBed.inject(MepDialogService);
        jest.spyOn(mepDialogService, 'discardChangesConfirmation').mockReturnValue({
          afterClosed$: of(false),
        });

        // Act
        const deleteToolbarItem = queryDeleteToolbarItem();
        deleteToolbarItem.itemClicked({});

        expect(mepDialogService.discardChangesConfirmation).toHaveBeenCalled();
        expect(gridApi.focusLastEditedCell).toHaveBeenCalled();
      });

      it('should not automatically save the new row when the delete button is pressed', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.onGridApiReady({ isNewRowActive: signal(true), isRowDirty: signal(true) });
        const mepDialogService = TestBed.inject(MepDialogService);
        const afterClosedSubject = new Subject<boolean>();
        jest.spyOn(mepDialogService, 'discardChangesConfirmation').mockReturnValue({
          afterClosed$: afterClosedSubject.asObservable(),
        });

        // Act
        const deleteToolbarItem = queryDeleteToolbarItem();
        deleteToolbarItem.itemClicked({});
        const rowInsertingEvent: any = { cancel: false };
        component.gridOptions.onRowInserting(rowInsertingEvent);

        expect(rowInsertingEvent.cancel).toBeTruthy();
      });

      it('should allow new row insert when new row delete is not in progress', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.onGridApiReady({ isNewRowActive: signal(true), isRowDirty: signal(true) });
        const mepDialogService = TestBed.inject(MepDialogService);
        const afterClosedSubject = new Subject<boolean>();
        jest.spyOn(mepDialogService, 'discardChangesConfirmation').mockReturnValue({
          afterClosed$: afterClosedSubject.asObservable(),
        });

        // Act
        const deleteToolbarItem = queryDeleteToolbarItem();
        deleteToolbarItem.itemClicked({});
        afterClosedSubject.next(true);
        const rowInsertingEvent: any = { cancel: false };
        component.gridOptions.onRowInserting(rowInsertingEvent);

        expect(rowInsertingEvent.cancel).toBeFalsy();
      });
    });

    describe('Toasts', () => {
      it('should show success toast when an item has been deleted with success', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const deleteSuccessSubject = new Subject<any>();
        contentListItemFacade.itemDeletedSuccess$ = deleteSuccessSubject;
        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationSuccess');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        deleteSuccessSubject.next({});

        // Assert
        expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
      });

      it('should show error toast when an item failed to be deleted', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const deleteFailureSubject = new Subject<any>();
        contentListItemFacade.itemDeletedFailure$ = deleteFailureSubject;
        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationFailure');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        deleteFailureSubject.next({});

        // Assert
        expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
      });
    });
  });

  describe('Update list Item', () => {
    describe('Configuration', () => {
      [{ isCreatedItemEnabled: true }, { isCreatedItemEnabled: false }].forEach((testCase) => {
        it('should toggle grid editing based on the create item option', () => {
          initializeComponent(false);
          component.listItemOptions.isCreateItemEnabled = signal(testCase.isCreatedItemEnabled);
          fixture.detectChanges();

          expect(component.gridOptions.editing).toEqual(
            expect.objectContaining({
              allowUpdating: testCase.isCreatedItemEnabled,
            })
          );
        });

        it('should enable cell editing', () => {
          initializeComponent();

          expect(component.gridOptions.editing).toEqual(
            expect.objectContaining({
              mode: 'cell',
            })
          );
        });
      });
    });

    describe('Toasts', () => {
      it('should show success toast when an item has been updated with success', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const updateSuccessSubject = new Subject<any>();
        contentListItemFacade.itemUpdatedSuccess$ = updateSuccessSubject;

        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationSuccess');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        updateSuccessSubject.next({});

        // Assert
        expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
      });

      it('should show error toast when an item failed to be updated', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const updateFailureSubject = new Subject<any>();
        contentListItemFacade.itemUpdatedFailure$ = updateFailureSubject;

        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationFailure');
        initializeComponent();

        // Act
        updateFailureSubject.next({ itemId: 'item-id' });

        // Assert
        expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
      });

      it('should show success toast when an item list id has been updated with success', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const updateSuccessSubject = new Subject<any>();
        contentListItemFacade.itemListIdUpdatedSuccess$ = updateSuccessSubject;

        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationSuccess');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        updateSuccessSubject.next({});

        // Assert
        expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
      });

      it('should show error toast when an item list id failed to be updated', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const updateFailureSubject = new Subject<any>();
        contentListItemFacade.itemListIdUpdatedFailure$ = updateFailureSubject;

        const toastService = TestBed.inject(OperationToastService);
        jest.spyOn(toastService, 'toastOnOperationFailure');
        initializeComponent();

        // Act
        updateFailureSubject.next({});

        // Assert
        expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
      });
    });
  });

  describe('Clear sanitized filter', () => {
    const queryClearSanitizedFilterToolbarItem = () =>
      component.gridOptions.toolbarOptions.items.find((item) => item.id === 'clearSanitizedFilter');

    describe('Toolbar button', () => {
      it('should show the clear sanitized filter button when the sanitized filter is applied', () => {
        const contextFacade = TestBed.inject(ContextFacade);
        contextFacade.isSanitizedContentShown = signal(true);
        initializeComponent();

        const clearSanitizedFilterToolbarItem = queryClearSanitizedFilterToolbarItem();

        expect(clearSanitizedFilterToolbarItem.isVisible()).toEqual(true);
      });

      it('should hide the clear sanitized filter button when the sanitized filter is not applied', () => {
        const contextFacade = TestBed.inject(ContextFacade);
        contextFacade.isSanitizedContentShown = signal(false);
        initializeComponent();

        const clearSanitizedFilterToolbarItem = queryClearSanitizedFilterToolbarItem();

        expect(clearSanitizedFilterToolbarItem.isVisible()).toEqual(false);
      });
    });
  });

  describe('Grid view', () => {
    const mepGridElementQuery = () => {
      return fixture.debugElement.query(By.css('#itemsGrid')).nativeElement as HTMLElement;
    };
    it('should show a "compact" view when editing of list items is enabled', () => {
      initializeComponent(false);
      component.selectedListId.set('listId');
      component.listItemOptions.isCreateItemEnabled = signal(true);
      fixture.detectChanges();
      const mepGridElement = mepGridElementQuery();

      expect(mepGridElement.className).toEqual('mep-grid mep-grid-compact');
    });

    it('should show a "list" view when editing of list items is disabled', () => {
      initializeComponent(false);
      component.selectedListId.set('listId');
      component.listItemOptions.isCreateItemEnabled = signal(false);
      fixture.detectChanges();
      const mepGridElement = mepGridElementQuery();

      expect(mepGridElement.className).toEqual('mep-grid mep-grid-list');
    });

    it('should disable the devextreme native error row', () => {
      initializeComponent();

      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          errorRowEnabled: false,
        })
      );
    });

    it('should configure rowDragging with defaults for list item movement', () => {
      initializeComponent();

      expect(component.gridOptions.rowDragging).toEqual(
        expect.objectContaining({
          group: 'none',
          allowDropInsideItem: false,
          allowReordering: false,
          showDragIcons: false,
          scrollSpeed: 60,
          container: '#contentListGridContainer',
          boundary: '#contentListSplitContainer',
        })
      );
    });
  });

  describe('Show Sanitized Items', () => {
    it('should show sanitized items', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);

      initializeComponent();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent));
      expect(mepGrid).not.toBeNull();
    });
  });

  describe('Component can deactivate', () => {
    it('should allow deactivation when list items grid is not ready', () => {
      initializeComponent();

      const canDeactivate = component.listItemOptions.canComponentDeactivate() as boolean;

      expect(canDeactivate).toBeTruthy();
    });

    it('should allow deactivation when list not selected', () => {
      initializeComponent();
      component.mepGrid = { dxGrid: null } as any;
      component.onGridApiReady({ isNewRowActive: signal(false), isRowDirty: signal(false) });

      const canDeactivate = component.listItemOptions.canComponentDeactivate() as boolean;

      expect(canDeactivate).toBeTruthy();
    });

    it('should allow deactivation when list items grid row is not new', () => {
      initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      component.onGridApiReady({ isNewRowActive: signal(false), isRowDirty: signal(false) });

      const canDeactivate = component.listItemOptions.canComponentDeactivate() as boolean;

      expect(canDeactivate).toBeTruthy();
    });

    it('should allow deactivation when list items grid new row has no changes', () => {
      initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      component.onGridApiReady({ isNewRowActive: signal(true), isRowDirty: signal(false) });

      const canDeactivate = component.listItemOptions.canComponentDeactivate() as boolean;

      expect(canDeactivate).toBeTruthy();
    });

    it('should allow deactivation when list items grid new row has valid data', () => {
      initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      component.onGridApiReady({
        isNewRowActive: signal(true),
        isRowDirty: signal(true),
        isRowValid: signal(true),
      });

      const canDeactivate = component.listItemOptions.canComponentDeactivate() as boolean;

      expect(canDeactivate).toBeTruthy();
    });

    it('should allow deactivation when confirm button clicked on discard changes modal', () => {
      initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      component.onGridApiReady({
        isNewRowActive: signal(true),
        isRowDirty: signal(true),
        isRowValid: signal(false),
      });
      const mepDialogService = TestBed.inject(MepDialogService);
      const afterClosedSubject = new Subject<boolean>();
      jest.spyOn(mepDialogService, 'discardChangesConfirmation').mockReturnValue({
        afterClosed$: afterClosedSubject.asObservable(),
      });

      const emits = [];
      (component.listItemOptions.canComponentDeactivate() as Observable<boolean>).subscribe((canDeactivate) =>
        emits.push(canDeactivate)
      );
      afterClosedSubject.next(true);

      expect(mepDialogService.discardChangesConfirmation).toHaveBeenCalled();
      expect(emits[0]).toBeTruthy();
    });

    it('should focus last edited cell when cancel button clicked on discard changes modal', () => {
      initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      const gridApi = {
        isNewRowActive: signal(true),
        isRowDirty: signal(true),
        isRowValid: signal(false),
        focusLastEditedCell: jest.fn(),
      };
      component.onGridApiReady(gridApi);
      const mepDialogService = TestBed.inject(MepDialogService);
      const afterClosedSubject = new Subject<boolean>();
      jest.spyOn(mepDialogService, 'discardChangesConfirmation').mockReturnValue({
        afterClosed$: afterClosedSubject.asObservable(),
      });

      const emits = [];
      (component.listItemOptions.canComponentDeactivate() as Observable<boolean>).subscribe((canDeactivate) =>
        emits.push(canDeactivate)
      );
      afterClosedSubject.next(false);

      expect(mepDialogService.discardChangesConfirmation).toHaveBeenCalled();
      expect(gridApi.focusLastEditedCell).toHaveBeenCalled();
    });
  });

  describe('itemEditingChanged', () => {
    it('should emit true when a new row is active', () => {
      const gridApi = initializeComponent();

      const editingChanges = [];
      component.itemEditingChanged.subscribe((value) => editingChanges.push(value));

      gridApi.isNewRowActive.set(true);
      fixture.detectChanges();

      expect(editingChanges).toEqual([true]);
    });

    it('should emit false when a new row is no longer active', () => {
      const gridApi = initializeComponent();
      const editingChanges = [];
      component.itemEditingChanged.subscribe((value) => editingChanges.push(value));

      gridApi.isNewRowActive.set(true);
      fixture.detectChanges();

      gridApi.isNewRowActive.set(false);
      fixture.detectChanges();

      expect(editingChanges).toEqual([true, false]);
    });

    it('should emit true when an item is being changed', () => {
      const gridApi = initializeComponent();
      const editingChanges = [];
      component.itemEditingChanged.subscribe((value) => editingChanges.push(value));

      gridApi.isRowDirty.set(true);
      fixture.detectChanges();

      expect(editingChanges).toEqual([true]);
    });

    it('should emit false when an item is no longer being changed', () => {
      const gridApi = initializeComponent();
      const editingChanges = [];
      component.itemEditingChanged.subscribe((value) => editingChanges.push(value));

      gridApi.isRowDirty.set(true);
      fixture.detectChanges();

      gridApi.isRowDirty.set(false);
      fixture.detectChanges();

      expect(editingChanges).toEqual([true, false]);
    });
  });

  describe('Item moved', () => {
    it('should move an item at the specified position', () => {
      const contentListItemFacade = TestBed.inject(ContentListItemFacade);
      jest.spyOn(contentListItemFacade, 'moveListItem');

      initializeComponent(false);

      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

      // Act
      const rowMoved = {
        lowerBoundKey: 'B',
        upperBoundKey: 'C',
        itemToMove: { id: 'A' } as ContentListItem,
      } as RowMove;
      component.onRowMoved(rowMoved);
      fixture.detectChanges();

      // Assert
      expect(contentListItemFacade.moveListItem).toHaveBeenCalledWith(rowMoved.itemToMove.id, 'B', 'C');
    });

    it('should select the moved row', () => {
      initializeComponent(true);

      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

      // Act
      const rowMoved = {
        lowerBoundKey: 'B',
        upperBoundKey: 'C',
        itemToMove: { id: 'A' } as ContentListItem,
      } as RowMove;
      component.onRowMoved(rowMoved);

      // Assert
      expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith([rowMoved.itemToMove.id], false);
    });
  });

  describe('Highlight sanitized data', () => {
    beforeEach(() => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);
    });
    it('should show an amber notification with tooltip when sanitized data exists for the current field', () => {
      initializeComponent();
      var cellInfo = { data: { sanitizedProps: { propA: 'santized' } }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification.visible).toBeTruthy();
      expect(notification.iconImageUrl).toEqual(amberCellNotificationOption().iconImageUrl);
      expect(notification.tooltip).toEqual('listManagement.contentListsGrid.sanitizedTooltip');
    });

    it('should NOT show an amber notification with tooltip when sanitized data does not exists for the current field', () => {
      initializeComponent();
      var cellInfo = { data: { sanitizedProps: { propB: 'santized' } }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification).toBeUndefined();
    });

    it('should NOT show an amber notification when sanitized data does not exist', () => {
      initializeComponent();
      var cellInfo = { data: { sanitizedProps: null }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification).toBeUndefined();
    });

    it('should NOT show an amber notification when the sanitized data has been cleared due to editing', () => {
      initializeComponent();
      var cellInfo = { data: { sanitizedProps: { propA: null } }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification).toBeUndefined();
    });
  });

  describe('Clear sanitized filter', () => {
    it('should clear the sanitized filter when the clear sanitized filter button is clicked', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      jest.spyOn(contextFacade, 'clearSanitizedView');
      initializeComponent();

      component.clearFilter();

      expect(contextFacade.clearSanitizedView).toHaveBeenCalled();
    });
  });

  describe('Reorder Items', () => {
    [true, false].forEach((isReorderingEnabled) => {
      it(`should ${isReorderingEnabled ? '' : 'not'} show the reorder button when the option to reorder items is ${isReorderingEnabled ? '' : 'not'} enabled`, () => {
        initializeComponent(false, {
          isReorderingEnabled: signal(isReorderingEnabled),
        });
        fixture.detectChanges();

        expect(component.gridOptions.toolbarOptions.reorderItems.isVisible()).toEqual(isReorderingEnabled);
      });
    });

    it('should set the reorder button disabled when sanitize content is shown', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);
      initializeComponent(false);
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.reorderItems.isDisabled()).toBeTruthy();
    });

    it('should set the reorder button disabled when selected list is seeded', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
      initializeComponent(false);
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.reorderItems.isDisabled()).toBeTruthy();
    });

    it('should set the reorder button enabled when sanitize content is not shown', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(false);
      initializeComponent(false);
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.reorderItems.isDisabled()).toBeFalsy();
    });

    it('should set the reorder button tooltip', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      initializeComponent(false);
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.reorderItems.disabledText()).toEqual(
        'listManagement.contentListsGrid.toolbar.reorderDisabledTooltip'
      );
    });

    it('should set the reorder button disable tooltip when selected list is seeded', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      initializeComponent(false);
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.reorderItems.disabledText()).toEqual(
        'listManagement.contentListsGrid.toolbar.reorderDisabledReadonlyListTooltip'
      );
    });
  });

  describe('stateStoring', () => {
    it('should have state storing configured', fakeAsync(() => {
      initializeComponent();

      expect(component.gridOptions.stateStoring.enabled).toBeTruthy();
      expect(component.gridOptions.stateStoring.type).toBe('custom');
      expect(component.gridOptions.stateStoring.customSave).toBeDefined();
      expect(component.gridOptions.stateStoring.customLoad).toBeDefined();
    }));

    it('should load grid state from local storage', () => {
      const spy = jest.spyOn(localStorage, 'getItem');
      initializeComponent();

      component.gridOptions.stateStoring.customLoad();

      expect(spy).toHaveBeenCalledWith('test-storage-key');
    });

    it('should call local storage for saving grid state with specific key and empty selected row keys', () => {
      const spy = jest.spyOn(localStorage, 'setItem');
      const gridState = { columns: [{ dataField: 'column1' }], selectedRowKeys: ['row1', 'row2'] };
      initializeComponent();

      component.gridOptions.stateStoring.customSave(gridState);

      expect(spy).toHaveBeenCalledWith(
        'test-storage-key',
        JSON.stringify({ columns: [{ dataField: 'column1' }], selectedRowKeys: [] })
      );
    });

    it('should remove pageIndex from loaded state', () => {
      const mockState = {
        columns: [{ dataField: 'column1' }],
        selectedRowKeys: ['row1'],
        pageIndex: 2,
      };

      localStorage.getItem.mockImplementation(() => {
        return JSON.stringify(mockState);
      });

      initializeComponent();

      const customLoadFn = component.gridOptions.stateStoring.customLoad;
      const loadedState = customLoadFn() as any;

      expect(localStorage.getItem).toHaveBeenCalledWith('test-storage-key');
      expect(loadedState).toBeDefined();
      expect(loadedState.columns).toBeDefined();
      expect(loadedState.selectedRowKeys).toBeDefined();
      expect(loadedState.pageIndex).toBeUndefined();
    });
  });

  describe('onEditorPreparing handler', () => {
    it('should remove leading spaces and trailing spaces in text box editors', () => {
      initializeComponent();

      const mockValueChangeHandler = jest.fn();
      const editorArgs = {
        parentType: 'dataRow',
        editorName: 'dxTextBox',
        editorOptions: {
          onValueChanged: mockValueChangeHandler,
        },
      };

      component.gridOptions.onEditorPreparing(editorArgs as any);

      const valueChangedArgs = { value: '  test value  ' };
      editorArgs.editorOptions.onValueChanged(valueChangedArgs);

      expect(valueChangedArgs.value).toBe('test value');
      expect(mockValueChangeHandler).toHaveBeenCalledWith(valueChangedArgs);
    });

    it('should not modify non-string values', () => {
      initializeComponent();

      const mockValueChangeHandler = jest.fn();
      const editorArgs = {
        parentType: 'dataRow',
        editorName: 'dxTextBox',
        editorOptions: {
          onValueChanged: mockValueChangeHandler,
        },
      };

      component.gridOptions.onEditorPreparing(editorArgs as any);

      const valueChangedArgs = { value: 123 };
      editorArgs.editorOptions.onValueChanged(valueChangedArgs);

      expect(valueChangedArgs.value).toBe(123);
    });

    it('should not modify editors that are not text boxes', () => {
      initializeComponent();

      const mockValueChangeHandler = jest.fn();
      const editorArgs = {
        parentType: 'dataRow',
        editorName: 'dxNumberBox',
        editorOptions: {
          onValueChanged: mockValueChangeHandler,
        },
      };

      const originalOnValueChanged = editorArgs.editorOptions.onValueChanged;
      component.gridOptions.onEditorPreparing(editorArgs as any);

      expect(editorArgs.editorOptions.onValueChanged).toBe(originalOnValueChanged);
    });

    it('should not modify editors that are not in data rows', () => {
      initializeComponent();

      const mockValueChangeHandler = jest.fn();
      const editorArgs = {
        parentType: 'filterRow',
        editorName: 'dxTextBox',
        editorOptions: {
          onValueChanged: mockValueChangeHandler,
        },
      };

      const originalOnValueChanged = editorArgs.editorOptions.onValueChanged;
      component.gridOptions.onEditorPreparing(editorArgs as any);

      expect(editorArgs.editorOptions.onValueChanged).toBe(originalOnValueChanged);
    });
  });
});
