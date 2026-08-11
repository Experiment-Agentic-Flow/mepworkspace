import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { Assembly, CreateAssemblyRequest } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridOptions, RowMove } from '@hcworkspace/shared/user-interface/mep-grid';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AssembliesGridComponent } from './assemblies-grid.component';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, signal, provideZoneChangeDetection } from '@angular/core';
import { featureScopeName } from '../../transloco.scope';
import { ContentList } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';

@Directive({
  selector: '[mepSpinner]',
  standalone: true,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('AssembliesGridComponent', () => {
  let assembliesFacade: AssembliesFacade;
  let fixture: ComponentFixture<AssembliesGridComponent>;
  let component: AssembliesGridComponent;
  let mepDialogService: MepDialogService;
  let contentListManagementApiMock: ContentListManagementApi;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(async () => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    const mockGridOptions = {
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
      editing: {
        mode: 'cell',
      },
      columnAutoWidth: true,
      toolbarOptions: {
        visible: false,
        items: [],
        reorderItems: { isVisible: signal(true) },
      } as any,
      stateStoring: { enabled: false },
    } as MEPGridOptions;

    contentListManagementApiMock = MockService(ContentListManagementApiService, {
      selectedList$: EMPTY,
      lists$: of([]),
      listsLoaded: signal(false),
    });

    const gridConfigStub = MockService(AssembliesGridConfig, {
      getGridOptions: () => mockGridOptions,
    });

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.assemblies$ = of([]);
    assembliesFacade.selectedAssembly$ = EMPTY;
    assembliesFacade.assembliesLoaded$ = of(false);
    assembliesFacade.isSpinnerVisible$ = of(false);
    assembliesFacade.assemblyMovedSuccess$ = EMPTY;
    assembliesFacade.selectedDesignationInUse$ = of(false);
    assembliesFacade.loadDesignations = jest.fn();
    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    await TestBed.configureTestingModule({
      imports: [AssembliesGridComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: AssembliesGridConfig, useFactory: () => gridConfigStub },
        { provide: MepDialogService, useValue: mepDialogService },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        {
          provide: ContentListManagementApiService,
          useValue: contentListManagementApiMock,
        },
        {
          provide: FeatureFlagsApi,
          useValue: featureFlagsApi,
        },
        {
          provide: UserSettingsApi,
          useValue: MockService(UserSettingsApi),
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
    TestBed.overrideComponent(AssembliesGridComponent, {
      set: {
        imports: [MepSpinnerDirectiveStub, TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initializeComponent() {
    const gridApi = { deactivateReordering: jest.fn() };
    fixture = TestBed.createComponent(AssembliesGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onGridApiReady(gridApi);
    return gridApi;
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set hasNoLists on true if there are no lists in the tree', () => {
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);
      const lists = [];

      contentListManagementApi.lists$ = of(lists);
      initializeComponent();

      expect(component.hasNoLists).toEqual(true);
    });

    it('should set hasNoLists on false if there are lists in the tree', () => {
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);
      const lists = [
        {
          id: '1',
          parentId: 'id1',
          description: 'List1',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '2',
          parentId: 'id2',
          description: 'List2',
          hasChildren: true,
          isSeeded: false,
        },
      ];

      contentListManagementApi.lists$ = of(lists);
      initializeComponent();

      expect(component.hasNoLists).toEqual(false);
    });

    it('should select the assembly in the grid corresponding to the selectedAssembly in state', fakeAsync(() => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const assembly: Assembly = {
        id: '123',
        created: null,
        modified: null,
        description: 'name',
      };
      const assemblies = [
        assembly,
        {
          id: '123',
          created: new Date('2024-12-12'),
          modified: new Date('2024-12-12'),
          description: 'name',
        },
        {
          id: '123',
          created: new Date('2024-10-12'),
          modified: new Date('2024-10-12'),
          description: 'name',
        },
      ];
      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblies$ = of(assemblies);
      initializeComponent();

      component.mepGrid = {
        dxGrid: {
          instance: {
            selectRows: () => {},
          },
        },
      } as any;
      const selectRowsSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'selectRows');

      component.ngOnInit();
      tick(500);
      expect(component.gridOptions.selectedRowKeys).toEqual([assembly.id]);
      expect(selectRowsSpy).toHaveBeenCalledWith([assembly.id], false);
    }));

    it('should set selectedRowKeys empty and selectAssembly to null when data is loaded and selectedAssembly does not exist', () => {
      const assembly = {
        id: '123',
        assemblyDescription: 'assemblyDescription',
        created: null,
        modified: null,
        description: 'name',
      };

      assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>([assembly]);
      assembliesFacade.selectedAssembly$ = of(null);
      contentListManagementApiMock.selectedList$ = of({
        id: '1',
        description: 'fName',
      } as ContentList);

      jest.spyOn(assembliesFacade, 'selectAssembly');

      initializeComponent();

      (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next([assembly]);

      expect(component.gridOptions.selectedRowKeys.length).toEqual(0);

      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith(null);
    });

    describe('on selectedList$ emits', () => {
      it('should call translation for an assembly to display list name if assemblyCategory is not a designation', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');

        const item: ContentList = {
          id: '1',
          parentId: '1',
          description: 'Test Assembly List 1',
          isSeeded: false,
          hasChildren: false,
        };

        contentListManagementApiMock.selectedList$ = of(item);
        initializeComponent();

        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.viewAssemblyInList', {
          list: 'Test Assembly List 1',
        });
      });

      it('should call translation to display list name for a designation if assemblyCategory is a designation', () => {
        const subject = new Subject<ContentList>();
        const translateService = TestBed.inject(TranslocoService);
        const item: ContentList = {
          id: '1',
          parentId: '1',
          description: 'Test Designation List 1',
          isSeeded: false,
          hasChildren: false,
        };

        contentListManagementApiMock.selectedList$ = subject.asObservable();
        initializeComponent();
        component.assemblyCategory = AssemblyCategory.Designation;
        const translateSpy = jest.spyOn(translateService, 'translate');
        subject.next(item);

        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.viewDesignationInList', {
          list: 'Test Designation List 1',
        });
      });

      it('should set selectedListId', () => {
        const item = {
          id: '2',
          parentId: '1',
          description: 'Emergency List 2',
          isSeeded: false,
          hasChildren: false,
        };
        contentListManagementApiMock.selectedList$ = of(item);

        initializeComponent();

        expect(component.selectedListId).toEqual(item.id);
      });

      it('should set hasNoList to true if there are no remainign lists', () => {
        contentListManagementApiMock.lists$ = of([{ id: '1' } as ContentList]);
        contentListManagementApiMock.selectedList$ = of(undefined);

        initializeComponent();

        expect(component.hasNoLists).toEqual(true);
      });

      it('should call assembliesFacade to loadAssemblies', () => {
        const item = {
          id: '2',
          parentId: '1',
          description: 'Emergency List 2',
          isSeeded: false,
          hasChildren: false,
        };
        contentListManagementApiMock.selectedList$ = of(item);
        jest.spyOn(assembliesFacade, 'loadAssemblies');

        initializeComponent();

        expect(assembliesFacade.loadAssemblies).toHaveBeenCalledWith('2');
      });

      it('should call assembliesFacade to loadDesignations when assemblyCategory is a designation', () => {
        const item = {
          id: '2',
          parentId: '1',
          description: 'Emergency List 2',
          isSeeded: false,
          hasChildren: false,
        };

        contentListManagementApiMock.selectedList$ = of(item);
        const loadDesignationsSpy = jest.spyOn(assembliesFacade, 'loadDesignations');
        const loadAssembliesSpy = jest.spyOn(assembliesFacade, 'loadAssemblies');

        fixture = TestBed.createComponent(AssembliesGridComponent);
        component = fixture.componentInstance;
        component.assemblyCategory = AssemblyCategory.Designation;
        fixture.detectChanges();

        component.onGridApiReady({ deactivateReordering: jest.fn() } as any);

        expect(loadDesignationsSpy).toHaveBeenCalledWith('2');
        expect(loadAssembliesSpy).not.toHaveBeenCalled();
      });

      it('should call assembliesFacade to loadAssemblies when assemblyCategory is not a designation', () => {
        const item = {
          id: '2',
          parentId: '1',
          description: 'Emergency List 2',
          isSeeded: false,
          hasChildren: false,
        };

        contentListManagementApiMock.selectedList$ = of(item);
        const loadDesignationsSpy = jest.spyOn(assembliesFacade, 'loadDesignations');
        const loadAssembliesSpy = jest.spyOn(assembliesFacade, 'loadAssemblies');

        fixture = TestBed.createComponent(AssembliesGridComponent);
        component = fixture.componentInstance;
        component.assemblyCategory = AssemblyCategory.Assembly;
        fixture.detectChanges();

        component.onGridApiReady({ deactivateReordering: jest.fn() } as any);

        expect(loadAssembliesSpy).toHaveBeenCalledWith('2');
        expect(loadDesignationsSpy).not.toHaveBeenCalled();
      });

      [null, undefined].forEach((testCase) => {
        it(`should set selected list id on falsy when selected list is ${JSON.stringify(testCase)}`, () => {
          contentListManagementApiMock.selectedList$ = of(testCase);

          initializeComponent();

          expect(component.selectedListId).toBeFalsy();
        });
      });

      [null, undefined].forEach((testCase) => {
        it(`should set hasAssemblies, isSpinnerVisible to false and clear grid data source when selected list is ${JSON.stringify(
          testCase
        )}`, () => {
          const item = {
            id: '2',
            parentId: '1',
            description: 'Emergency List 2',
            isSeeded: false,
            hasChildren: false,
          };
          contentListManagementApiMock.selectedList$ = new BehaviorSubject<ContentList>(item);

          initializeComponent();

          component.isSpinnerVisible = true;
          component.hasAssemblies = true;
          component.gridOptions.dataSource = [{}, {}] as any;

          (contentListManagementApiMock.selectedList$ as BehaviorSubject<ContentList>).next(testCase);

          expect(component.hasAssemblies).toBe(false);
          expect(component.gridOptions.dataSource).toBeNull();
        });
      });
    });

    describe('assemblies$', () => {
      it('should set hasAssemblies to true if there are assemblies', () => {
        const loadedAssemblies = [
          {
            id: '123',
            assemblyDescription: 'assemblyDescription',
            created: null,
            createdBy: 'createdBy',
            modified: null,
            modifiedBy: 'modifiedBy',
            description: 'name',
          },
        ];

        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>(loadedAssemblies);
        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();
        component.hasAssemblies = false;

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next(loadedAssemblies);

        expect(component.hasAssemblies).toBeTruthy();
      });

      it('should set hasAssemblies to false if there are no assemblies', () => {
        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>([]);
        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();
        component.hasAssemblies = true;

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next([]);

        expect(component.hasAssemblies).toBeFalsy();
      });

      it('should set grid data source with loaded assemblies', () => {
        const loadedAssemblies = [
          {
            id: '123',
            assemblyDescription: 'assemblyDescription',
            created: null,
            createdBy: 'createdBy',
            modified: null,
            modifiedBy: 'modifiedBy',
            description: 'name',
          },
        ];
        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>(loadedAssemblies);
        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();
        component.gridOptions.dataSource = [];

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next(loadedAssemblies);

        expect(component.gridOptions.dataSource).toEqual(loadedAssemblies);
      });

      it('should set selectedRowKeys when data is loaded and selectedAssembly is in the dataSource', () => {
        const assembly = {
          id: '123',
          assemblyDescription: 'assemblyDescription',
          created: null,
          modified: null,
          description: 'name',
        };

        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>([assembly]);
        assembliesFacade.selectedAssembly$ = of(assembly);
        contentListManagementApiMock.selectedList$ = of({
          id: '1',
          description: 'fName',
        } as ContentList);

        initializeComponent();

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next([assembly]);

        expect(component.gridOptions.selectedRowKeys[0]).toEqual(assembly.id);
      });
    });

    it('should set listsLoaded on true if list loading is complete', () => {
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);

      contentListManagementApi.listsLoaded = signal(true);
      initializeComponent();

      expect(component.listsLoaded()).toEqual(true);
    });

    it('should show noListsContainer when lists loading is completed and there are no lists', () => {
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);

      contentListManagementApi.listsLoaded = signal(true);
      initializeComponent();

      const noListsContainer = fixture.debugElement.nativeElement.querySelector('#noListsContainer');
      expect(noListsContainer).toBeDefined();
    });

    it('should not show noListsContainer when lists loading is not completed and there are no lists', () => {
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);

      contentListManagementApi.listsLoaded = signal(false);
      initializeComponent();

      const noListsContainer = fixture.debugElement.nativeElement.querySelector('#noListsContainer');
      expect(noListsContainer).toBeNull();
    });

    it('should show assembliesGrid when lists loading is completed and selected list is defined', () => {
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);

      contentListManagementApi.listsLoaded = signal(true);
      contentListManagementApi.selectedList$ = of({} as ContentList);
      assembliesFacade.assemblies$ = of([{} as Assembly]);

      initializeComponent();

      const assembliesGrid = fixture.debugElement.nativeElement.querySelector('#assembliesGrid');
      expect(assembliesGrid).toBeDefined();
    });

    it('should not show assembliesGrid when lists loading is not completed', () => {
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);

      contentListManagementApi.listsLoaded = signal(false);
      initializeComponent();

      const assembliesGrid = fixture.debugElement.nativeElement.querySelector('#assembliesGrid');
      expect(assembliesGrid).toBeNull();
    });
  });

  describe('Grid reload', () => {
    it('should reload the grid on assemblyMovedSuccess', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'loadAssemblies');
      const assemblyMovedSuccessSubject = new Subject<any>();
      assembliesFacade.assemblyMovedSuccess$ = assemblyMovedSuccessSubject;

      initializeComponent();

      // Act
      assemblyMovedSuccessSubject.next({});

      expect(assembliesFacade.loadAssemblies).toHaveBeenCalled();
    });
  });

  describe('Grid configuration-setupGridOptions', () => {
    it('should set grid configurations', () => {
      const assembly: Assembly = {
        id: '123',
        created: null,
        modified: null,
        description: 'name',
      };

      assembliesFacade.assemblies$ = of([assembly]);
      assembliesFacade.selectedAssembly$ = of(assembly);
      contentListManagementApiMock.selectedList$ = of({ id: 'testList' } as ContentList);

      initializeComponent();
      component.hasNoLists = false;
      fixture.detectChanges();

      expect(component.gridOptions.editing.mode).toEqual('cell');
      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.scrolling.columnRenderingMode).toEqual('virtual');
      expect(component.gridOptions.columnAutoWidth).toEqual(true);
      expect(component.gridOptions.stateStoring.enabled).toEqual(true);
      expect(component.gridOptions.rowDragging.group).toEqual('none');
      expect(component.gridOptions.rowDragging.allowDropInsideItem).toBe(false);
      expect(component.gridOptions.rowDragging.allowReordering).toBe(false);
      expect(component.gridOptions.rowDragging.showDragIcons).toBe(false);
      expect(component.gridOptions.rowDragging.container).toEqual('#assembliesGrid');
      expect(component.gridOptions.rowDragging.boundary).toEqual('#assembliesContainer');
      expect(component.gridOptions.rowDragging.scrollSpeed).toEqual(60);
      expect(typeof component.gridOptions.rowDragging.onDragStart).toEqual('function');
    });

    it('should configure the grid toolBar', () => {
      initializeComponent();

      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        expect.objectContaining({
          template: 'customAction',
          location: 'after',
        })
      );

      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        expect.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );

      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        expect.objectContaining({
          template: 'editAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[3]).toEqual(
        expect.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[4]).toEqual(
        expect.objectContaining({
          cssClass: 'displayListName',
          location: 'before',
        })
      );
    });

    it('should use designationsGrid settings key when assemblyCategory is Designation', () => {
      const assembly = { id: '1', name: 'assembly 1' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(assembly);
      contentListManagementApiMock.selectedList$ = of({ id: 'testList' } as ContentList);

      const gridApi = { deactivateReordering: jest.fn() };
      fixture = TestBed.createComponent(AssembliesGridComponent);
      component = fixture.componentInstance;
      component.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();
      component.onGridApiReady(gridApi);

      expect(component.gridOptions.stateStoring.enabled).toEqual(true);
      expect(component.gridOptions.stateStoring.type).toEqual('custom');
      expect(typeof component.gridOptions.stateStoring.customSave).toEqual('function');
      expect(typeof component.gridOptions.stateStoring.customLoad).toEqual('function');
    });

    describe('defaultDeleteToolbarItem', () => {
      it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);
        initializeComponent();

        jest.spyOn(component, 'deleteSelectedAssembly');

        component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

        expect(component.deleteSelectedAssembly).toHaveBeenCalledWith('1');
      });

      [
        {
          tooltip: 'assemblies.assembliesGrid.deleteButtonTooltip',
          assemblyCategory: AssemblyCategory.Assembly,
          designationInUse: false,
        },
        {
          tooltip: 'assemblies.assembliesGrid.deleteDesignationButtonTooltip',
          assemblyCategory: AssemblyCategory.Designation,
          designationInUse: false,
        },
        {
          tooltip: 'assemblies.assembliesGrid.deleteDesignationButtonInUseTooltip',
          assemblyCategory: AssemblyCategory.Designation,
          designationInUse: true,
        },
      ].forEach((testCase) => {
        it(`should provide translated tooltip(${testCase.tooltip}) for deleteAssemblyButton when assemblyCategory is ${testCase.assemblyCategory} and designationInUse is ${testCase.designationInUse}`, () => {
          const translateService = TestBed.inject(TranslocoService);
          const translateSpy = jest.spyOn(translateService, 'translate');

          const assembly = { id: '1' } as Assembly;
          assembliesFacade.selectedAssembly$ = of(assembly);
          assembliesFacade.selectedDesignationInUse$ = of(testCase.designationInUse);

          initializeComponent();
          component.assemblyCategory = testCase.assemblyCategory;

          component.gridOptions.dataSource = [{}, {}] as any;

          let deleteTooltipText = '';
          component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe(
            (tooltipText) => (deleteTooltipText = tooltipText)
          );

          expect(deleteTooltipText).toEqual(testCase.tooltip);
          expect(translateSpy).toHaveBeenCalledWith(testCase.tooltip);
        });
      });

      [
        {
          assemblyCategory: AssemblyCategory.Assembly,
          tooltip: 'assemblies.assembliesGrid.deleteButtonDisabledTooltip',
        },
        {
          assemblyCategory: AssemblyCategory.Designation,
          tooltip: 'assemblies.assembliesGrid.deleteDesignationButtonDisabledTooltip',
        },
      ].forEach((testCase) => {
        it(`should set deleteAssemblyButtonTooltip to ${testCase.tooltip} when no assembly/designation is selected and assemblyCategory is ${testCase.assemblyCategory}`, () => {
          const translateService = TestBed.inject(TranslocoService);
          const translateSpy = jest.spyOn(translateService, 'translate');

          assembliesFacade.selectedAssembly$ = of(null);
          assembliesFacade.selectedDesignationInUse$ = of(false);

          initializeComponent();
          component.assemblyCategory = testCase.assemblyCategory;

          let deleteTooltipText = '';
          component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe(
            (tooltipText) => (deleteTooltipText = tooltipText)
          );

          expect(deleteTooltipText).toEqual(testCase.tooltip);
          expect(translateSpy).toHaveBeenCalledWith(testCase.tooltip);
        });
      });

      [
        {
          assemblyCategory: AssemblyCategory.Assembly,
          designationInUse: false,
          disabled: false,
        },
        {
          assemblyCategory: AssemblyCategory.Designation,
          designationInUse: false,
          disabled: false,
        },
        {
          assemblyCategory: AssemblyCategory.Designation,
          designationInUse: true,
          disabled: true,
        },
      ].forEach((testCase) => {
        it(`should ${testCase.disabled ? 'disable' : 'enable'} deleteAssemblyButton when assemblyCategory is ${testCase.assemblyCategory} and designationInUse is ${testCase.designationInUse}`, (done) => {
          const assembly = { id: '1' } as Assembly;
          assembliesFacade.selectedAssembly$ = of(assembly);
          assembliesFacade.selectedDesignationInUse$ = of(testCase.designationInUse);

          initializeComponent();
          component.assemblyCategory = testCase.assemblyCategory;

          component.gridOptions.dataSource = [{}, {}] as any;

          component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((result) => {
            expect(result).toBe(testCase.disabled);
            done();
          });
        });
      });
    });

    describe('descriptionItem', () => {
      it('should have text translated when list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');

        const assemblyList: ContentList = {
          id: '1',
          parentId: '1',
          description: 'Test Assembly List 1',
          isSeeded: false,
          hasChildren: false,
        };
        contentListManagementApiMock.selectedList$ = of(assemblyList);

        initializeComponent();

        let descriptionItemText = component.gridOptions.toolbarOptions.items[4].text;
        expect(descriptionItemText).toBe('assemblies.assembliesGrid.viewAssemblyInList');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.viewAssemblyInList', {
          list: 'Test Assembly List 1',
        });
      });
    });

    describe('edit assembly', () => {
      it('should be disabled if no rows are selected', () => {
        assembliesFacade.selectedAssembly$ = of(null);
        initializeComponent();

        let expected: boolean;
        component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disabled) => (expected = disabled));

        expect(expected).toEqual(true);
      });

      it('should be enabled if one row is selected while list has more than one item', () => {
        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);
        initializeComponent();

        let expected: boolean;
        component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disabled) => (expected = disabled));

        expect(expected).toEqual(false);
      });

      it('should should call load assembly items when clicked', () => {
        assembliesFacade.selectedAssembly$ = of({ id: 'selectedAssemblyId' } as Assembly);
        jest.spyOn(assembliesFacade, 'loadAssemblyItems');

        initializeComponent();
        component.assemblyCategory = AssemblyCategory.Designation;

        component.gridOptions.toolbarOptions.items[2].itemClicked(undefined);

        expect(assembliesFacade.loadAssemblyItems).toHaveBeenCalledWith(
          'selectedAssemblyId',
          AssemblyCategory.Designation
        );
      });

      it('should provide translated tooltip of editItem when row is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');

        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

        initializeComponent();

        let editTooltipText = '';
        component.gridOptions.toolbarOptions.items[2].tooltipText$.subscribe(
          (tooltipText) => (editTooltipText = tooltipText)
        );

        expect(editTooltipText).toEqual('assemblies.assembliesGrid.editButtonTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.editButtonTooltip');
      });

      it('should provide translated tooltip of editItem when NO row is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');

        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();

        let editTooltipText = '';
        component.gridOptions.toolbarOptions.items[2].tooltipText$.subscribe(
          (tooltipText) => (editTooltipText = tooltipText)
        );

        expect(editTooltipText).toEqual('assemblies.assembliesGrid.editButtonDisabledTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.editButtonDisabledTooltip');
      });

      it('should provide translated tooltip of designation editItem when row is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');

        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

        initializeComponent();
        component.assemblyCategory = AssemblyCategory.Designation;

        let editTooltipText = '';
        component.gridOptions.toolbarOptions.items[2].tooltipText$.subscribe(
          (tooltipText) => (editTooltipText = tooltipText)
        );

        expect(editTooltipText).toEqual('assemblies.assembliesGrid.editDesignationButtonTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.editDesignationButtonTooltip');
      });

      it('should provide translated tooltip of designation editItem when NO row is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');

        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();
        component.assemblyCategory = AssemblyCategory.Designation;

        let editTooltipText = '';
        component.gridOptions.toolbarOptions.items[2].tooltipText$.subscribe(
          (tooltipText) => (editTooltipText = tooltipText)
        );

        expect(editTooltipText).toEqual('assemblies.assembliesGrid.editDesignationButtonDisabledTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.editDesignationButtonDisabledTooltip');
      });
    });
  });

  describe('create assembly', () => {
    it('should call createAssembly() on the createAssembly button click', () => {
      initializeComponent();

      jest.spyOn(component, 'createAssembly');
      component.gridOptions.toolbarOptions.items[3].itemClicked(undefined);

      expect(component.createAssembly).toHaveBeenCalled();
    });
  });

  it('should remove loading spinner when data is loaded', () => {
    const assembly = {
      id: '123',
      assemblyDescription: 'assemblyDescription',
      created: null,
      modified: null,
      description: 'name',
    };

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedAssembly$ = of(assembly);

    initializeComponent();

    expect(component.isSpinnerVisible).toBeFalsy();
  });

  it('hasAssemblies should be false if there are no assemblies', () => {
    assembliesFacade.selectedAssembly$ = of(null);

    initializeComponent();

    expect(component.hasAssemblies).toBeFalsy();
  });

  describe('onRowDblClick', () => {
    it('should load assembly items', () => {
      assembliesFacade.selectedAssembly$ = of({ id: 'selectedAssemblyId' } as Assembly);
      jest.spyOn(assembliesFacade, 'loadAssemblyItems');

      initializeComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      component.onRowDblClick({ selectedRowsData: [{ id: 'selectedAssemblyId' }] } as any);
      expect(assembliesFacade.loadAssemblyItems).toHaveBeenCalledWith(
        'selectedAssemblyId',
        AssemblyCategory.Designation
      );
    });
  });

  describe('deleteSelectedAssembly', () => {
    [true, false].forEach((value) =>
      it('should not change isSpinnerVisible value if deleteConfirmationDialog result is false', () => {
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

        initializeComponent();
        component.mepGrid = {
          dxGrid: {
            instance: {
              getRowIndexByKey: () => {},
              deleteRow: () => {},
              getDataSource: () => {},
              getSelectedRowsData: () => {},
              getSelectedRowKeys: () => {},
            },
            selectedRowKeys: [],
          },
        } as any;

        jest.spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
        jest.spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');

        component.isSpinnerVisible = value;
        component.deleteSelectedAssembly('1');

        expect(component.isSpinnerVisible).toEqual(value);
      })
    );

    [{ category: AssemblyCategory.Assembly }, { category: AssemblyCategory.Designation }].forEach(
      (assemblyCategory) => {
        it('should call change deleteAssembly from AssembliesFacade if deleteConfirmationDialog result is true', () => {
          jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
          jest.spyOn(assembliesFacade, 'deleteAssembly');

          initializeComponent();

          component.mepGrid = {
            dxGrid: {
              instance: {
                getRowIndexByKey: () => {},
                deleteRow: () => {},
                getDataSource: () => {},
                getSelectedRowsData: () => {},
                getSelectedRowKeys: () => {},
              },
              selectedRowKeys: [],
            },
          } as any;

          jest.spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
          jest.spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');
          component.assemblyCategory = assemblyCategory.category;
          component.deleteSelectedAssembly('1');

          expect(assembliesFacade.deleteAssembly).toHaveBeenCalledWith('1', assemblyCategory.category);
        });
      }
    );

    it('should correctly configure the delete dialog', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

      initializeComponent();
      component.deleteSelectedAssembly('1');

      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        message: 'assemblies.assembliesGrid.permanentlyDeleteAssembly',
        primaryButtonText: 'assemblies.deleteConfirmButtonText',
        secondaryButtonText: 'assemblies.deleteCancelButtonText',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
      } as MEPDialogOptions);
    });
  });

  describe('onSelectionChanged', () => {
    it('should do nothing when no rows are selected', () => {
      jest.spyOn(assembliesFacade, 'selectAssembly');

      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(assembliesFacade.selectAssembly).not.toHaveBeenCalled();
    });

    it('should set selectedAssemblyId to provided value from event', () => {
      jest.spyOn(assembliesFacade, 'selectAssembly');

      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith({ id: '1' } as Assembly);
    });

    it('should set the selectedAssembly in the state with the provided value from event', () => {
      jest.spyOn(assembliesFacade, 'selectAssembly');

      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      const assembly = { id: '1' } as Assembly;
      component.gridOptions.onSelectionChanged({ selectedRowsData: [assembly] } as any);

      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith(assembly);
    });

    it('should enable delete button when an assembly is selected', fakeAsync(() => {
      const selectedAssemblySubject = new BehaviorSubject<Assembly | null>(null);
      assembliesFacade.selectedAssembly$ = selectedAssemblySubject.asObservable();

      initializeComponent();

      let disableState: boolean;
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((state) => {
        disableState = state;
      });
      expect(disableState).toBe(true);

      selectedAssemblySubject.next({ id: '1' } as Assembly);
      tick();

      expect(disableState).toBe(false);
    }));
  });

  describe('createAssembly', () => {
    it('should call createAssembly in assembliesFacade', () => {
      jest.spyOn(assembliesFacade, 'createAssembly');

      initializeComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      component.createAssembly();

      expect(assembliesFacade.createAssembly).toHaveBeenCalledWith(AssemblyCategory.Designation);
    });
  });

  describe('setToolbarItems', () => {
    it('should configure the toolbar', () => {
      initializeComponent();
      component.setToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        expect.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
      expect(component.toolbarItems[1]).toEqual(
        expect.objectContaining({
          location: 'before',
          cssClass: 'displayListName',
        })
      );
    });

    it('should call translate for create tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      initializeComponent();

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.createAssemblyButton');
    });

    it('should set the button text to designation when assemblyCategory is designation', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      initializeComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.createDesignationButton');
    });

    it('should call createAssembly when create designation button is clicked', () => {
      initializeComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      const spyCreateAssembly = jest.spyOn(component, 'createAssembly');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyCreateAssembly).toHaveBeenCalled();
    });

    it('should call createAssembly when item clicked', () => {
      initializeComponent();
      const spyCreateAssembly = jest.spyOn(component, 'createAssembly');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyCreateAssembly).toHaveBeenCalled();
    });
  });

  describe('onDragStart', () => {
    it('should call selectAssembly from assembliesFacade', () => {
      jest.spyOn(assembliesFacade, 'selectAssembly');

      initializeComponent();
      component.mepGrid = {
        dxGrid: {
          instance: {
            getDataSource: () => {},
            selectRows: () => {},
          },
        },
      } as any;
      const assembly1 = {
        id: '123',
      } as Assembly;
      const assembly2 = {
        id: '12345',
      } as Assembly;
      const dataSource = { items: () => {} };
      dataSource.items = jest.fn().mockReturnValue([assembly1, assembly2]);
      component.mepGrid.dxGrid.instance.getDataSource = jest.fn().mockImplementation(() => dataSource);
      component.draggedRowIndex = 0;

      component.onDragStart({ fromIndex: 1 });

      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith(assembly2);
    });
  });

  describe('duplicate assembly', () => {
    it('should be disabled if no rows are selected', () => {
      assembliesFacade.selectedAssembly$ = of(null);

      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected while list has more than one item', () => {
      assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

      initializeComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as any;

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));

      expect(expected).toEqual(false);
    });

    it('should call duplicateAssembly from assembliesFacade on the duplicate assembly button click', () => {
      const selectedAssembly = {
        id: '1',
        description: 'Dummy Description',
        assemblyType: AssemblyType.Count,
      } as Assembly;

      assembliesFacade.selectedAssembly$ = of(selectedAssembly as Assembly);
      jest.spyOn(assembliesFacade, 'duplicateAssembly');

      initializeComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.gridOptions.dataSource = [{}, {}, selectedAssembly] as any;
      component.selectedListId = 'listId';

      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);
      const expected: CreateAssemblyRequest = {
        assemblyId: '1',
        description: 'Dummy Description',
        listId: 'listId',
        assemblyCategory: AssemblyCategory.Designation,
        assemblyType: AssemblyType.Count,
      };
      expect(assembliesFacade.duplicateAssembly).toHaveBeenCalledWith(expected);
    });

    it('should provide tooltip text of duplicateItem when assembly is selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

      initializeComponent();

      let duplicateTooltipText = '';
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe(
        (tooltipText) => (duplicateTooltipText = tooltipText)
      );

      expect(duplicateTooltipText).toEqual('assemblies.assembliesGrid.duplicateButtonTooltip');
      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.duplicateButtonTooltip');
    });

    it('should provide disabled tooltip text of duplicateItem when assembly is not selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      assembliesFacade.selectedAssembly$ = of(null);

      initializeComponent();

      let duplicateTooltipText = '';
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe(
        (tooltipText) => (duplicateTooltipText = tooltipText)
      );

      expect(duplicateTooltipText).toEqual('assemblies.assembliesGrid.duplicateButtonDisabledTooltip');
      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.duplicateButtonDisabledTooltip');
    });

    it('should provide tooltip text of duplicateItem when designation is selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

      initializeComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      let duplicateTooltipText = '';
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe(
        (tooltipText) => (duplicateTooltipText = tooltipText)
      );

      expect(duplicateTooltipText).toEqual('assemblies.assembliesGrid.duplicateDesignationButtonTooltip');
      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.duplicateDesignationButtonTooltip');
    });

    it('should provide disabled tooltip text of duplicateItem when designation is not selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      assembliesFacade.selectedAssembly$ = of(null);

      initializeComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      let duplicateTooltipText = '';
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe(
        (tooltipText) => (duplicateTooltipText = tooltipText)
      );

      expect(duplicateTooltipText).toEqual('assemblies.assembliesGrid.duplicateDesignationButtonDisabledTooltip');
      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.duplicateDesignationButtonDisabledTooltip');
    });

    it('deactivate item reordering', () => {
      assembliesFacade.selectedAssembly$ = of({
        id: '1',
        description: 'Dummy Description',
      } as Assembly);

      var gridApi = initializeComponent();

      // Act
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(gridApi.deactivateReordering).toHaveBeenCalled();
    });
  });

  describe('Assemblies Reordering', () => {
    it('should reordering items be enabled', () => {
      initializeComponent();

      expect(component.gridOptions.toolbarOptions.reorderItems.isVisible()).toBeTruthy();
    });
  });

  describe('Assembly moved', () => {
    it('should move an assembly at the specified position', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'moveAssembly');

      initializeComponent();

      // Act
      const rowMoved = {
        lowerBoundKey: 'B',
        upperBoundKey: 'C',
        itemToMove: { id: 'A' } as Assembly,
      } as RowMove;
      component.onRowMoved(rowMoved);
      fixture.detectChanges();

      // Assert
      expect(assembliesFacade.moveAssembly).toHaveBeenCalledWith(rowMoved.itemToMove.id, 'B', 'C');
    });
  });
});
