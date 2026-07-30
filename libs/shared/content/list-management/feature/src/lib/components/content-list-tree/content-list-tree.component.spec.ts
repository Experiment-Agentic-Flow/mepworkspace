import { CUSTOM_ELEMENTS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ContentListFacade,
  ContentListItemFacade,
  ContextFacade,
  ScopeService,
} from '@hcworkspace/shared/content/list-management/data-access';
import {
  ContentList,
  ImportOption,
  listAddedEvent,
  listEditedEvent,
} from '@hcworkspace/shared/content/list-management/model';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DropDownButtonItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective, DxTreeListComponent } from 'devextreme-angular';
import {
  DxiTreeListColumnComponent,
  DxoTreeListRowDraggingComponent,
  DxoTreeListSelectionComponent,
} from 'devextreme-angular/ui/tree-list/nested';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { OperationToastService } from '../../services/operation-toast.service';
import { featureScopeName } from '../../transloco.scope';
import { ContentListTreeComponent } from './content-list-tree.component';
import { ManageContentListComponent } from './manage-content-list/manage-content-list.component';

describe('ContentListTreeComponent', () => {
  let component: ContentListTreeComponent;
  let fixture: ComponentFixture<ContentListTreeComponent>;
  let contentListFacade: ContentListFacade;
  let contentListItemFacade: ContentListItemFacade;
  let mepDialogService: MepDialogService;

  beforeEach(waitForAsync(() => {
    jest.resetAllMocks();

    contentListFacade = MockService(ContentListFacade);
    const contextFacade = MockService(ContextFacade, {
      isOrderedContentShown: signal(false),
      isSanitizedContentShown: signal(false),
    });
    contentListFacade.categories = signal(undefined);
    contentListFacade.lists = signal(undefined);
    contentListFacade.selectedList = signal(undefined);
    contentListFacade.expandedListIds = signal([]);
    contentListFacade.isSpinnerVisible = signal(undefined);
    contentListFacade.listAddedSuccess$ = EMPTY;
    contentListFacade.listAddedFailure$ = EMPTY;
    contentListFacade.listDeletedSuccess$ = EMPTY;
    contentListFacade.listDeletedFailure$ = EMPTY;
    contentListFacade.listMovedSuccess$ = EMPTY;
    contentListFacade.listMovedFailure$ = EMPTY;
    contentListFacade.listMovedDuplicateNameFailure$ = EMPTY;
    contentListFacade.listRenamedSuccess$ = EMPTY;
    contentListFacade.listRenamedFailure$ = EMPTY;

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    contentListItemFacade = MockService(ContentListItemFacade);

    TestBed.configureTestingModule({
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
        ContentListTreeComponent,
        MockComponent(ManageContentListComponent),
        MockDirective(SpinnerDirective),
        MockDirective(DxTemplateDirective),
        MockComponent(DxTreeListComponent),
        MockComponent(DxoTreeListRowDraggingComponent),
        MockComponent(DxoTreeListSelectionComponent),
        MockComponent(DxiTreeListColumnComponent),
      ],
      providers: [
        {
          provide: ContentListFacade,
          useFactory: () => contentListFacade,
        },
        {
          provide: MepToastService,
          useValue: MockService(MepToastService),
        },
        {
          provide: MepDialogService,
          useValue: mepDialogService,
        },
        {
          provide: OperationToastService,
          useValue: MockService(OperationToastService),
        },
        {
          provide: ContentListItemFacade,
          useValue: contentListItemFacade,
        },
        {
          provide: ContextFacade,
          useFactory: () => contextFacade,
        },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ContentListTreeComponent);
    component = fixture.componentInstance;
    component.scope = 'TestScope';
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set lists', () => {
      const expectedLists = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      contentListFacade.lists = signal(expectedLists);
      fixture.componentRef.setInput('categories', '[Electrical]');
      initComponent();

      const expectedContentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: expectedLists,
        }),
      });
      expect(component.contentListTreeDataSource().store).toEqual(expectedContentListTreeDataSource.store);
    });

    it('should set selectedList', () => {
      const expectedList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      contentListFacade.selectedList = signal(expectedList);

      initComponent();

      expect(component.selectedList()).toEqual(expectedList);
    });

    it('should set expandedRowKeys', () => {
      const expectedListIds = ['1234'];

      contentListFacade.expandedListIds = signal(expectedListIds);

      initComponent();

      expect(component.expandedRowKeys).toEqual(expectedListIds);
    });

    describe('setupToolbarItems', () => {
      it('should set toolbarItems', () => {
        initComponent();

        expect(component.toolbarItems.length).toBe(5);
        expect(component.toolbarItems[0]).toEqual(
          expect.objectContaining({
            template: 'customAction',
            location: 'before',
          })
        );
        expect(component.toolbarItems[1]).toEqual(
          expect.objectContaining({
            template: 'customAction',
            location: 'before',
          })
        );
        expect(component.toolbarItems[2]).toEqual(
          expect.objectContaining({
            template: 'deleteAction',
            location: 'after',
          })
        );
        expect(component.toolbarItems[3]).toEqual(
          expect.objectContaining({
            template: 'editAction',
            location: 'after',
          })
        );
        expect(component.toolbarItems[4]).toEqual(
          expect.objectContaining({
            template: 'addAction',
            location: 'after',
          })
        );
      });

      it('should use an addDropDownButton with the addAction in the drop down aswell as any custom actions, if any custom add actions have been set', () => {
        initComponent();
        component.customAddActions = [
          {
            id: 'addListFromSchedules',
            text: 'Add List From Schedules',
          },
        ];

        component.ngOnInit();

        expect(component.toolbarItems.length).toBe(5);
        expect(component.toolbarItems[0]).toEqual(
          expect.objectContaining({
            template: 'customAction',
            location: 'before',
          })
        );
        expect(component.toolbarItems[1]).toEqual(
          expect.objectContaining({
            template: 'customAction',
            location: 'before',
          })
        );
        expect(component.toolbarItems[2]).toEqual(
          expect.objectContaining({
            template: 'deleteAction',
            location: 'after',
          })
        );
        expect(component.toolbarItems[3]).toEqual(
          expect.objectContaining({
            template: 'editAction',
            location: 'after',
          })
        );
        expect(component.toolbarItems[4]).toEqual(
          expect.objectContaining({
            template: 'addDropDownButtonAction',
            location: 'after',
            items: [
              expect.objectContaining({
                id: 'addList',
                text: 'listManagement.contentListsTree.toolbar.createList',
                iconClass: 'ticons ticons-add',
              }),
              expect.objectContaining({
                id: 'addListFromSchedules',
                text: 'Add List From Schedules',
              }),
            ],
          })
        );
      });

      it('should set isManageListPopUpVisible to true and isEditModeEnabled to false when create item clicked', () => {
        initComponent();

        component.toolbarItems[4].itemClicked();

        expect(component.isManageListPopUpVisible).toBeTruthy();
        expect(component.isEditModeEnabled).toBeFalsy();
      });

      describe('Import items button', () => {
        const queryImportItemsButton = () => component.toolbarItems.find((item) => item.id === 'importItems');

        [
          { isImportAccubidClassicEnabled: true, isVisible: true },
          { isImportAccubidClassicEnabled: false, isVisible: false },
        ].forEach((testCase) => {
          it('should show / hide the import items button based on the import items configuration option', () => {
            fixture = TestBed.createComponent(ContentListTreeComponent);
            component = fixture.componentInstance;
            component.scope = 'TestScope';
            fixture.componentRef.setInput('isImportAccubidClassicEnabled', testCase.isImportAccubidClassicEnabled);
            fixture.detectChanges();

            const importItemsButton = queryImportItemsButton();

            expect(importItemsButton).toEqual(expect.objectContaining({ template: 'customAction' }));
            expect(importItemsButton.isVisible()).toBe(testCase.isVisible);
          });
        });

        it('should set the tooltip', () => {
          initComponent();

          const importItemsButton = queryImportItemsButton();

          expect(importItemsButton.tooltip()).toEqual('listManagement.contentListsTree.toolbar.importItems');
        });

        it('should emit importItemsClicked event', () => {
          initComponent();
          jest.spyOn(component.importItemsClicked, 'emit');

          const importItemsButton = queryImportItemsButton();
          importItemsButton.itemClicked('test');

          expect(component.importItemsClicked.emit).toHaveBeenCalledWith(ImportOption.accubidClassicImport);
        });

        it('should be disabled when list management is disabled', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          component.ngOnChanges({ isListManagementDisabled: { currentValue: true } as any });

          const importItemsButton = queryImportItemsButton();
          expect(importItemsButton.isDisabled()).toBeTruthy();
        });

        it('should not render the import dropdown when isImportCsvFileEnabled is false', () => {
          fixture = TestBed.createComponent(ContentListTreeComponent);
          component = fixture.componentInstance;
          component.scope = 'TestScope';
          fixture.componentRef.setInput('isImportCsvFileEnabled', false);
          fixture.detectChanges();

          const importDropdown = component.toolbarItems.find((item) => item.id === 'importDropdown');
          expect(importDropdown).toBeUndefined();
        });
      });

      describe('Import dropdown', () => {
        const queryImportDropdown = () => component.toolbarItems.find((item) => item.id === 'importDropdown');

        beforeEach(() => {
          fixture = TestBed.createComponent(ContentListTreeComponent);
          component = fixture.componentInstance;
          component.scope = 'TestScope';
          fixture.componentRef.setInput('isImportCsvFileEnabled', true);
          fixture.detectChanges();
        });

        it('should render the import dropdown instead of the import button when isImportCsvFileEnabled is true', () => {
          const importDropdown = queryImportDropdown();
          const importButton = component.toolbarItems.find((item) => item.id === 'importItems');

          expect(importDropdown).toBeDefined();
          expect(importButton).toBeUndefined();
        });

        it('should be always visible', () => {
          const importDropdown = queryImportDropdown();

          expect(importDropdown.isVisible()).toBeTruthy();
        });

        it('should contain only csvImport when isImportAccubidClassicEnabled is false', () => {
          fixture.componentRef.setInput('isImportAccubidClassicEnabled', false);
          fixture.detectChanges();

          const items = component.importDropdownItems();

          expect(items.length).toBe(1);
          expect(items[0].id).toBe(ImportOption.csvImport);
        });

        it('should contain accubidClassicImport first when isImportAccubidClassicEnabled is true', () => {
          fixture.componentRef.setInput('isImportAccubidClassicEnabled', true);
          fixture.detectChanges();

          const items = component.importDropdownItems();

          expect(items.length).toBe(2);
          expect(items[0].id).toBe(ImportOption.accubidClassicImport);
          expect(items[1].id).toBe(ImportOption.csvImport);
        });

        it('should emit importItemsClicked with the selected data when csv import item is clicked', () => {
          jest.spyOn(component.importItemsClicked, 'emit');

          component.onImportOptionClicked({ id: 'csvImport' } as DropDownButtonItem);

          expect(component.importItemsClicked.emit).toHaveBeenCalledWith(ImportOption.csvImport);
        });

        it('should emit importItemsClicked with corresponding data when other import is clicked', () => {
          jest.spyOn(component.importItemsClicked, 'emit');

          component.onImportOptionClicked({ id: 'accubidClassicImport' } as DropDownButtonItem);

          expect(component.importItemsClicked.emit).toHaveBeenCalledWith(ImportOption.accubidClassicImport);
        });
      });

      describe('Notification button', () => {
        const queryNotificationButton = () => component.toolbarItems.find((item) => item.id === 'sanitizedItemsButton');

        [
          {
            isImportAccubidClassicEnabled: true,
            isImportCsvFileEnabled: false,
            sanitizedItemsCount: signal(0),
            isVisible: false,
          },
          {
            isImportAccubidClassicEnabled: false,
            isImportCsvFileEnabled: false,
            sanitizedItemsCount: signal(1),
            isVisible: false,
          },
          {
            isImportAccubidClassicEnabled: false,
            isImportCsvFileEnabled: false,
            sanitizedItemsCount: signal(0),
            isVisible: false,
          },
          {
            isImportAccubidClassicEnabled: true,
            isImportCsvFileEnabled: false,
            sanitizedItemsCount: signal(1),
            isVisible: true,
          },
          {
            isImportAccubidClassicEnabled: false,
            isImportCsvFileEnabled: true,
            sanitizedItemsCount: signal(1),
            isVisible: true,
          },
          {
            isImportAccubidClassicEnabled: true,
            isImportCsvFileEnabled: true,
            sanitizedItemsCount: signal(1),
            isVisible: true,
          },
          {
            isImportAccubidClassicEnabled: false,
            isImportCsvFileEnabled: true,
            sanitizedItemsCount: signal(0),
            isVisible: false,
          },
        ].forEach((testCase) => {
          it('should show / hide the sanitized items notification button based on the configuration ', () => {
            contentListItemFacade.sanitizedItemsCount = testCase.sanitizedItemsCount;
            component.sanitizedItemsCount = testCase.sanitizedItemsCount;
            fixture.componentRef.setInput('isImportAccubidClassicEnabled', testCase.isImportAccubidClassicEnabled);
            fixture.componentRef.setInput('isImportCsvFileEnabled', testCase.isImportCsvFileEnabled);
            fixture.detectChanges();

            const notificationButton = queryNotificationButton();

            expect(notificationButton).toEqual(expect.objectContaining({ template: 'customAction' }));
            expect(notificationButton.isVisible()).toBe(testCase.isVisible);
          });
        });

        it('should set the tooltip', () => {
          initComponent();

          const notificationButton = queryNotificationButton();

          expect(notificationButton.tooltip()).toEqual('listManagement.contentListsTree.toolbar.sanitizedItems');
        });

        it('should set active when showing sanitized content', () => {
          const contextFacade = TestBed.inject(ContextFacade);
          contextFacade.isSanitizedContentShown = signal(true);
          initComponent();

          const notificationButton = queryNotificationButton();

          expect(notificationButton.templateClass()).toEqual('santitized-items-active');
        });

        it('should reset active when cleared sanitized content', () => {
          const contextFacade = TestBed.inject(ContextFacade);
          contextFacade.isSanitizedContentShown = signal(false);
          initComponent();

          const notificationButton = queryNotificationButton();

          expect(notificationButton.templateClass()).toEqual('');
        });
      });

      describe('Delete button', () => {
        const queryDeleteToolbarItem = (): MEPToolbarItem =>
          component.toolbarItems.find((item) => item.id === 'deleteListButton');

        it('should be disabled when no list is selected', () => {
          contentListFacade.selectedList = signal(null);
          initComponent();

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.isDisabled()).toBeTruthy();
        });

        it('should be disabled when seeded list is selected', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.isDisabled()).toBeTruthy();
        });

        it('should be disabled when list management is disabled', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          component.ngOnChanges({ isListManagementDisabled: { currentValue: true } as any });

          const deleteButton = queryDeleteToolbarItem();
          expect(deleteButton.isDisabled()).toBeTruthy();
        });

        it('should be enabled when a list is selected', () => {
          contentListFacade.selectedList = signal({
            id: '1234',
            description: 'test1',
          } as ContentList);
          initComponent();

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.isDisabled()).toBeFalsy();
        });

        it('should be disabled when isDeleteDisabled input is true', () => {
          contentListFacade.selectedList = signal({
            id: '1234',
            description: 'test1',
          } as ContentList);
          initComponent();
          fixture.componentRef.setInput('isDeleteDisabled', true);

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.isDisabled()).toBeTruthy();
        });

        it('should set the consumer-provided tooltip text when isDeleteDisabled input is true', () => {
          contentListFacade.selectedList = signal({
            id: '1234',
            description: 'test1',
          } as ContentList);
          initComponent();
          fixture.componentRef.setInput('isDeleteDisabled', true);
          fixture.componentRef.setInput('deleteDisabledTooltip', 'Cannot delete - in use');

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.tooltip()).toEqual('Cannot delete - in use');
        });

        it('should set translated disabled tooltip text when no list is selected', () => {
          contentListFacade.selectedList = signal(null);
          initComponent();

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.tooltip()).toEqual(
            `${featureScopeName}.contentListsTree.toolbar.deleteListTooltipDisabled`
          );
        });

        it('should set translated disabled tooltip text when seededList list is selected', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.tooltip()).toEqual(
            `${featureScopeName}.contentListsTree.toolbar.seededListTooltipDisabled`
          );
        });

        it('should set translated tooltip text when a list is selected', () => {
          contentListFacade.selectedList = signal({
            id: '1234',
            description: 'test1',
          } as ContentList);
          initComponent();

          const deleteButton = queryDeleteToolbarItem();

          expect(deleteButton.tooltip()).toEqual(`${featureScopeName}.contentListsTree.toolbar.deleteListTooltip`);
        });
      });

      describe('Edit button', () => {
        const queryEditToolbarItem = (): MEPToolbarItem =>
          component.toolbarItems.find((item) => item.id === 'editListButton');

        it('should set a translated disabled tooltip text when no list is selected', () => {
          contentListFacade.selectedList = signal(null);
          initComponent();

          const editButton = queryEditToolbarItem();

          expect(editButton.tooltip()).toEqual(`${featureScopeName}.contentListsTree.toolbar.editListTooltipDisabled`);
        });

        it('should set a translated disabled tooltip text when seeded list is selected', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          const editButton = queryEditToolbarItem();

          expect(editButton.tooltip()).toEqual(
            `${featureScopeName}.contentListsTree.toolbar.seededListTooltipDisabled`
          );
        });

        it('should set a translated tooltip text when a list is selected', () => {
          contentListFacade.selectedList = signal({
            id: '1234',
            description: 'test1',
          } as ContentList);
          initComponent();

          const editButton = queryEditToolbarItem();

          expect(editButton.tooltip()).toEqual(`${featureScopeName}.contentListsTree.toolbar.editListTooltip`);
        });

        it('should be disabled when no list is selected', () => {
          contentListFacade.selectedList = signal(null);
          initComponent();

          const editButton = queryEditToolbarItem();

          expect(editButton.isDisabled()).toBeTruthy();
        });

        it('should be disabled when seeded list is selected', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          const editButton = queryEditToolbarItem();

          expect(editButton.isDisabled()).toBeTruthy();
        });

        it('should be disabled when list management is disabled', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          component.ngOnChanges({ isListManagementDisabled: { currentValue: true } as any });

          const editButton = queryEditToolbarItem();
          expect(editButton.isDisabled()).toBeTruthy();
        });

        it('should be enabled when a list is selected', () => {
          contentListFacade.selectedList = signal({
            id: '1234',
            description: 'test1',
          } as ContentList);
          initComponent();

          const editButton = queryEditToolbarItem();

          expect(editButton.isDisabled()).toBeFalsy();
        });

        it('should set isManageListPopUpVisible to true and isEditModeEnabled to true when edit item clicked', () => {
          initComponent();

          component.toolbarItems[3].itemClicked();

          expect(component.isManageListPopUpVisible).toBeTruthy();
          expect(component.isEditModeEnabled).toBeTruthy();
        });
      });

      describe('Add button', () => {
        const queryAddToolbarItem = (): MEPToolbarItem =>
          component.toolbarItems.find((item) => item.id === 'addListButton');

        it('should be enabled when no list is selected', () => {
          contentListFacade.selectedList = signal(null);
          initComponent();

          const addButton = queryAddToolbarItem();

          expect(addButton.isDisabled()).toBeFalsy();
        });

        it('should be disabled when seeded list is selected', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          const addButton = queryAddToolbarItem();

          expect(addButton.isDisabled()).toBeTruthy();
        });

        it('should be disabled when list management is configured as disabled', () => {
          contentListFacade.selectedList = signal({ isSeeded: false } as ContentList);
          initComponent();
          component.ngOnChanges({ isListManagementDisabled: { currentValue: true } as any });

          const addButton = queryAddToolbarItem();

          expect(addButton.isDisabled()).toBeTruthy();
        });

        it('should be enabled when list management is configured as enabled', () => {
          contentListFacade.selectedList = signal({ isSeeded: false } as ContentList);
          initComponent();
          component.ngOnChanges({ isListManagementDisabled: { currentValue: true } as any });

          // Act
          component.ngOnChanges({ isListManagementDisabled: { currentValue: false } as any });
          const addButton = queryAddToolbarItem();

          expect(addButton.isDisabled()).toBeFalsy();
        });

        it('should set a translated add tooltip text', () => {
          contentListFacade.selectedList = signal({
            id: '1234',
            description: 'test1',
          } as ContentList);
          initComponent();

          const addButton = queryAddToolbarItem();

          expect(addButton.tooltip()).toEqual(`${featureScopeName}.contentListsTree.toolbar.addListTooltip`);
        });

        it('should set translated "add top level only" tooltip when seeded list is selected', () => {
          contentListFacade.selectedList = signal({ isSeeded: true } as ContentList);
          initComponent();

          const addButton = queryAddToolbarItem();

          expect(addButton.tooltip()).toEqual(`${featureScopeName}.contentListsTree.toolbar.addListTooltip`);
        });
      });
    });
  });

  describe('ngOnInit', () => {
    it('should set scope for scopeService', () => {
      const scopeService = TestBed.inject(ScopeService);
      jest.spyOn(scopeService, 'setScope');

      initComponent();

      expect(scopeService.setScope).toHaveBeenCalledWith('TestScope');
    });
  });

  describe('spinner', () => {
    [true, false].forEach((testData) => {
      it(`should ${testData ? 'show' : 'not show'} the spinner when isSpinnerVisible is ${testData}`, () => {
        contentListFacade.isSpinnerVisible = signal(testData);
        initComponent();

        const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(spinner.mepSpinner).toEqual(testData);
      });
    });
  });

  describe('onRowExpanded', () => {
    it('should call contentListFacade listExpanded', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      jest.spyOn(contentListFacade, 'listExpanded');
      contentListFacade.lists = signal([
        {
          id: '1',
          description: 'test1',
          parentId: '11',
        },
        {
          id: '2',
          description: 'test2',
          parentId: '22',
        },
      ] as ContentList[]);

      initComponent();

      const expectedList = {
        id: '3',
        description: 'test3',
      } as ContentList;

      component.onRowExpanded({ key: expectedList.id });

      expect(contentListFacade.listExpanded).toHaveBeenCalledWith(expectedList.id);
    });
  });

  describe('onRowCollapsed', () => {
    it('should call contentListFacade listsCollapsed', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      jest.spyOn(contentListFacade, 'listCollapsed');
      contentListFacade.lists = signal([
        {
          id: '1',
          description: 'test1',
        },
        {
          id: '2',
          description: 'test2',
          parentId: '1',
        },
      ] as ContentList[]);

      initComponent();

      const expectedList = {
        id: '1',
        description: 'test1',
      } as ContentList;

      component.onRowCollapsed({ key: expectedList.id });

      expect(contentListFacade.listCollapsed).toHaveBeenCalledWith(expectedList.id);
    });
  });

  describe('onAdd', () => {
    it('should not allow to drop a list into itself', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
        getKeyByRowIndex() {
          return 'child1';
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).not.toHaveBeenCalled();
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(eventObject.cancel).toBeTruthy();
    });

    it('should not allow to drag a list into its current parent list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
        getKeyByRowIndex() {
          return 'child1';
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).not.toHaveBeenCalled();
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(eventObject.cancel).toBeTruthy();
    });

    it('should not allow to drag a normal list into seeded list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null, isSeeded: true } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'root1', parentId: null, isSeeded: true } };
        },
        getKeyByRowIndex() {
          return 'root1';
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).not.toHaveBeenCalled();
      expect(eventObject.cancel).toBeTruthy();
      expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.listToSeededListMoveError`);
    });

    it('should not allow to drag a seeded list into normal list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root', isSeeded: true } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'root1', parentId: null } };
        },
        getKeyByRowIndex() {
          return 'root1';
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
          isSeeded: true,
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).not.toHaveBeenCalled();
      expect(eventObject.cancel).toBeTruthy();
      expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.seededListMoveError`);
    });

    it('should not allow to drag when list management is disabled', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      component.ngOnChanges({ isListManagementDisabled: { currentValue: true } as any });
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).not.toHaveBeenCalled();
      expect(eventObject.cancel).toBeTruthy();
    });

    it('should not allow to drag a list above seeded list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'root', parentId: null, isSeeded: true } }, { data: { id: 'root1', parentId: null } }];
        },
        getKeyByRowIndex(index: number) {
          return ['root', 'root1'][index];
        },
        getNodeByKey(key: string) {
          switch (key) {
            case 'root':
              return { data: { id: 'root', parentId: null, isSeeded: true } };
            case 'root1':
              return { data: { id: 'root1', parentId: null } };
          }
        },
      };
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'root1',
          parentId: null,
        } as ContentList,
        component: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).not.toHaveBeenCalled();
      expect(eventObject.cancel).toBeTruthy();
      expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.listAboveSeededListMoveError`);
    });

    it('should allow to drag a list under seeded list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null, isSeeded: true } },
            { data: { id: 'root1', parentId: null } },
            { data: { id: 'root2', parentId: null } },
          ];
        },
        getKeyByRowIndex(index: number) {
          return ['root', 'root1', 'root2'][index];
        },
        getNodeByKey(key: string) {
          switch (key) {
            case 'root':
              return { data: { id: 'root', parentId: null, isSeeded: true } };
            case 'root1':
              return { data: { id: 'root1', parentId: null } };
            case 'root2':
              return { data: { id: 'root2', parentId: null } };
          }
        },
      };
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'root2',
          parentId: null,
        } as ContentList,
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListFacade.listMoved).toHaveBeenCalledWith('root2', null, 'root1', null);
    });

    it('should not allow to drag a seeded list between lower and upper bound normal lists', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null, isSeeded: true } },
            { data: { id: 'root1', parentId: null } },
            { data: { id: 'root2', parentId: null } },
          ];
        },
        getKeyByRowIndex(index: number) {
          return ['root', 'root1', 'root2'][index];
        },
        getNodeByKey(key: string) {
          switch (key) {
            case 'root':
              return { data: { id: 'root', parentId: null, isSeeded: true } };
            case 'root1':
              return { data: { id: 'root1', parentId: null } };
            case 'root2':
              return { data: { id: 'root2', parentId: null } };
          }
        },
      };
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'root',
          parentId: null,
          isSeeded: true,
        } as ContentList,
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).not.toHaveBeenCalled();
      expect(eventObject.cancel).toBeTruthy();
      expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.seededListMoveError`);
    });

    it('should allow to drop a list into another list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
        getKeyByRowIndex() {
          return 'child1';
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'root1',
          parentId: null,
        } as ContentList,
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListFacade.listMoved).toHaveBeenCalledWith('root1', null, null, 'child1');
    });

    it('should allow to drag a list between a lower bound list with a smaller hierarchal level than the upper bound list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getKeyByRowIndex(index: number) {
          return ['root', 'child', 'root1'][index];
        },
        getNodeByKey(key: string) {
          switch (key) {
            case 'root':
              return { level: 0, data: { id: 'root', parentId: null } };
            case 'child':
              return { level: 1, data: { id: 'child', parentId: 'root' } };
            case 'root1':
              return { level: 0, data: { id: 'root1', parentId: null } };
          }
        },
      };
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'root1',
          parentId: null,
        } as ContentList,
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListFacade.listMoved).toHaveBeenCalledWith('root1', null, 'child', 'root');
    });

    it('should allow to drag a list between a lower bound list with a higher hierarchal level than the upper bound list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root1', parentId: null } },
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child', parentId: 'root' } },
            { data: { id: 'root2', parentId: null } },
          ];
        },
        getKeyByRowIndex(index: number) {
          return ['root1', 'root', 'child', 'root2'][index];
        },
        getNodeByKey(key: string) {
          switch (key) {
            case 'root1':
              return { level: 0, data: { id: 'root', parentId: null } };
            case 'root':
              return { level: 0, data: { id: 'root1', parentId: null } };
            case 'child':
              return { level: 1, data: { id: 'child', parentId: 'root' } };
            case 'root2':
              return { level: 0, data: { id: 'root2', parentId: null } };
          }
        },
      };
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'root1',
          parentId: null,
        } as ContentList,
        component: componentStub,
        toIndex: 3,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListFacade.listMoved).toHaveBeenCalledWith('root1', 'child', null, 'root');
    });

    it('should allow to drag a list between a lower bound list with same higher hierarchal level as the upper bound list', () => {
      jest.spyOn(contentListFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'root1', parentId: null } },
            { data: { id: 'root2', parentId: null } },
          ];
        },
        getKeyByRowIndex(index: number) {
          return ['root', 'root1', 'root2'][index];
        },
        getNodeByKey(key: string) {
          switch (key) {
            case 'root':
              return { level: 0, data: { id: 'root', parentId: null } };
            case 'root1':
              return { level: 0, data: { id: 'root1', parentId: null } };
            case 'root2':
              return { level: 0, data: { id: 'root2', parentId: null } };
          }
        },
      };
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'root',
          parentId: null,
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject as any);

      expect(contentListFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListFacade.listMoved).toHaveBeenCalledWith('root', 'root1', 'root2', null);
    });

    it('should emit dropElementToList when dropped item is not a tree node and custom movement is enabled', () => {
      initComponent();
      fixture.componentRef.setInput('enableCustomMovement', true);
      fixture.detectChanges();
      jest.spyOn(component.dropElementToList, 'emit');
      jest.spyOn(contentListItemFacade, 'itemUpdated');

      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return false;
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'item1',
          listId: 'child1',
        },
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject as any);

      expect(component.dropElementToList.emit).toHaveBeenCalledTimes(1);
      expect(component.dropElementToList.emit).toHaveBeenLastCalledWith({
        event: eventObject,
        destinationList: { id: 'root1', parentId: null },
      });
      expect(contentListItemFacade.itemUpdated).not.toHaveBeenCalled();
    });

    it('should move item to destination list when dropped item is not a tree node and custom movement is disabled', () => {
      initComponent();
      fixture.componentRef.setInput('enableCustomMovement', false);
      fixture.detectChanges();
      jest.spyOn(component.dropElementToList, 'emit');
      jest.spyOn(contentListItemFacade, 'itemUpdated');

      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'root', parentId: null } }, { data: { id: 'root1', parentId: null } }];
        },
        getNodeByKey() {
          return false;
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'item1',
          listId: 'root',
        },
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject as any);

      expect(component.dropElementToList.emit).not.toHaveBeenCalled();
      expect(contentListItemFacade.itemUpdated).toHaveBeenCalledTimes(1);
      expect(contentListItemFacade.itemUpdated).toHaveBeenCalledWith('root', 'item1', { listId: 'root1' });
      expect(eventObject.cancel).toBeFalsy();
    });

    it('should cancel movement when dropped item has no destination list or same destination list', () => {
      initComponent();
      fixture.componentRef.setInput('enableCustomMovement', false);
      fixture.detectChanges();
      jest.spyOn(contentListItemFacade, 'itemUpdated');

      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'root', parentId: null } }];
        },
        getNodeByKey() {
          return false;
        },
      };

      const noDestinationEvent = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'item1',
          listId: 'root',
        },
        component: componentStub,
        toIndex: 10,
      };

      component.onAdd(noDestinationEvent as any);

      const sameDestinationEvent = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'item1',
          listId: 'root',
        },
        component: componentStub,
        toIndex: 0,
      };

      component.onAdd(sameDestinationEvent as any);

      expect(contentListItemFacade.itemUpdated).not.toHaveBeenCalled();
      expect(noDestinationEvent.cancel).toBeTruthy();
      expect(sameDestinationEvent.cancel).toBeTruthy();
    });

    it('should cancel movement when dropped item has seeded destination list', () => {
      initComponent();
      fixture.componentRef.setInput('enableCustomMovement', false);
      fixture.detectChanges();
      jest.spyOn(contentListItemFacade, 'itemUpdated');

      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'root1', isSeeded: true, parentId: null } }, { data: { id: 'root2', parentId: null } }];
        },
        getNodeByKey() {
          return false;
        },
      };

      const seededDestinationEvent = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'item1',
          listId: 'root2',
        },
        component: componentStub,
        toIndex: 0,
      };

      component.onAdd(seededDestinationEvent as any);

      expect(contentListItemFacade.itemUpdated).not.toHaveBeenCalled();
      expect(seededDestinationEvent.cancel).toBeTruthy();
    });
  });

  describe('onClosePopUp', () => {
    it('should set isManageListPopUpVisible to false', () => {
      initComponent();

      component.onClosePopup();

      expect(component.isManageListPopUpVisible).toBeFalsy();
    });
  });

  describe('onListAdded', () => {
    it('should add the list as a root list', () => {
      contentListFacade.selectedList = signal({} as ContentList);
      jest.spyOn(contentListFacade, 'listAdded');
      initComponent();

      const expectedList = {
        description: 'description-1',
        parentId: null,
      } as ContentList;

      component.onListAdded({ description: 'description-1', isRootList: true });

      expect(contentListFacade.listAdded).toHaveBeenCalledWith(component.categories(), expectedList);
    });

    it('should add the list under some other list', () => {
      contentListFacade.selectedList = signal({ id: 'id-1' } as ContentList);
      jest.spyOn(contentListFacade, 'listAdded');
      initComponent();

      const expectedList = {
        description: 'description-1',
        parentId: 'id-1',
      } as ContentList;

      component.onListAdded({ description: 'description-1', isRootList: false });

      expect(contentListFacade.listAdded).toHaveBeenCalledWith(component.categories(), expectedList);
    });

    it('should set the entityId when adding a list', () => {
      contentListFacade.selectedList = signal({} as ContentList);
      jest.spyOn(contentListFacade, 'listAdded');
      initComponent();

      fixture.componentRef.setInput('entityId', 'entity-1');
      fixture.detectChanges();

      const expectedList = {
        description: 'description-1',
        parentId: null,
        entityId: 'entity-1',
      } as ContentList;

      component.onListAdded({ description: 'description-1', isRootList: true });

      expect(contentListFacade.listAdded).toHaveBeenCalledWith(component.categories(), expectedList);
    });

    it('should show success toast when a list has been added with success', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.listAddedSuccess$ = of({} as any);

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationSuccess');

      initComponent();

      const expectedList = {
        description: 'description-1',
        isRootList: false,
      } as listAddedEvent;

      component.onListAdded(expectedList);

      expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
    });

    it('should show error toast when failure on adding list ', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.listAddedFailure$ = of({} as any);

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationFailure');

      initComponent();

      const expectedList = {
        description: 'description-1',
        isRootList: false,
      } as listAddedEvent;

      component.onListAdded(expectedList);

      expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
    });
  });

  describe('onListEdited', () => {
    it('should call contentListFacade listRenamed', () => {
      contentListFacade.selectedList = signal({ id: 'id-1' } as ContentList);
      jest.spyOn(contentListFacade, 'listRenamed');
      initComponent();

      const expectedList = {
        description: 'description-1',
      } as listEditedEvent;

      component.onListEdited(expectedList);

      expect(contentListFacade.listRenamed).toHaveBeenCalledWith('id-1', expectedList.description);
    });

    it('should show success toast when a list has been renamed with success', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.selectedList = signal({ id: 'id-1' } as ContentList);
      contentListFacade.listRenamedSuccess$ = of({} as any);

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationSuccess');

      initComponent();

      const expectedList = {
        description: 'test1',
      } as listEditedEvent;

      component.onListEdited(expectedList);

      expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
    });

    it('should show error toast when a list has not been renamed', () => {
      const contentListTreeFacade = TestBed.inject(ContentListFacade);
      contentListTreeFacade.selectedList = signal({ id: 'id-1' } as ContentList);
      contentListTreeFacade.listRenamedFailure$ = of({} as any);

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationFailure');

      initComponent();

      const expectedList = {
        description: 'test1',
      } as listEditedEvent;

      component.onListEdited(expectedList);

      expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
    });
  });

  describe('List Selection', () => {
    describe('isRowSelected', () => {
      [null, undefined].forEach((value) =>
        it('should return false when tree component is ${value}', () => {
          initComponent();

          const result = component.isRowSelected('', value);

          expect(result).toBeFalsy();
        })
      );

      it('should return false when tree component has no selected row key', () => {
        initComponent();

        const treeMock = {
          isRowSelected() {
            return false;
          },
        };
        const spyOnGetSelectedRowKeys = jest.spyOn(treeMock, 'isRowSelected').mockReturnValue(false);
        const result = component.isRowSelected('123', treeMock);

        expect(result).toBeFalsy();
        expect(spyOnGetSelectedRowKeys).toHaveBeenCalledTimes(1);
      });

      it('should return true when tree component has a selected row key', () => {
        initComponent();

        const treeMock = {
          isRowSelected(rowId: string) {
            return false;
          },
        };
        jest.spyOn(treeMock, 'isRowSelected').mockImplementation((rowId) => rowId === '123456789');
        const result = component.isRowSelected('123456789', treeMock);

        expect(result).toBeTruthy();
        expect(treeMock.isRowSelected).toHaveBeenCalledTimes(1);
      });
    });

    describe('Selection Change', () => {
      [
        {
          selectedList: { id: '1234' },
          newList: [{ id: '123', description: 'test 1' } as ContentList],
          shouldBeCalledTimes: 1,
        },
        {
          selectedList: { id: '1234' },
          newList: [{ id: '1234', description: 'test 1' } as ContentList],
          shouldBeCalledTimes: 0,
        },
        {
          selectedList: { id: '1234' },
          newList: [{ description: 'test 1' } as ContentList, { description: 'list 2' } as ContentList],
          shouldBeCalledTimes: 0,
        },
      ].forEach((testData) => {
        it(`should ${
          testData.shouldBeCalledTimes === 0 ? 'not ' : ''
        }call contentListFacade listSelected, depending if is only one row selected and the content list is currently the selected one`, () => {
          jest.spyOn(contentListFacade, 'listSelected');
          initComponent();

          component.selectedList = signal(testData.selectedList as ContentList);

          component.onSelectionChanged({
            selectedRowsData: testData.newList,
            selectedRowKeys: [],
            component: { navigateToRow() {} },
          } as any);
          fixture.detectChanges();

          expect(contentListFacade.listSelected).toHaveBeenCalledTimes(testData.shouldBeCalledTimes);
        });
      });
    });

    describe('Selection change disabled', () => {
      it('should maintain the current selection when ther flag is enabled and another list was selected', () => {
        jest.spyOn(contentListFacade, 'listSelected');
        initComponent();
        component.isSelectionChangeDisabled = true;
        component.selectedList = signal({ id: '1' } as any);
        fixture.detectChanges();

        const args = {
          selectedRowsData: [{ id: '2' }],
          currentDeselectedRowKeys: ['1'],
          component: { selectRows: () => {} },
        };
        jest.spyOn(args.component, 'selectRows');

        // Act
        component.onSelectionChanged(args as any);

        // Assert
        expect(contentListFacade.listSelected).not.toHaveBeenCalled();
        expect(args.component.selectRows).toHaveBeenLastCalledWith(['1'], false);
      });
    });
  });

  describe('deleteList', () => {
    it('should correctly configure the delete dialog', () => {
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
      initComponent();

      component.toolbarItems[2].itemClicked();

      expect(mepDialogService.customDialog).toHaveBeenCalledWith(
        expect.objectContaining({
          title: `${featureScopeName}.contentListsTree.deleteListDialogTitle`,
          message: `${featureScopeName}.contentListsTree.deleteListDialogDescription`,
        } as MEPDialogOptions)
      );
    });

    it('should open delete dialog', () => {
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);
      const confirmationDialogSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(false),
      });
      initComponent();

      component.toolbarItems[2].itemClicked();

      expect(confirmationDialogSpy).toHaveBeenCalled();
    });

    it('should call contentListFacade deleteList if confirmation is true', () => {
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      jest.spyOn(contentListFacade, 'listDeleted');
      initComponent();

      component.toolbarItems[2].itemClicked();

      expect(contentListFacade.listDeleted).toHaveBeenCalledWith('1234');
    });

    it('should show success toast when a list has been deleted with success', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.listDeletedSuccess$ = of({} as any);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationSuccess');

      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      initComponent();

      component.toolbarItems[2].itemClicked();

      expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
    });

    it('should show error toast when a list has not been deleted', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      contentListFacade.listDeletedFailure$ = of({} as any);
      contentListFacade.selectedList = signal({
        id: '1234',
        description: 'test1',
      } as ContentList);

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationFailure');

      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      initComponent();

      component.toolbarItems[2].itemClicked();

      expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
    });
  });

  describe('moveList', () => {
    let contentListFacade: ContentListFacade;
    let toastService: OperationToastService;

    const componentStub = {
      getVisibleRows() {
        return [
          { data: { id: 'root', parentId: null } },
          { data: { id: 'child1', parentId: 'root' } },
          { data: { id: 'root1', parentId: null } },
        ];
      },
      getNodeByKey() {
        return { data: { id: 'child1', parentId: 'root' } };
      },
      getKeyByRowIndex() {
        return 'child1';
      },
    };

    const eventObject = {
      dropInsideItem: true,
      cancel: false,
      itemData: {
        id: 'child1',
        parentId: 'root',
      } as ContentList,
      component: componentStub,
      toIndex: 2,
    };

    beforeEach(() => {
      contentListFacade = TestBed.inject(ContentListFacade);
      toastService = TestBed.inject(OperationToastService);
    });

    it('should show success toast when a list has been moved with success', () => {
      contentListFacade.listMovedSuccess$ = of({} as any);

      jest.spyOn(toastService, 'toastOnOperationSuccess');

      initComponent();
      component.onAdd(eventObject as any);

      expect(toastService.toastOnOperationSuccess).toHaveBeenCalled();
    });

    it('should show error toast when a list has not been moved', () => {
      contentListFacade.listMovedFailure$ = of({} as any);

      jest.spyOn(toastService, 'toastOnOperationFailure');

      initComponent();
      component.onAdd(eventObject as any);

      expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
      expect(component.expandedRowKeys).toEqual([]);
    });

    it('should show error toast when a list has not been moved because of duplicate name', () => {
      contentListFacade.listMovedDuplicateNameFailure$ = of({} as any);

      jest.spyOn(toastService, 'toastOnOperationFailure');

      initComponent();
      component.onAdd(eventObject as any);

      expect(toastService.toastOnOperationFailure).toHaveBeenCalled();
      expect(component.expandedRowKeys).toEqual([]);
    });
  });

  describe('setCellDescription', () => {
    it('should return the cell text if the list description is not Trimble Recommendations', () => {
      initComponent();

      const result = component.setCellDescription({
        data: {
          id: '123',
          description: 'test',
        } as ContentList,
        text: 'test',
      });

      expect(result).toEqual('test');
    });

    it('should return the translated text if the list description is Trimble Recommendations', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.trimbleRecommendations`) {
          return 'Trimble Recommendations Translation';
        }

        return '' as any;
      });

      initComponent();

      const result = component.setCellDescription({
        data: {
          id: '123',
          description: 'Trimble Recommendations',
        } as ContentList,
        text: 'Trimble Recommendations',
      });

      expect(result).toEqual('Trimble Recommendations Translation');
    });
  });

  describe('customDescriptionSortValue', () => {
    it('should sort lists with description value when lists are user defined lists', () => {
      initComponent();

      const result = component.customDescriptionSortValue({
        id: '123',
        description: 'test',
      } as ContentList);

      expect(result).toEqual('test');
    });

    it('should not sort lists when lists are Trimble Recommendation lists', () => {
      initComponent();

      const result = component.customDescriptionSortValue({
        id: '123',
        description: 'test',
        isSeeded: true,
      } as ContentList);

      expect(result).toEqual(0);
    });
  });

  describe('customOrderKeySortValue', () => {
    it('should sort lists with order key value', () => {
      initComponent();

      const result = component.customOrderKeySortValue({
        id: '123',
        description: 'test',
        orderKey: 1,
      } as ContentList);

      expect(result).toEqual(1);
    });
  });

  describe('View Sanitized Item', () => {
    it('should send an action when sanitization filter is applied and set isPopupVisible to false', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      jest.spyOn(contextFacade, 'showSanitizedContent');
      initComponent();

      component.onViewSanitizedItemsClicked();

      expect(contextFacade.showSanitizedContent).toHaveBeenCalled();
      expect(component.isPopupVisible()).toBeFalsy();
    });
  });

  describe('Tree List Items', () => {
    it('should disable the tree list when sanitized items are shown', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);
      initComponent();

      fixture.detectChanges();

      const treelist = fixture.debugElement.query(By.directive(DxTreeListComponent)).injector.get(DxTreeListComponent);
      expect(treelist.disabled).toBeTruthy();
    });
  });

  describe('Accept All Sanitized Items', () => {
    it('should not show sanitized items notification popup when accept all is clicke', () => {
      initComponent();
      component.isPopupVisible.set(true);

      component.onAcceptAllSanitizedItemsClicked();

      expect(component.isPopupVisible()).toBeFalsy();
    });

    it('should send an action when accept all sanitized items is confirmed', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      jest.spyOn(contextFacade, 'acceptAllSanitizedItems');
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      initComponent();

      component.onAcceptAllSanitizedItemsClicked();

      expect(contextFacade.acceptAllSanitizedItems).toHaveBeenCalled();
    });

    it('should show the sanitized items notification dialog when accept all sanitized items is cancelled', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      const divElement = document.createElement('div');
      jest.spyOn(divElement, 'click');
      jest.spyOn(document, 'querySelector').mockReturnValue(divElement);
      jest.spyOn(contextFacade, 'acceptAllSanitizedItems');
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
      initComponent();

      component.onAcceptAllSanitizedItemsClicked();

      expect(divElement.click).toHaveBeenCalled();
      expect(document.querySelector).toHaveBeenCalledWith('#sanitizedItemsButton');
    });
  });
});
