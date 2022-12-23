import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ConfirmationDialog, SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject, throwError } from 'rxjs';

import { AssembliesGridComponent } from './assemblies-grid.component';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

describe('AssembliesGridComponent', () => {
  let assembliesFacade: AssembliesFacade;
  let fixture: ComponentFixture<AssembliesGridComponent>;
  let component: AssembliesGridComponent;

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
    } as MEPGridOptions;
    const gridConfigStub = MockService(AssembliesGridConfig, {
      getGridOptions: () => mockGridOptions,
    });

    const assembliesServiceStub = MockService(AssembliesService, {
      getAssembliesGridDataSource: () => of([]),
    });

    const routerStub: Router = {
      navigate: () => {},
    } as any;

    const translocoServiceStub: TranslocoService = {
      translateObject: () => {},
      translate: (item) => item,
      getActiveLang: () => '',
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as any;

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.selectedFolder$ = new Subject<AssemblyFolder>();
    assembliesFacade.folders$ = of([]);
    assembliesFacade.selectedAssembly$ = EMPTY;
    assembliesFacade.isAssemblyMovedSuccessfully$ = of(false);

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
        { provide: AssembliesService, useFactory: () => assembliesServiceStub },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: ConfirmationDialog,
          useFactory: () => MockService(ConfirmationDialog, { deleteConfirmation: () => {} }),
        },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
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
  });

  describe('Grid configuration-setupGridOptions', () => {
    it('should set grid configurations', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const assembly: Assembly = {
        id: '123',
        path: '',
        createdDate: null,
        createdBy: 'createdBy',
        modifiedDate: null,
        modifiedBy: 'modifiedBy',
        assetName: 'name',
      };
      spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of([assembly]));

      assembliesFacade.selectedAssembly$ = of(assembly);
      initializeComponent();

      component.hasNoFolders = false;
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({ id: 'testFolder' } as AssemblyFolder);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      expect(mepGrid.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.columnRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.columnAutoWidth).toEqual(false);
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
          template: 'deleteAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    it('should provide translated tooltip of deleteItem when row is selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

      initializeComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as any;

      component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: '1',
        folderName: 'folderName',
      } as AssemblyFolder);

      fixture.detectChanges();
      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonTooltip');
    });

    it('should provide translated tooltip of deleteItem when NO row is selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      assembliesFacade.selectedAssembly$ = of(undefined);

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

      component.gridOptions.dataSource = [{}, {}] as any;

      component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: '1',
        folderName: 'folderName',
      } as AssemblyFolder);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonDisabledTooltip');
    });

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

      const assembliesService = TestBed.inject(AssembliesService);
      spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of([assembly]));
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedAssembly$ = of(assembly);

      initializeComponent();

      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: '1',
        folderName: 'fName',
      } as AssemblyFolder);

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

      const assembliesService = TestBed.inject(AssembliesService);
      spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of([assembly]));

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedAssembly$ = of(null);
      initializeComponent();

      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: '1',
        folderName: 'fName',
      } as AssemblyFolder);

      expect(component.gridOptions.selectedRowKeys.length).toEqual(0);
      expect(component.gridOptions.selectedRowKeys[0]).toEqual(undefined);
    });
  });

  describe('delete assembly', () => {
    it('should be disabled if no rows are selected', () => {
      assembliesFacade.selectedAssembly$ = of(null);
      initializeComponent();
      component.gridOptions.dataSource = [{}, {}] as any;

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(null);

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected while list has more than one item', () => {
      assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);
      initializeComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as any;

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: '1',
        folderName: 'folderName',
      } as AssemblyFolder);

      expect(expected).toEqual(false);
    });

    it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
      assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);
      initializeComponent();
      component.gridOptions.dataSource = [{}, {}, { id: '1' }] as any;

      spyOn(component, 'deleteSelectedAssembly');
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: '1',
        folderName: 'folderName',
      } as AssemblyFolder);

      component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

      expect(component.deleteSelectedAssembly).toHaveBeenCalledWith('1');
    });
  });

  describe('create assembly', () => {
    it('should call createAssembly() on the createAssembly button click', () => {
      initializeComponent();

      spyOn(component, 'createAssembly');
      component.gridOptions.toolbarOptions.items[2].itemClicked(undefined);

      expect(component.createAssembly).toHaveBeenCalled();
    });
  });

  describe('folder name', () => {
    it('should be displayed if a row is selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      spyOn(translateService, 'translate').and.returnValue('Viewing Assemblies in "Test Assembly" Folder');

      const item = {
        id: '2',
        parentId: '1',
        folderName: 'Test Assembly',
        path: 'path',
        hasItems: false,
      };
      assembliesFacade.selectedFolder$ = of(item);

      initializeComponent();

      let expected = component.gridOptions.toolbarOptions.items[2].text;

      expect(expected).toBe('Viewing Assemblies in "Test Assembly" Folder');
    });

    it('should change when other row is selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      initializeComponent();
      let item = {
        id: '1',
        parentId: '1',
        folderName: 'Test Assembly Folder 1',
        path: 'path',
        hasItems: false,
      };
      translateSpy.and.returnValue(`Viewing Assemblies in "${item.folderName}" Folder`);
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(item);

      let expected = component.gridOptions.toolbarOptions.items[3].text;
      expect(expected).toBe('Viewing Assemblies in "Test Assembly Folder 1" Folder');

      item.id = '2';
      item.folderName = 'Test Assembly Folder 2';
      translateSpy.and.returnValue(`Viewing Assemblies in "${item.folderName}" Folder`);
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(item);

      component.setupDataSource(item.id);

      expected = component.gridOptions.toolbarOptions.items[3].text;
      expect(expected).toBe('Viewing Assemblies in "Test Assembly Folder 2" Folder');
    });

    it('should call translate service', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      initializeComponent();

      expect(translateSpy).toHaveBeenCalled();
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

    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of([assembly]));
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedAssembly$ = of(assembly);

    initializeComponent();

    expect(component.isSpinnerVisible).toBeFalsy();
  });

  it('hasAssemblies should be false if there are no assemblies', () => {
    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of(undefined));

    assembliesFacade.selectedAssembly$ = of(null);

    initializeComponent();

    expect(component.hasAssemblies).toBeFalsy();
  });

  it('should set selectedFolderId when you change the selectedFolder', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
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

  it('should set selectedFolderValue to null when selectedFolder is undefined ', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedFolder$ = of(null);

    initializeComponent();

    expect(component.selectedFolderId).toEqual(null);
  });

  it('should set hasAssemblies to false when selectedFolderValue is null', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedFolder$ = of(null);

    initializeComponent();

    expect(component.hasAssemblies).toBeFalsy();
  });

  it('should not set dataSource when gridOptions is not initialized', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedFolder$ = of(null);

    initializeComponent();

    expect(component.hasAssemblies).toBeFalsy();
  });

  describe('onRowDblClick', () => {
    it('should navigate to assembly builder page on onRowDblClick', () => {
      initializeComponent();

      const routerStub = TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigate');

      const expected = 'test';
      const fakeEvent = { data: { id: expected } };

      component.onRowDblClick(fakeEvent);
      expect(routeSpy).toHaveBeenCalledWith(['/assembly-builder', expected]);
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
        const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
        spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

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
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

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
  });

  describe('deleteSelectedAssemblyAction', () => {
    it('should call change deleteAssembly', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(of(true));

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

      component.selectedFolderId = { path: '' } as any;
      spyOn(component, 'deleteRowFromGridDataSource');
      fixture.detectChanges();

      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue([] as any);

      component.deleteSelectedAssemblyAction('1');

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
    });

    it('should enter on success subscription when deleteAssembly returns of(true)', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(of(true));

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

      component.selectedFolderId = { path: '' } as any;
      const deleteRowFromGridDataSourceSpy = spyOn(component, 'deleteRowFromGridDataSource');
      fixture.detectChanges();

      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      const getSelectedRowKeysSpy = spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue(
        [] as any
      );

      component.deleteSelectedAssemblyAction('1');

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
      expect(getSelectedRowKeysSpy).toHaveBeenCalledTimes(1);
      expect(deleteRowFromGridDataSourceSpy).toHaveBeenCalledTimes(1);
      expect(toastServiceSuccessSpy).toHaveBeenCalledTimes(1);
      expect(component.isSpinnerVisible).toBeFalsy();
      expect(component.selectedAssemblyId).not.toBeDefined();
    });

    it('should enter on error subscription when deleteAssembly throws error', () => {
      const toastService = TestBed.inject(ToastService);
      const toastServiceErrorSpy = spyOn(toastService, 'error');

      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(throwError({ status: 404 }));

      initializeComponent();

      component.selectedFolderId = { path: '' } as any;
      fixture.detectChanges();

      component.deleteSelectedAssemblyAction('1');

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
      expect(toastServiceErrorSpy).toHaveBeenCalledTimes(1);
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

      expect(component.selectedAssemblyId).toBeUndefined();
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
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: 'testFolder',
        folderName: '',
      } as AssemblyFolder);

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
          text: 'assemblies.assembliesGrid.viewAssemblyInFolder',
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

  describe('clearDataSource', () => {
    it('should not clear dataSource if no gridOptions', () => {
      initializeComponent();
      component.gridOptions = null;

      component.clearDataSource();

      expect(component.gridOptions).toBeNull();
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
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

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

      const assembliesService = TestBed.inject(AssembliesService);
      const duplicateAssemblySpy = spyOn(assembliesService, 'duplicateAssembly').and.returnValue(of(assembly));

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

      component.selectedFolderId = { path: '' } as any;
      const dataSource = { items: () => {} };
      dataSource.items = jasmine.createSpy().and.returnValue({ length: 3 });
      component.mepGrid.dxGrid.instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);

      fixture.detectChanges();

      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue([] as any);

      component.duplicateSelectedAssembly('1');

      expect(duplicateAssemblySpy).toHaveBeenCalledTimes(1);
      expect(component.isSpinnerVisible).toBeFalsy();
    });

    it('should enter on error subscription when duplicateAssembly throws error', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const duplicateAssemblySpy = spyOn(assembliesService, 'duplicateAssembly').and.returnValue(
        throwError({ status: 404 })
      );

      initializeComponent();

      component.selectedFolderId = { path: '' } as any;
      fixture.detectChanges();

      component.duplicateSelectedAssembly('1');

      expect(duplicateAssemblySpy).toHaveBeenCalledTimes(1);
      expect(component.isSpinnerVisible).toBeFalsy();
    });
  });
});
