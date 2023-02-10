import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, throwError } from 'rxjs';

import { AssembliesGridComponent } from './assemblies-grid.component';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

describe('AssembliesGridComponent', () => {
  let assembliesFacade: AssembliesFacade;
  let assembliesService: AssembliesService;
  let fixture: ComponentFixture<AssembliesGridComponent>;
  let component: AssembliesGridComponent;
  let mepDialogService: MepDialogService;

  beforeEach(async () => {
    const mockGridOptions = {
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
      editing: {
        mode: 'cell',
      },
      columnAutoWidth: false,
      toolbarOptions: {
        visible: false,
        items: [],
      } as any,
      stateStoring: { enabled: true },
    } as MEPGridOptions;
    const gridConfigStub = MockService(AssembliesGridConfig, {
      getGridOptions: () => mockGridOptions,
    });

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.selectedFolder$ = EMPTY;
    assembliesFacade.folders$ = of([]);
    assembliesFacade.assemblies$ = of([]);
    assembliesFacade.selectedAssembly$ = EMPTY;
    assembliesFacade.isAssemblyMovedSuccessfully$ = of(false);
    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    assembliesService = MockService(AssembliesService);
    spyOnAllFunctions(assembliesService);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AssembliesGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssembliesGridConfig, useFactory: () => gridConfigStub },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
        {
          provide: AssembliesService,
          useValue: assembliesService,
        },
      ],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(AssembliesGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set hasNoFolders on true if there are no folders in the tree', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const folders = [];
      assembliesFacade.folders$ = of(folders);
      initializeComponent();

      expect(component.hasNoFolders).toEqual(true);
    });

    it('should set hasNoFolders on true if there are no folders in the tree', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const folders = [
        {
          id: '1',
          path: 'path1',
          parentId: 'id1',
          folderName: 'Folder1',
          hasItems: true,
        },
        {
          id: '2',
          path: 'path2',
          parentId: 'id2',
          folderName: 'Folder2',
          hasItems: true,
        },
      ];
      assembliesFacade.folders$ = of(folders);
      initializeComponent();

      expect(component.hasNoFolders).toEqual(false);
    });

    it('should set hasNoFolders on true if the folder has the parentId equal to null', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const folders = [
        {
          id: '1',
          path: 'path1',
          parentId: null,
          folderName: 'Folder1',
          hasItems: true,
        },
      ];
      assembliesFacade.folders$ = of(folders);
      initializeComponent();

      expect(component.hasNoFolders).toEqual(true);
    });

    it('should call deleteRow when isAssemblyMovedSuccessfully$ is true and draggedRowIndex is >= 0', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.isAssemblyMovedSuccessfully$ = of(true);
      initializeComponent();

      component.draggedRowIndex = 1;
      component.mepGrid = {
        dxGrid: {
          instance: {
            deleteRow: () => {},
          },
        },
      } as any;
      const deleteRowSpy = spyOn(component.mepGrid.dxGrid.instance, 'deleteRow');

      component.ngOnInit();

      expect(deleteRowSpy).toHaveBeenCalledWith(1);
    });

    it('should not call deleteRow when isAssemblyMovedSuccessfully$ is false', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.isAssemblyMovedSuccessfully$ = of(false);
      initializeComponent();

      component.draggedRowIndex = 1;
      component.mepGrid = {
        dxGrid: {
          instance: {
            deleteRow: () => {},
          },
        },
      } as any;
      const deleteRowSpy = spyOn(component.mepGrid.dxGrid.instance, 'deleteRow');

      component.ngOnInit();

      expect(deleteRowSpy).not.toHaveBeenCalled();
    });

    it('should not call deleteRow when draggedRowIndex is >= 0', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.isAssemblyMovedSuccessfully$ = of(true);
      initializeComponent();

      component.draggedRowIndex = -1;
      component.mepGrid = {
        dxGrid: {
          instance: {
            deleteRow: () => {},
          },
        },
      } as any;
      const deleteRowSpy = spyOn(component.mepGrid.dxGrid.instance, 'deleteRow');

      component.ngOnInit();

      expect(deleteRowSpy).not.toHaveBeenCalled();
    });

    it('should select the assembly in the grid corresponding to the selectedAssembly in state', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const assembly: Assembly = {
        id: '123',
        path: '',
        createdDate: null,
        createdBy: 'createdBy',
        modifiedDate: null,
        modifiedBy: 'modifiedBy',
        assetName: 'name',
      };
      assembliesFacade.selectedAssembly$ = of(assembly);
      initializeComponent();

      component.mepGrid = {
        dxGrid: {
          instance: {
            selectRows: () => {},
          },
        },
      } as any;
      const selectRowsSpy = spyOn(component.mepGrid.dxGrid.instance, 'selectRows');

      component.ngOnInit();

      expect(selectRowsSpy).toHaveBeenCalledWith([assembly.id], false);
    });

    it('should deselect all assemblies in the grid when there is no selectedAssembly in state', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);

      assembliesFacade.selectedAssembly$ = of(null);
      initializeComponent();

      component.mepGrid = {
        dxGrid: {
          instance: {
            selectRows: () => {},
          },
        },
      } as any;
      const selectRowsSpy = spyOn(component.mepGrid.dxGrid.instance, 'selectRows');

      component.ngOnInit();

      expect(selectRowsSpy).toHaveBeenCalledWith([undefined], false);
    });

    describe('on selectedFolder$ emits', () => {
      it('should call translation to display folder name', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate');

        const item: AssemblyFolder = {
          id: '1',
          parentId: '1',
          folderName: 'Test Assembly Folder 1',
          path: 'path',
          hasItems: false,
        };

        assembliesFacade.selectedFolder$ = of(item);
        initializeComponent();

        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.viewAssemblyInFolder', {
          folder: 'Test Assembly Folder 1',
        });
      });

      it('should set selectedFolderId', () => {
        const item = {
          id: '2',
          parentId: '1',
          folderName: 'Emergency Folder 2',
          path: 'path',
          hasItems: false,
        };
        assembliesFacade.selectedFolder$ = of(item);

        initializeComponent();

        expect(component.selectedFolderId).toEqual(item.id);
      });

      it('should call assembliesFacade to loadAssemblies', () => {
        const item = {
          id: '2',
          parentId: '1',
          folderName: 'Emergency Folder 2',
          path: 'path',
          hasItems: false,
        };
        assembliesFacade.selectedFolder$ = of(item);

        initializeComponent();

        expect(assembliesFacade.loadAssemblies).toHaveBeenCalledWith('2');
      });

      it('should make the spinner visible and put assembliesLoaded on false', () => {
        const item = {
          id: '2',
          parentId: '1',
          folderName: 'Emergency Folder 2',
          path: 'path',
          hasItems: false,
        };

        assembliesFacade.selectedFolder$ = new BehaviorSubject<AssemblyFolder>(item);

        initializeComponent();

        component.isSpinnerVisible = false;
        component.assembliesLoaded = true;

        const item1: AssemblyFolder = {
          id: '3',
          parentId: '1',
          folderName: 'Emergency Folder 22',
          path: 'path2',
          hasItems: false,
        };

        (assembliesFacade.selectedFolder$ as BehaviorSubject<AssemblyFolder>).next(item1);

        expect(component.isSpinnerVisible).toBeTrue();
        expect(component.assembliesLoaded).toBeFalse();
      });

      [null, undefined].forEach((testCase) => {
        it(`should set selected folder id on falsy when selected folder is ${JSON.stringify(testCase)}`, () => {
          assembliesFacade.selectedFolder$ = of(testCase);

          initializeComponent();

          expect(component.selectedFolderId).toBeFalsy();
        });
      });

      [null, undefined].forEach((testCase) => {
        it(`should set hasAssemblies, isSpinnerVisible and assembliesLoaded to false and clear grid data source when selected folder is ${JSON.stringify(
          testCase
        )}`, () => {
          const item = {
            id: '2',
            parentId: '1',
            folderName: 'Emergency Folder 2',
            path: 'path',
            hasItems: false,
          };
          assembliesFacade.selectedFolder$ = new BehaviorSubject<AssemblyFolder>(item);

          initializeComponent();

          component.isSpinnerVisible = true;
          component.hasAssemblies = true;
          component.assembliesLoaded = true;
          component.gridOptions.dataSource = [{}, {}] as any;

          (assembliesFacade.selectedFolder$ as BehaviorSubject<AssemblyFolder>).next(testCase);

          expect(component.hasAssemblies).toBeFalse();
          expect(component.isSpinnerVisible).toBeFalse();
          expect(component.assembliesLoaded).toBeFalse();
          expect(component.gridOptions.dataSource).toBeNull();
        });
      });
    });

    describe('assemblies$', () => {
      it('should set assembliesLoaded to true', () => {
        const loadedAssemblies = [
          {
            id: '123',
            path: '',
            assemblyDescription: 'assemblyDescription',
            createdDate: null,
            createdBy: 'createdBy',
            modifiedDate: null,
            modifiedBy: 'modifiedBy',
            assetName: 'name',
          },
          {
            id: '123548',
            path: '',
            assemblyDescription: 'assemblyDescription',
            createdDate: null,
            createdBy: 'createdBy',
            modifiedDate: null,
            modifiedBy: 'modifiedBy',
            assetName: 'name',
          }
        ];
        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>(loadedAssemblies);
        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();
        component.assembliesLoaded = false;

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next(loadedAssemblies);

        expect(component.assembliesLoaded).toBeTruthy();
      });

      it('should set hasAssemblies to true if there are assemblies', () => {
        const loadedAssemblies = [
          {
            id: '123',
            path: '',
            assemblyDescription: 'assemblyDescription',
            createdDate: null,
            createdBy: 'createdBy',
            modifiedDate: null,
            modifiedBy: 'modifiedBy',
            assetName: 'name',
          }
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
            path: '',
            assemblyDescription: 'assemblyDescription',
            createdDate: null,
            createdBy: 'createdBy',
            modifiedDate: null,
            modifiedBy: 'modifiedBy',
            assetName: 'name',
          }
        ]
        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>(loadedAssemblies);
        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();
        component.gridOptions.dataSource = [];

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next(loadedAssemblies);

        expect(component.gridOptions.dataSource).toEqual(loadedAssemblies);
      })

      it('should set selectedRowKeys when data is loaded and selectedAssembly is in the dataSource', () => {
        const assembly = {
          id: '123',
          path: '',
          assemblyDescription: 'assemblyDescription',
          createdDate: null,
          createdBy: 'createdBy',
          modifiedDate: null,
          modifiedBy: 'modifiedBy',
          assetName: 'name',
        };

        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>([assembly]);
        assembliesFacade.selectedAssembly$ = of(assembly);
        assembliesFacade.selectedFolder$ = of({
          id: '1',
          folderName: 'fName',
        } as AssemblyFolder);

        initializeComponent();

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next([assembly]);

        expect(component.gridOptions.selectedRowKeys[0]).toEqual(assembly.id);
      });

      it('should set selectedRowKeys empty when data is loaded and selectedAssembly does not exist', () => {
        const assembly = {
          id: '123',
          path: '',
          assemblyDescription: 'assemblyDescription',
          createdDate: null,
          createdBy: 'createdBy',
          modifiedDate: null,
          modifiedBy: 'modifiedBy',
          assetName: 'name',
        };

        assembliesFacade.assemblies$ = new BehaviorSubject<Assembly[]>([assembly]);
        assembliesFacade.selectedAssembly$ = of(null);
        assembliesFacade.selectedFolder$ = of({
          id: '1',
          folderName: 'fName',
        } as AssemblyFolder);

        initializeComponent();

        (assembliesFacade.assemblies$ as BehaviorSubject<Assembly[]>).next([assembly]);

        expect(component.gridOptions.selectedRowKeys.length).toEqual(0);
      });
    });
  });

  describe('Grid configuration-setupGridOptions', () => {
    it('should set grid configurations', () => {
      const assembly: Assembly = {
        id: '123',
        path: '',
        createdDate: null,
        createdBy: 'createdBy',
        modifiedDate: null,
        modifiedBy: 'modifiedBy',
        assetName: 'name',
      };

      assembliesFacade.assemblies$ = of([assembly])
      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.selectedFolder$ = of({ id: 'testFolder' } as AssemblyFolder);

      initializeComponent();
      component.hasNoFolders = false;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      expect(mepGrid.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.columnRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.columnAutoWidth).toEqual(false);
      expect(mepGrid.gridOptions.stateStoring.enabled).toEqual(false);
      expect(mepGrid.gridOptions.rowDragging.group).toEqual('none');
      expect(mepGrid.gridOptions.rowDragging.allowDropInsideItem).toBeFalse();
      expect(mepGrid.gridOptions.rowDragging.allowReordering).toBeFalse();
      expect(mepGrid.gridOptions.rowDragging.showDragIcons).toBeFalse();
      expect(mepGrid.gridOptions.rowDragging.container).toEqual('#assembliesGrid');
      expect(typeof mepGrid.gridOptions.rowDragging.onDragStart).toEqual('function');
    });

    it('should configure the grid toolBar', () => {
      initializeComponent();

      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          template: 'customAction',
          location: 'after',
        })
      );

      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({
          template: 'customAction',
          location: 'after',
        })
      );

      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[3]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[4]).toEqual(
        jasmine.objectContaining({
          cssClass: 'displayFolderName',
          location: 'before',
        })
      );
    });

    describe('defaultDeleteToolbarItem', () => {
      it('should provide translated tooltip of deleteItem when assembly is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate').and.callThrough();
        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

        initializeComponent();

        let deleteTooltipText = '';
        component.gridOptions.toolbarOptions.items[2].tooltipText$.subscribe(
          (tooltipText) => (deleteTooltipText = tooltipText)
        );

        expect(deleteTooltipText).toEqual('en.assemblies.assembliesGrid.deleteButtonTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonTooltip');
      });

      it('should provide translated tooltip of deleteItem when NO assembly is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate').and.callThrough();
        assembliesFacade.selectedAssembly$ = of(undefined);

        initializeComponent();

        let deleteTooltipText = '';
        component.gridOptions.toolbarOptions.items[2].tooltipText$.subscribe(
          (tooltipText) => (deleteTooltipText = tooltipText)
        );

        expect(deleteTooltipText).toEqual('en.assemblies.assembliesGrid.deleteButtonDisabledTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonDisabledTooltip');
      });

      it('should be disabled if no rows are selected', (done) => {
        assembliesFacade.selectedAssembly$ = of(null);
        initializeComponent();

        component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((result) => {
          expect(result).toBeTrue();
          done();
        });
      });

      it('should be enabled if have a selected assembly', (done) => {
        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);
        initializeComponent();

        component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((result) => {
          expect(result).toBeFalse();
          done();
        });
      });

      it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);
        initializeComponent();

        spyOn(component, 'deleteSelectedAssembly');

        component.gridOptions.toolbarOptions.items[2].itemClicked(undefined);

        expect(component.deleteSelectedAssembly).toHaveBeenCalledWith('1');
      });
    });

    describe('folderNameItem', () => {
      it('should have text translated when folder is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate').and.callThrough();

        const assemblyFolder: AssemblyFolder = {
          id: '1',
          parentId: '1',
          folderName: 'Test Assembly Folder 1',
          path: 'path',
          hasItems: false,
        };
        assembliesFacade.selectedFolder$ = of(assemblyFolder);

        initializeComponent();

        let folderNameItemText = component.gridOptions.toolbarOptions.items[4].text;
        expect(folderNameItemText).toBe('en.assemblies.assembliesGrid.viewAssemblyInFolder');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.viewAssemblyInFolder', {
          folder: 'Test Assembly Folder 1',
        });
      });
    });

    describe('edit assembly', () => {
      it('should be disabled if no rows are selected', () => {
        assembliesFacade.selectedAssembly$ = of(null);
        initializeComponent();

        let expected: boolean;
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));

        expect(expected).toEqual(true);
      });

      it('should be enabled if one row is selected while list has more than one item', () => {
        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);
        initializeComponent();

        let expected: boolean;
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));

        expect(expected).toEqual(false);
      });

      it('should should call load assembly items when clicked', () => {
        assembliesFacade.selectedAssembly$ = of({ id: 'selectedAssemblyId' } as Assembly);
        initializeComponent();

        component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

        expect(assembliesFacade.loadAssemblyItems).toHaveBeenCalledWith('selectedAssemblyId');
      });

      it('should provide translated tooltip of editItem when row is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate').and.callThrough();

        assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

        initializeComponent();

        let editTooltipText = '';
        component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe(
          (tooltipText) => (editTooltipText = tooltipText)
        );

        expect(editTooltipText).toEqual('en.assemblies.assembliesGrid.editButtonTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.editButtonTooltip');
      });

      it('should provide translated tooltip of editItem when NO row is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate').and.callThrough();

        assembliesFacade.selectedAssembly$ = of(null);

        initializeComponent();

        let editTooltipText = '';
        component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe(
          (tooltipText) => (editTooltipText = tooltipText)
        );

        expect(editTooltipText).toEqual('en.assemblies.assembliesGrid.editButtonDisabledTooltip');
        expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.editButtonDisabledTooltip');
      });
    });
  });

  describe('create assembly', () => {
    it('should call createAssembly() on the createAssembly button click', () => {
      initializeComponent();

      spyOn(component, 'createAssembly');
      component.gridOptions.toolbarOptions.items[3].itemClicked(undefined);

      expect(component.createAssembly).toHaveBeenCalled();
    });
  });

  it('should remove loading spinner when data is loaded', () => {
    const assembly = {
      id: '123',
      path: '',
      assemblyDescription: 'assemblyDescription',
      createdDate: null,
      createdBy: 'createdBy',
      modifiedDate: null,
      modifiedBy: 'modifiedBy',
      assetName: 'name',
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
      initializeComponent();

      component.onRowDblClick({ selectedRowsData: [{ id: 'selectedAssemblyId' }] } as any);
      expect(assembliesFacade.loadAssemblyItems).toHaveBeenCalledWith('selectedAssemblyId');
    });
  });

  describe('deleteRowFromGridDataSource', () => {
    it('should remove row from grid instance', () => {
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

      const dataSource = { items: () => {} };
      dataSource.items = jasmine.createSpy().and.returnValue({ length: 3 });
      component.mepGrid.dxGrid.instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);

      const getRowIndexByKeySpy = spyOn(component.mepGrid.dxGrid.instance, 'getRowIndexByKey').and.returnValue(123456);
      const deleteRowSpy = spyOn(component.mepGrid.dxGrid.instance, 'deleteRow');

      component.deleteRowFromGridDataSource('');

      expect(getRowIndexByKeySpy).toHaveBeenCalledTimes(1);
      expect(deleteRowSpy).toHaveBeenCalledWith(123456);
    });

    it(`should set 'hasAssemblies' to true when mepGrid has more then 1 item`, () => {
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

      const dataSource = { items: () => {} };
      dataSource.items = jasmine.createSpy().and.returnValue({ length: 3 });
      component.mepGrid.dxGrid.instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);

      const getRowIndexByKeySpy = spyOn(component.mepGrid.dxGrid.instance, 'getRowIndexByKey').and.returnValue(123456);
      const deleteRowSpy = spyOn(component.mepGrid.dxGrid.instance, 'deleteRow');

      component.hasAssemblies = false;
      component.deleteRowFromGridDataSource('');

      expect(getRowIndexByKeySpy).toHaveBeenCalledTimes(1);
      expect(deleteRowSpy).toHaveBeenCalledWith(123456);
      expect(component.mepGrid.dxGrid.instance.getDataSource().items().length).toEqual(3);
      expect(component.hasAssemblies).toBeTruthy();
    });

    it(`should set 'hasAssemblies' to false when mepGrid has 1 item or less`, () => {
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

      const dataSource = { items: () => {} };
      dataSource.items = jasmine.createSpy().and.returnValue({ length: 1 });
      component.mepGrid.dxGrid.instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);

      const getRowIndexByKeySpy = spyOn(component.mepGrid.dxGrid.instance, 'getRowIndexByKey').and.returnValue(123456);
      const deleteRowSpy = spyOn(component.mepGrid.dxGrid.instance, 'deleteRow');

      component.hasAssemblies = true;
      component.deleteRowFromGridDataSource('');

      expect(getRowIndexByKeySpy).toHaveBeenCalledTimes(1);
      expect(deleteRowSpy).toHaveBeenCalledWith(123456);
      expect(component.mepGrid.dxGrid.instance.getDataSource().items().length).toEqual(1);
      expect(component.hasAssemblies).toBeFalsy();
    });
  });

  describe('deleteSelectedAssembly', () => {
    [true, false].forEach((value) =>
      it('should not change isSpinnerVisible value if deleteConfirmationDialog result is false', () => {
        spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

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

        spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
        spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');

        component.isSpinnerVisible = value;
        component.deleteSelectedAssembly('1');

        expect(component.isSpinnerVisible).toEqual(value);
      })
    );

    it('should call change deleteAssembly', () => {
      spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });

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

      spyOn(component, 'deleteRowFromGridDataSource');
      const deleteAssemblySpy = spyOn(component, 'deleteSelectedAssemblyAction');

      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');

      component.deleteSelectedAssembly('1');

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
    });

    it('should correctly configure the delete dialog', () => {
      spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

      initializeComponent();
      component.deleteSelectedAssembly('1');

      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        message: 'en.assemblies.assembliesGrid.permanentlyDeleteAssembly',
        primaryButtonText: 'en.assemblies.deleteConfirmButtonText',
        secondaryButtonText: 'en.assemblies.deleteCancelButtonText',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
      } as MEPDialogOptions);
    });
  });

  describe('deleteSelectedAssemblyAction', () => {
    it('should enter on success subscription when deleteAssembly was successful', () => {
      const deleteAssemblySpy = (assembliesService.deleteAssembly as jasmine.Spy).and.returnValue(of(true));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSuccessSpy = spyOn(toastService, 'success');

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

      const deleteRowFromGridDataSourceSpy = spyOn(component, 'deleteRowFromGridDataSource');

      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      const getSelectedRowKeysSpy = spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue([
        'selectedRowKey',
      ] as any);

      component.deleteSelectedAssemblyAction('1');

      expect(deleteAssemblySpy).toHaveBeenCalledOnceWith('1');
      expect(getSelectedRowKeysSpy).toHaveBeenCalledTimes(1);
      expect(deleteRowFromGridDataSourceSpy).toHaveBeenCalledOnceWith('selectedRowKey');
      expect(toastServiceSuccessSpy).toHaveBeenCalledOnceWith('en.assemblies.assembliesGrid.successDelete');
      expect(component.isSpinnerVisible).toBeFalsy();
    });

    it('should enter on error subscription when deleteAssembly throws error', () => {
      const toastService = TestBed.inject(ToastService);
      const toastServiceErrorSpy = spyOn(toastService, 'error');

      const deleteAssemblySpy = (assembliesService.deleteAssembly as jasmine.Spy).and.returnValue(
        throwError({ status: 404 })
      );

      initializeComponent();

      component.deleteSelectedAssemblyAction('1');

      expect(deleteAssemblySpy).toHaveBeenCalledOnceWith('1');
      expect(toastServiceErrorSpy).toHaveBeenCalledOnceWith('en.assemblies.assembliesGrid.failureDelete');
      expect(component.isSpinnerVisible).toBeFalsy();
    });
  });

  describe('onSelectionChanged', () => {
    it('should set selectedAssemblyId to provided value from event', () => {
      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith({ id: '1' } as Assembly);
    });

    it('should set selectedAssemblyId to undefined when selectedRowsData is undefined', () => {
      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      //expect(component.selectedAssemblyId).toBeUndefined();
      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith(null);
    });

    it('should set the selectedAssembly in the state with the provided value from event', () => {
      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      const assembly = { id: '1' } as Assembly;
      component.gridOptions.onSelectionChanged({ selectedRowsData: [assembly] } as any);

      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith(assembly);
    });

    it('should set the selectedAssembly in the state on null when selectedRow value is undefined', () => {
      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(assembliesFacade.selectAssembly).toHaveBeenCalledWith(null);
    });
  });

  describe('createAssembly', () => {
    it('should call createAssembly in assembliesFacade', () => {
      initializeComponent();

      component.createAssembly();

      expect(assembliesFacade.createAssembly).toHaveBeenCalled();
    });
  });

  describe('setToolbarItems', () => {
    it('should configure the toolbar', () => {
      initializeComponent();
      component.setToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
      expect(component.toolbarItems[1]).toEqual(
        jasmine.objectContaining({
          location: 'before',
          cssClass: 'displayFolderName',
        })
      );
    });

    it('should call translate for create tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      initializeComponent();

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.createAssemblyButton');
    });

    it('should call createAssembly when item clicked', () => {
      initializeComponent();
      const spyCreateAssembly = spyOn(component, 'createAssembly');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyCreateAssembly).toHaveBeenCalled();
    });
  });

  describe('onDragStart', () => {
    it('should call selectAssembly from assembliesFacade', () => {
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
      dataSource.items = jasmine.createSpy().and.returnValue([assembly1, assembly2]);
      component.mepGrid.dxGrid.instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);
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

    it('should call duplicateSelectedAssembly() on the duplicate assembly button click', () => {
      assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

      initializeComponent();
      component.gridOptions.dataSource = [{}, {}, { id: '1' }] as any;

      spyOn(component, 'duplicateSelectedAssembly');
      component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

      expect(component.duplicateSelectedAssembly).toHaveBeenCalledWith('1');
    });
  });

  describe('duplicateSelectedAssembly', () => {
    it('should call duplicateAssembly', () => {
      const assembly: Assembly = {
        id: '123',
        path: '',
        createdDate: null,
        createdBy: 'createdBy',
        modifiedDate: null,
        modifiedBy: 'modifiedBy',
        assetName: 'name',
      };

      const duplicateAssemblySpy = (assembliesService.duplicateAssembly as jasmine.Spy).and.returnValue(of(assembly));

      initializeComponent();
      component.mepGrid = {
        dxGrid: {
          instance: {
            getRowIndexByKey: () => {},
            deleteRow: () => {},
            getDataSource: () => {},
            getSelectedRowsData: () => {},
            getSelectedRowKeys: () => {},
            selectRows: () => {},
          },
          selectedRowKeys: [],
        },
      } as any;

      const dataSource = { items: () => {} };
      dataSource.items = jasmine.createSpy().and.returnValue({ length: 3 });
      component.mepGrid.dxGrid.instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);

      fixture.detectChanges();

      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue([] as any);

      component.duplicateSelectedAssembly('1');

      expect(duplicateAssemblySpy).toHaveBeenCalledOnceWith('1');
      expect(component.isSpinnerVisible).toBeFalsy();
    });

    it('should enter on error subscription when duplicateAssembly throws error', () => {
      const duplicateAssemblySpy = (assembliesService.duplicateAssembly as jasmine.Spy).and.returnValue(
        throwError({ status: 404 })
      );

      initializeComponent();

      fixture.detectChanges();

      component.duplicateSelectedAssembly('1');

      expect(duplicateAssemblySpy).toHaveBeenCalledTimes(1);
      expect(component.isSpinnerVisible).toBeFalsy();
    });
  });
});
