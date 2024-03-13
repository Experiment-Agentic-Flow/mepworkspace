import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ContentListGridFacade,
  ContentListItemFacade,
  CustomStoreProviderService,
  ListItemResolverProvider,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import dxDataGrid from 'devextreme/ui/data_grid';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ContentListItemsGridComponent } from './content-list-items-grid.component';

describe('ContentListItemsGridComponent', () => {
  let translationScope = `${featureScopeName}.contentListsGrid`;
  let fixture: ComponentFixture<ContentListItemsGridComponent>;
  let component: ContentListItemsGridComponent;

  beforeEach(async () => {
    const listItemResolverProvider = MockService(ListItemResolverProvider);
    const customStoreProviderService = MockService(CustomStoreProviderService);
    const contentListGridFacade = MockService(ContentListGridFacade, {
      selectedList$: new Subject<ContentList>(),
      itemDeletedFailure$: EMPTY,
      itemDeletedSuccess$: EMPTY,
    });
    const contentListItemFacade = MockService(ContentListItemFacade, {
      itemCreatedSuccess$: EMPTY,
      itemCreatedFailure$: EMPTY,
    });

    const mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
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
          provide: ContentListGridFacade,
          useFactory: () => contentListGridFacade,
        },
        {
          provide: CustomStoreProviderService,
          useFactory: () => customStoreProviderService,
        },
        {
          provide: MepDialogService,
          useFactory: () => mepDialogService,
        },
        {
          provide: MepToastService,
          useValue: MockService(MepToastService),
        },
      ],
    })
      .overrideComponent(ContentListItemsGridComponent, {
        set: {
          providers: [
            {
              provide: ContentListGridFacade,
              useFactory: () => contentListGridFacade,
            },
            {
              provide: CustomStoreProviderService,
              useFactory: () => customStoreProviderService,
            },
          ],
        },
      })
      .compileComponents();
  });

  function initializeComponent(withDetectChanges = true) {
    fixture = TestBed.createComponent(ContentListItemsGridComponent);
    component = fixture.componentInstance;
    component.columnOptions = [
      {
        caption: 'test',
        dataField: 'test',
      },
    ];
    if (withDetectChanges) fixture.detectChanges();
  }

  function getMockDxDataGrid() {
    return {
      instance: MockService(dxDataGrid, {
        addRow: jest.fn(),
        cancelEditData: jest.fn(),
        refresh: jest.fn(),
      }),
    } as DxDataGridComponent;
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('gridOptions configuration', () => {
    describe('noDataInfographic', () => {
      it('should set a translate no data infographic title', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        initializeComponent();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual(`${translationScope}.noItems`);
      });

      it('should set a translate no data infographic message', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        initializeComponent();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual(
          `${translationScope}.noItemsDescription`
        );
      });

      it('should configure no data infographic to show always', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        initializeComponent();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
      });
    });

    it('should configure the ToolBar on the Grid', () => {
      initializeComponent();

      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        expect.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        expect.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    it('should set the dataSource to a CustomStore configured with the current listId', () => {
      const contentListGridFacade = TestBed.inject(ContentListGridFacade);
      contentListGridFacade.selectedList$ = of({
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
  });

  describe('Grid refresh', () => {
    it('should refresh the entire grid when selectedList is changed', () => {
      const contentListGridFacade = TestBed.inject(ContentListGridFacade);
      const listMock = {
        id: '1234',
      } as ContentList;
      const listSubject = new BehaviorSubject(listMock);
      contentListGridFacade.selectedList$ = listSubject.asObservable();

      initializeComponent();
      component.mepGrid.dxGrid = getMockDxDataGrid();

      listMock.id = '234';
      listSubject.next(listMock);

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

  describe('Toolbar Item', () => {
    describe('deleteContentListItem', () => {
      describe('when disabled', () => {});
    });

    describe('addContentListItem', () => {
      it('should emit openAddListItem event', () => {
        initializeComponent();
        jest.spyOn(component.addItemClicked, 'emit');
        component.gridOptions.toolbarOptions.items[1].itemClicked('test');

        expect(component.addItemClicked.emit).toHaveBeenCalledWith(true);
      });

      it('should set the tooltip text to the correct translation when disabled', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
          isSeeded: true,
        } as ContentList);

        initializeComponent();

        const emits = [];
        component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([`${translationScope}.toolbar.itemReadonlyTooltip`]);
      });

      it('should set the tooltip text to the correct translation when enabled', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
          isSeeded: false,
        } as ContentList);

        initializeComponent();

        const emits = [];
        component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([`${translationScope}.toolbar.addItem`]);
      });
    });
  });

  describe('Add list item', () => {
    it('should show add item to list button when the option to add items is enabled', () => {
      fixture = TestBed.createComponent(ContentListItemsGridComponent);
      component = fixture.componentInstance;
      component.columnOptions = [
        {
          caption: 'test',
          dataField: 'test',
        },
      ];
      component.isAddItemToListEnabled = true;
      fixture.detectChanges();

      const emits = [];
      component.gridOptions.toolbarOptions.items[1].hideItem$.subscribe((value) => emits.push(value));

      expect(emits[0]).toBeFalsy();
    });

    it('should hide add item to list button when the option to add items is disabled', () => {
      fixture = TestBed.createComponent(ContentListItemsGridComponent);
      component = fixture.componentInstance;
      component.columnOptions = [
        {
          caption: 'test',
          dataField: 'test',
        },
      ];
      component.isAddItemToListEnabled = false;
      fixture.detectChanges();

      const emits = [];
      component.gridOptions.toolbarOptions.items[1].hideItem$.subscribe((value) => emits.push(value));

      expect(emits[0]).toBeTruthy();
    });

    it('should refresh the grid when isAddListItemOpen is false', () => {
      initializeComponent();

      component.mepGrid = <any>{
        dxGrid: getMockDxDataGrid(),
      };

      component.isAddListItemOpen = false;
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });
  });

  describe('Create list Item', () => {
    describe('Toolbar button', () => {
      const queryCreateToolbarButton = () =>
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'createContentListItem');

      [
        { isCreateItemEnabled: true, isHidden: false },
        { isCreateItemEnabled: false, isHidden: true },
      ].forEach((testCase) => {
        it('should show / hide the create button based on the create item configuration option', () => {
          initializeComponent(false);
          component.isCreateItemEnabled = testCase.isCreateItemEnabled;
          fixture.detectChanges();

          const createButton = queryCreateToolbarButton();
          let isButtonHidden;
          createButton.hideItem$.subscribe((isHidden) => {
            isButtonHidden = isHidden;
          });

          expect(createButton).toEqual(expect.objectContaining({ template: 'createAction' }));
          expect(isButtonHidden).toBe(testCase.isHidden);
        });
      });

      [
        { isSeeded: true, isDisabled: true },
        { isSeeded: false, isDisabled: false },
      ].forEach((testCase) => {
        it('should enable / disable the button based on if the selected list is a seed list', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({
            isSeeded: testCase.isSeeded,
          } as ContentList);

          initializeComponent();

          const createButton = queryCreateToolbarButton();
          let isButtonDisabled;
          createButton.disableItem$.subscribe((isDisabled) => {
            isButtonDisabled = isDisabled;
          });

          expect(createButton).toEqual(expect.objectContaining({ template: 'createAction' }));
          expect(isButtonDisabled).toBe(testCase.isDisabled);
        });
      });

      it('should disable the create button when a new row is being edited', () => {
        initializeComponent();

        const createButton = queryCreateToolbarButton();
        let isButtonDisabled;
        createButton.disableItem$.subscribe((isDisabled) => {
          isButtonDisabled = isDisabled;
        });

        // Adding
        component.gridOptions.onInitNewRow({} as any);

        expect(isButtonDisabled).toBeTruthy();
      });

      it('should re-enable the create button when a new row is cancelled', () => {
        initializeComponent();

        const createButton = queryCreateToolbarButton();
        let isButtonDisabled;
        createButton.disableItem$.subscribe((isDisabled) => {
          isButtonDisabled = isDisabled;
        });

        // Adding
        component.gridOptions.onInitNewRow({} as any);
        component.gridOptions.onEditCanceled({ changes: [{ type: 'insert' }] } as any);

        expect(isButtonDisabled).toBeFalsy();
      });

      it('should re-enable the create button when a new row is saved', () => {
        initializeComponent();

        const createButton = queryCreateToolbarButton();
        let isButtonDisabled;
        createButton.disableItem$.subscribe((isDisabled) => {
          isButtonDisabled = isDisabled;
        });

        // Adding
        component.gridOptions.onInitNewRow({} as any);
        component.gridOptions.onSaved({ changes: [{ type: 'insert' }] } as any);

        expect(isButtonDisabled).toBeFalsy();
      });

      it('should display the button with translated text', () => {
        initializeComponent();
        const createButton = queryCreateToolbarButton();

        expect(createButton.text).toEqual('listManagement.contentListsGrid.toolbar.createItem');
      });

      describe('Tooltips', () => {
        it('should display a readonly tooltip when the the button is disabled due to a seed list being selected', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({ isSeeded: true } as ContentList);

          initializeComponent();

          let actualToolTipText;
          const createButton = queryCreateToolbarButton();
          createButton.tooltipText$.subscribe((tooltipText) => (actualToolTipText = tooltipText));

          expect(actualToolTipText).toEqual('listManagement.contentListsGrid.toolbar.itemReadonlyTooltip');
        });

        it('should display a default tooltip when the the button is enabled', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({ isSeeded: false } as ContentList);

          initializeComponent();

          let actualToolTipText;
          const createButton = queryCreateToolbarButton();
          createButton.tooltipText$.subscribe((tooltipText) => (actualToolTipText = tooltipText));

          expect(actualToolTipText).toEqual('listManagement.contentListsGrid.toolbar.createItem');
        });

        it('should display a disabled tooltip when the user is creating a new item already', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({ isSeeded: false } as ContentList);

          initializeComponent();
          component.gridOptions.onInitNewRow({} as any);

          let actualToolTipText;
          const createButton = queryCreateToolbarButton();
          createButton.tooltipText$.subscribe((tooltipText) => (actualToolTipText = tooltipText));

          expect(actualToolTipText).toEqual('listManagement.contentListsGrid.toolbar.creatingItemTooltip');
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
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        const listMock = {
          id: '1234',
        } as ContentList;
        const listSubject = new BehaviorSubject(listMock);
        contentListGridFacade.selectedList$ = listSubject.asObservable();

        initializeComponent();
        component.mepGrid.dxGrid = getMockDxDataGrid();

        listMock.id = '234';
        listSubject.next(listMock);

        expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
      });
    });

    describe('Toasts', () => {
      it('should show success toast when an item has been created successfully', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const createdSuccessSubject = new Subject<any>();
        contentListItemFacade.itemCreatedSuccess$ = createdSuccessSubject;
        const toastService = TestBed.inject(MepToastService);
        jest.spyOn(toastService, 'success');
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        createdSuccessSubject.next({});

        // Assert
        expect(toastService.success).toHaveBeenCalledWith(`${translationScope}.itemCreatedSuccess`);
      });

      it('should show error toast when an item failed to be created', () => {
        const contentListItemFacade = TestBed.inject(ContentListItemFacade);
        const createdFailureSubject = new Subject<any>();
        contentListItemFacade.itemCreatedFailure$ = createdFailureSubject;
        const toastService = TestBed.inject(MepToastService);
        jest.spyOn(toastService, 'error');
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        createdFailureSubject.next({});

        // Assert
        expect(toastService.error).toHaveBeenCalledWith(`${translationScope}.itemCreatedFailure`);
      });
    });
  });

  describe('Delete list item', () => {
    const deleteButtonId = 'deleteContentListItem';
    describe('Toolbar button', () => {
      it('should be disabled when there is no item is selected', () => {
        initializeComponent();

        const emits = [];
        component.gridOptions.toolbarOptions.items
          .find((item) => item.id === deleteButtonId)
          .disableItem$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([true]);
      });

      it('should be disabled when an item is deselected', () => {
        initializeComponent();
        component.gridOptions.onSelectionChanged({ selectedRowKeys: [{ id: '1234'}] } as any);

        let isButtonDisabled;
        component.gridOptions.toolbarOptions.items
          .find((item) => item.id === deleteButtonId)
          .disableItem$.subscribe((value) => isButtonDisabled = value);

          // Act
        component.gridOptions.onSelectionChanged({ selectedRowKeys: [] } as any);

        // Assert
        expect(isButtonDisabled).toEqual(true);
      });

      it('should be disabled when the selected item belongs to a readonly list', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({ isSeeded: true } as ContentList);
        initializeComponent();
        component.gridOptions.onSelectionChanged({ selectedRowKeys: [{ id: '1234'}] } as any);

        const emits = [];
        component.gridOptions.toolbarOptions.items
          .find((item) => item.id === deleteButtonId)
          .disableItem$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([true]);
      });

      it('should be enabled when the selected item does NOT belong to a readonly list', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        const listSubject = new BehaviorSubject({ isSeeded: false } as ContentList);
        contentListGridFacade.selectedList$ = listSubject.asObservable();
        initializeComponent();
        component.gridOptions.onSelectionChanged({ selectedRowKeys: [{ id: '1234'}] } as any);
        
        const emits = [];
        component.gridOptions.toolbarOptions.items
          .find((item) => item.id === deleteButtonId)
          .disableItem$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([false]);
      });

      describe('Tooltips', () => {
        it('should show a default translated tooltip when enabled', () => {
          const translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate');

          initializeComponent();
          component.gridOptions.onSelectionChanged({ selectedRowKeys: [{ id: '1234'}] } as any);
          fixture.detectChanges();

          const emits = [];
          component.gridOptions.toolbarOptions.items
            .find((item) => item.id === deleteButtonId)
            .tooltipText$.subscribe((value) => emits.push(value));

          expect(emits).toEqual([`${translationScope}.toolbar.deleteItemTooltip`]);
        });

        it('should show a translated tooltip when disabled due to no item being selected', () => {
          const translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate');

          initializeComponent();

          const emits = [];
          component.gridOptions.toolbarOptions.items
            .find((item) => item.id === deleteButtonId)
            .tooltipText$.subscribe((value) => emits.push(value));

          expect(emits).toEqual([`${translationScope}.toolbar.deleteItemTooltipDisabled`]);
        });

        it('should show a translated tooltip when disabled due to the item belonging to a readonly list', () => {
          const translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate');

          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({ isSeeded: true } as ContentList);

          initializeComponent();
          component.gridOptions.onSelectionChanged({ selectedRowKeys: [{ id: '1234'}] } as any);
          fixture.detectChanges();

          const emits = [];
          component.gridOptions.toolbarOptions.items
            .find((item) => item.id === deleteButtonId)
            .tooltipText$.subscribe((value) => emits.push(value));

          expect(emits).toEqual([`${translationScope}.toolbar.itemReadonlyTooltip`]);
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

        component.gridOptions.toolbarOptions.items.find((item) => item.id === deleteButtonId).itemClicked('test');

        expect(confirmationDialogSpy).toHaveBeenCalled();
        expect(mepDialogService.customDialog).toHaveBeenCalledWith(
          expect.objectContaining({
            title: `${translationScope}.deleteItemDialogTitle`,
            message: `${translationScope}.deleteItemDialogDescription`,
            primaryButtonText: `${translationScope}.deleteItemDialogConfirmButton`,
          } as MEPDialogOptions)
        );
      });

      it('should call deleteItem on the facade when the dialog is confirmed', () => {
        const mepDialogService = TestBed.inject(MepDialogService);
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: of(true),
        });

        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        const deleteItemSpy = jest.spyOn(contentListGridFacade, 'itemDeleted');
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        initializeComponent();

        component.gridOptions.onSelectionChanged( { selectedRowKeys: [{ id: '4567'}] } as any);
        component.gridOptions.toolbarOptions.items.find((item) => item.id === deleteButtonId).itemClicked('test');

        expect(deleteItemSpy).toHaveBeenCalledWith('1234', '4567');
      });
    });

    describe('Toasts', () => {
      it('should show success toast when an item has been deleted with success and refresh the grid', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        const deleteSuccessSubject = new Subject<any>();
        contentListGridFacade.itemDeletedSuccess$ = deleteSuccessSubject;
        const toastService = TestBed.inject(MepToastService);
        jest.spyOn(toastService, 'success');
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        deleteSuccessSubject.next({});

        // Assert
        expect(toastService.success).toHaveBeenCalledWith(`${translationScope}.itemDeletedSuccess`);
        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      });

      it('should show error toast when an item failed to be deleted', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        const deleteFailureSubject = new Subject<any>();
        contentListGridFacade.itemDeletedFailure$ = deleteFailureSubject;
        const toastService = TestBed.inject(MepToastService);
        jest.spyOn(toastService, 'error');
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate');

        initializeComponent();
        component.mepGrid = <any>{
          dxGrid: getMockDxDataGrid(),
        };

        // Act
        deleteFailureSubject.next({});

        // Assert
        expect(toastService.error).toHaveBeenCalledWith(`${translationScope}.itemDeletedFailure`);
      });
    });
  });

  describe('Grid view', () => {
    const mepGridElementQuery = () => {
      return fixture.debugElement.query(By.css('#itemsGrid')).nativeElement as HTMLElement;
    };
    it('should show a "compact" view when editing of list items is enabled', () => {
      initializeComponent(false);
      component.selectedListId = 'listId';
      component.isCreateItemEnabled = true;
      fixture.detectChanges();
      const mepGridElement = mepGridElementQuery();

      expect(mepGridElement.className).toEqual('mep-grid mep-grid-compact');
    });

    it('should show a "list" view when editing of list items is disabled', () => {
      initializeComponent(false);
      component.selectedListId = 'listId';
      component.isCreateItemEnabled = false;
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
  });
});
