import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ContentListGridFacade,
  CustomStoreProviderService,
  ListItemResolverProvider,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import CustomStore from 'devextreme/data/custom_store';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ContentListItemsGridComponent } from './content-list-items-grid.component';

describe('ContentListItemsGridComponent', () => {
  let fixture: ComponentFixture<ContentListItemsGridComponent>;
  let component: ContentListItemsGridComponent;

  beforeEach(async () => {
    const listItemResolverProvider = MockService(ListItemResolverProvider);
    const customStoreProviderService = MockService(CustomStoreProviderService);
    const contentListGridFacade = MockService(ContentListGridFacade);
    contentListGridFacade.selectedList$ = new Subject<ContentList>();
    contentListGridFacade.itemDeletedFailure$ = EMPTY;
    contentListGridFacade.itemDeletedSuccess$ = EMPTY;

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

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('gridOptions configuration', () => {
      describe('noDataInfographic', () => {
        it('should set a translate no data infographic title', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({
            id: '1234',
            description: 'test1',
          } as ContentList);

          const translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
            if (key === `${featureScopeName}.contentListsGrid.noItems`) {
              return 'translated-title';
            }
            return '' as any;
          });

          initializeComponent();

          const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
        });

        it('should set a translate no data infographic message', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({
            id: '1234',
            description: 'test1',
          } as ContentList);

          const translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
            if (key === `${featureScopeName}.contentListsGrid.noItemsDescription`) {
              return 'translated-message';
            }
            return '' as any;
          });

          initializeComponent();

          const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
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

      it('should set the dataSource to a CustomStore by calling createCustomStore with correct listId', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        let capturedListIdResolver: () => string;
        jest
          .spyOn(customStoreProviderService, 'createCustomStore')
          .mockImplementation((listIdResolver: () => string) => {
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

    it('should set selectedListId', () => {
      const expectedContentList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      const contentListGridFacade = TestBed.inject(ContentListGridFacade);
      contentListGridFacade.selectedList$ = of(expectedContentList);

      initializeComponent();

      expect(component.selectedListId).toEqual(expectedContentList.id);
    });

    it('should set isReadonlyContentList$', () => {
      const expectedContentList = {
        id: '1234',
        description: 'test1',
        isSeeded: true,
      } as ContentList;

      const contentListGridFacade = TestBed.inject(ContentListGridFacade);
      contentListGridFacade.selectedList$ = of(expectedContentList);

      initializeComponent();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(expectedContentList.isSeeded);
    });

    it('should show add item to list button', () => {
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

    it('should hide add item to list button', () => {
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
        dxGrid: {
          instance: {
            refresh: jest.fn(),
          },
        },
      };

      component.isAddListItemOpen = false;
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    describe('selectedList', () => {
      it('should set selectedListId when selectedList is changed', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        initializeComponent();

        expect(component.selectedListId).toEqual('1234');
      });

      it('should refresh the grid when selectedList is changed', () => {
        initializeComponent();
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              refresh: jest.fn(),
            },
          },
        };

        component.ngOnInit();

        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      });
    });
  });

  describe('Toolbar Item', () => {
    describe('deleteContentListItem', () => {
      it('should be disabled when no item is selected', () => {
        initializeComponent();

        const emits = [];
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([true]);
      });

      it('should be disabled when the content is changed', () => {
        initializeComponent();

        component.gridOptions.onContentReady({} as any);

        const emits = [];
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((value) => emits.push(value));

        component.gridOptions.dataSource = new CustomStore();
        expect(emits).toEqual([true]);
      });

      it('should be enabled when an item is selected and is not a readonly content list', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
          isSeeded: false,
        } as ContentList);
        initializeComponent();

        component.gridOptions.onRowClick({ data: { id: '1234' } } as any);

        const emits = [];
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([false]);
      });

      it('should be disabled when an item is selected and is a readonly content list', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
          isSeeded: true,
        } as ContentList);
        initializeComponent();

        component.gridOptions.onRowClick({ data: { id: '1234' } } as any);

        const emits = [];
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((value) => emits.push(value));

        expect(emits).toEqual([true]);
      });

      it('should set the tooltip text to the correct translation when item selected and not readonly list selected', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === `${featureScopeName}.contentListsGrid.toolbar.deleteItemTooltip`) {
            return 'translated-message';
          }

          return '' as any;
        });

        initializeComponent();
        component.gridOptions.onRowClick({ data: { id: '1234' } } as any);
        fixture.detectChanges();

        const emits = [];
        component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((value) => emits.push(value));

        expect(emits).toEqual(['translated-message']);
      });

      describe('when disabled', () => {
        it('should set the tooltip text to the correct translation on no item selected', () => {
          const translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
            if (key === `${featureScopeName}.contentListsGrid.toolbar.deleteItemTooltipDisabled`) {
              return 'translated-message';
            }

            return '' as any;
          });

          initializeComponent();

          const emits = [];
          component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((value) => emits.push(value));

          expect(emits).toEqual(['translated-message']);
        });

        it('should set the tooltip text to the correct translation on readonly item selected', () => {
          const translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
            if (key === `${featureScopeName}.contentListsGrid.toolbar.itemReadonlyTooltip`) {
              return 'translated-message';
            }

            return '' as any;
          });

          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({
            id: '1234',
            description: 'test1',
            isSeeded: true,
          } as ContentList);

          initializeComponent();
          component.gridOptions.onRowClick({ data: { id: '1234' } } as any);
          fixture.detectChanges();

          const emits = [];
          component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((value) => emits.push(value));

          expect(emits).toEqual(['translated-message']);
        });
      });

      it('deleteContentListItem should open the dialog', () => {
        initializeComponent();

        const mepDialogService = TestBed.inject(MepDialogService);
        const confirmationDialogSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: of(false),
        });

        component.gridOptions.toolbarOptions.items[0].itemClicked('test');

        expect(confirmationDialogSpy).toHaveBeenCalled();
        expect(mepDialogService.customDialog).toHaveBeenCalledWith(
          expect.objectContaining({
            title: `${featureScopeName}.contentListsGrid.deleteItemDialogTitle`,
            message: `${featureScopeName}.contentListsGrid.deleteItemDialogDescription`,
            primaryButtonText: `${featureScopeName}.contentListsGrid.deleteItemDialogConfirmButton`,
          } as MEPDialogOptions)
        );
      });

      it('deleteContentListItem should call deleteItem on the facade when the dialog is confirmed', () => {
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

        component.gridOptions.onRowClick({ data: { id: '4567' } } as any);
        component.gridOptions.toolbarOptions.items[0].itemClicked('test');

        expect(deleteItemSpy).toHaveBeenCalledWith('1234', '4567');
      });

      it('should show success toast when an item has been deleted with success and refresh the grid', () => {
        initializeComponent();

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              refresh: jest.fn(),
            },
          },
        };

        const mepDialogService = TestBed.inject(MepDialogService);
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: of(true),
        });

        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.itemDeletedSuccess$ = of({} as any);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        const toastService = TestBed.inject(MepToastService);
        jest.spyOn(toastService, 'success');
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === `${featureScopeName}.contentListsGrid.itemDeletedSuccess`) {
            return 'success';
          }

          return '' as any;
        });

        component.ngOnInit();

        component.gridOptions.onRowClick({ data: { id: '4567' } } as any);
        component.gridOptions.toolbarOptions.items[0].itemClicked('test');

        expect(toastService.success).toHaveBeenCalledWith('success');
        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      });

      it('should show error toast when an item has not been deleted', () => {
        initializeComponent();

        const mepDialogService = TestBed.inject(MepDialogService);
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: of(true),
        });

        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.itemDeletedFailure$ = of({} as any);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        const toastService = TestBed.inject(MepToastService);
        jest.spyOn(toastService, 'error');
        const translocoService = TestBed.inject(TranslocoService);

        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === `${featureScopeName}.contentListsGrid.itemDeletedFailure`) {
            return 'error';
          }

          return '' as any;
        });

        component.ngOnInit();

        component.gridOptions.onRowClick({ data: { id: '4567' } } as any);
        component.gridOptions.toolbarOptions.items[0].itemClicked('test');

        expect(toastService.error).toHaveBeenCalledWith('error');
      });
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
        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === `${featureScopeName}.contentListsGrid.toolbar.itemReadonlyTooltip`) {
            return 'translated-message';
          }

          return '' as any;
        });

        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
          isSeeded: true,
        } as ContentList);

        initializeComponent();

        const emits = [];
        component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe((value) => emits.push(value));

        expect(emits).toEqual(['translated-message']);
      });

      it('should set the tooltip text to the correct translation when enabled', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === `${featureScopeName}.contentListsGrid.toolbar.addItem`) {
            return 'translated-message';
          }

          return '' as any;
        });

        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
          isSeeded: false,
        } as ContentList);

        initializeComponent();

        const emits = [];
        component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe((value) => emits.push(value));

        expect(emits).toEqual(['translated-message']);
      });
    });
  });

  describe('Create List Item', () => {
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
        component.gridOptions.onEditCanceled({ changes: [{ type: 'insert'}] } as any);

        expect(isButtonDisabled).toBeFalsy();
      });

      it('should display a readonly tooltip when the the button is disabled due to a seed list being selected', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({isSeeded: true} as ContentList);

        initializeComponent();

        let actualToolTipText;
        const createButton = queryCreateToolbarButton();
        createButton.tooltipText$.subscribe(tooltipText => actualToolTipText = tooltipText);

        expect(actualToolTipText).toEqual('listManagement.contentListsGrid.toolbar.itemReadonlyTooltip');
      });

      it('should display a default tooltip when the the button is enabled', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({isSeeded: false} as ContentList);

        initializeComponent();

        let actualToolTipText;
        const createButton = queryCreateToolbarButton();
        createButton.tooltipText$.subscribe(tooltipText => actualToolTipText = tooltipText);

        expect(actualToolTipText).toEqual('listManagement.contentListsGrid.toolbar.createItem');
      });

      it('should display a disabled tooltip when the user is creating a new item already', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({isSeeded: false} as ContentList);

        initializeComponent();
        component.gridOptions.onInitNewRow({} as any);

        let actualToolTipText;
        const createButton = queryCreateToolbarButton();
        createButton.tooltipText$.subscribe(tooltipText => actualToolTipText = tooltipText);

        expect(actualToolTipText).toEqual('listManagement.contentListsGrid.toolbar.creatingItemTooltip');
      });

      it('should display the button with translated text', () => {
        initializeComponent();
        const createButton = queryCreateToolbarButton();

        expect(createButton.text).toEqual('listManagement.contentListsGrid.toolbar.createItem');
      });
    });

    describe('New Row', () => {
      it('should add a new row when the create item button is clicked', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: { instance: { addRow: jest.fn() } } } as any;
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
    });
  });

  describe('Grid view', () => {
    const mepGridElementQuery = () => {
      return fixture.debugElement.query(By.css('#itemsGrid')).nativeElement as HTMLElement;
    };
    it('should show a "compact" view when editing of list items is enabled', () => {
      initializeComponent(false);
      component.selectedListId = 'listId'
      component.isCreateItemEnabled = true;
      fixture.detectChanges();
      const mepGridElement = mepGridElementQuery();

      expect(mepGridElement.className).toEqual('mep-grid mep-grid-compact');
    })

    it('should show a "list" view when editing of list items is disabled', () => {
      initializeComponent(false);
      component.selectedListId = 'listId'
      component.isCreateItemEnabled = false;
      fixture.detectChanges();
      const mepGridElement = mepGridElementQuery();

      expect(mepGridElement.className).toEqual('mep-grid mep-grid-list');
    })
  })
});
