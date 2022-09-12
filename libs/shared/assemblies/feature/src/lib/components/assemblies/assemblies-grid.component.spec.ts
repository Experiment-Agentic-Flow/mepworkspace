import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { ConfirmationDialog, SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';

import { AssembliesGridComponent } from './assemblies-grid.component';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

describe('AssembliesGridComponent', () => {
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

    const assembliesFacadeStub = {
      selectedFolder$: of({ id: 'testFolder', path: '' } as AssemblyFolder),
      folders$: of([]),
      selectAssembly: (selectedAssembly: Assembly) => {},
      createAssembly: {},
    } as AssembliesFacade;

    TestBed.configureTestingModule({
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
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set hasNoFolders on true if there are no folders in the tree', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const folders = [];
      assembliesFacade.folders$ = of(folders);
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnInit();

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
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.hasNoFolders).toEqual(false);
    });
  });

  describe('Grid configuration', () => {
    it('should set grid configurations', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(
        of([
          {
            id: '123',
            path: '',
            assemblyDescription: 'assemblyDescription',
            createdDate: null,
            createdBy: 'createdBy',
            modifiedDate: null,
            modifiedBy: 'modifiedBy',
            assetName:'name'
          },
        ])
      );

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.selectedFolderValue = { id: 'testFolder' } as AssemblyFolder;
      component.hasNoFolders = false;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      expect(mepGrid.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.columnRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.columnAutoWidth).toEqual(false);
    });

    it('should configure the grid toolBar', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    it('should provide translated tooltip of deleteItem when row is selected', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      fixture.detectChanges();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as any;

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonTooltip');
    });

    it('should provide translated tooltip of deleteItem when NO row is selected', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      fixture.detectChanges();
      component.gridOptions.dataSource = [{}, {}] as any;

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged({ selectedRowsData: [undefined] } as any);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonDisabledTooltip');
    });
  });

  describe('delete assembly', () => {
    it('should be disabled if no rows are selected', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = [{}, {}] as any;

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected while list has more than one item', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as any;

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(expected).toEqual(false);
    });

    it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = [{}, {}, { id: '1' }] as any;

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      spyOn(component, 'deleteSelectedAssembly');
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(component.deleteSelectedAssembly).toHaveBeenCalledWith({ id: '1' });
    });
  });

  describe('create assembly', () => {
    it('should call createAssembly() on the createAssembly button click', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(component, 'createAssembly');
      component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

      expect(component.createAssembly).toHaveBeenCalled();
    });
  });

  it('should remove loading spinner when data is loaded', () => {
    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(
      of([
        {
          id: '123',
          path: '',
          assemblyDescription: 'assemblyDescription',
          createdDate: null,
          createdBy: 'createdBy',
          modifiedDate: null,
          modifiedBy: 'modifiedBy',
          assetName:'name'
        },
      ])
    );

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnInit();

    expect(component.isSpinnerVisible).toBeFalsy();
  });

  it('hasAssemblies should be false if there are no assemblies', () => {
    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of(undefined));

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnInit();

    expect(component.hasAssemblies).toBeFalsy();
  });

  it('should set selectedFolderValue when you change the selectedFolder', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const item = {
      id: '2',
      parentId: '1',
      folderName: 'Emergency Folder 2',
      path: 'path',
      hasItems: false,
    };
    assembliesFacade.selectedFolder$ = of(item);

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();

    expect(component.selectedFolderValue).toEqual(item);
  });

  it('should set selectedFolderValue to null when selectedFolder is undefined ', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedFolder$ = of(null);

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();

    expect(component.selectedFolderValue).toEqual(null);
  });

  it('should set hasAssemblies to false when selectedFolderValue is null', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedFolder$ = of(null);

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();

    expect(component.hasAssemblies).toBeFalsy();
  });

  it('should not set dataSource when gridOptions is not initialized', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedFolder$ = of(null);

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;

    expect(component.hasAssemblies).toBeFalsy();
  });

  describe('onRowDblClick', () => {
    it('should navigate to assembly builder page on onRowDblClick', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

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
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: { instance: { getRowIndexByKey: () => {}, deleteRow: () => {}, getDataSource: () => {} } },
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
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: {
          instance: {
            getRowIndexByKey: () => {},
            deleteRow: () => {},
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              items: () => {},
            }),
          } as any,
        } as any,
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
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: {
          instance: {
            getRowIndexByKey: () => {},
            deleteRow: () => {},
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              items: () => {},
            }),
          } as any,
        } as any,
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

        const fixture = TestBed.createComponent(AssembliesGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.mepGrid = {
          dxGrid: { instance: { getSelectedRowsData: () => {}, getSelectedRowKeys: () => {} } },
        } as any;
        spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
        spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');

        component.isSpinnerVisible = value;
        component.deleteSelectedAssembly({ id: '1' } as Assembly);

        expect(component.isSpinnerVisible).toEqual(value);
      })
    );

    it('should call change deleteAssembly', () => {
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'deleteRowFromGridDataSource');
      const deleteAssemblySpy = spyOn(component, 'deleteSelectedAssemblyAction');
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: { instance: { getSelectedRowsData: () => {}, getSelectedRowKeys: () => {} } },
      } as any;
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');

      component.deleteSelectedAssembly({ id: '1' } as Assembly);

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteSelectedAssemblyAction', () => {
    it('should call change deleteAssembly', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(of(true));

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.selectedFolderValue = { path: '' } as any;
      spyOn(component, 'deleteRowFromGridDataSource');
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: { instance: { getSelectedRowsData: () => {}, getSelectedRowKeys: () => {} } },
      } as any;
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue([] as any);

      component.deleteSelectedAssemblyAction({ id: '1' } as Assembly);

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
    });

    it('should enter on success subscription when deleteAssembly returns of(true)', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(of(true));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSuccessSpy = spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.selectedFolderValue = { path: '' } as any;
      const deleteRowFromGridDataSourceSpy = spyOn(component, 'deleteRowFromGridDataSource');
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: { instance: { getSelectedRowsData: () => {}, getSelectedRowKeys: () => {} } },
      } as any;
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      const getSelectedRowKeysSpy = spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue(
        [] as any
      );

      component.deleteSelectedAssemblyAction({ id: '1' } as Assembly);

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
      expect(getSelectedRowKeysSpy).toHaveBeenCalledTimes(1);
      expect(deleteRowFromGridDataSourceSpy).toHaveBeenCalledTimes(1);
      expect(toastServiceSuccessSpy).toHaveBeenCalledTimes(1);
      expect(component.isSpinnerVisible).toBeFalsy();
    });

    it('should enter on error subscription when deleteAssembly throws error', () => {
      const toastService = TestBed.inject(ToastService);
      const toastServicErrrorSpy = spyOn(toastService, 'error');

      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(throwError({ status: 404 }));

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.selectedFolderValue = { path: '' } as any;
      fixture.detectChanges();

      component.deleteSelectedAssemblyAction({ id: '1' } as Assembly);

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
      expect(toastServicErrrorSpy).toHaveBeenCalledTimes(1);
      expect(component.isSpinnerVisible).toBeFalsy();
    });
  });

  describe('onSelectionChanged', () => {
    it('should set selectedRow to provided value from event', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = [{}, {}] as any;

      let expected: Assembly;
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      component.selectedRow.subscribe((item) => {
        expected = item;
      });
      expect(expected).toEqual({ id: '1' } as any);
    });

    it('should set selectedRow to undefined when selectedRowsData is undefined', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = [{}, {}] as any;

      let expected: Assembly;
      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      component.selectedRow.subscribe((item) => {
        expected = item;
      });
      expect(expected).toBeUndefined();
    });
  });

  describe('createAssembly', () => {
    it('should call createAssembly in assembliesFacade', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spy = spyOn(assembliesFacade, 'createAssembly');
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.createAssembly();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('setToolbarItems', () => {
    it('should configure the toolbar', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.setToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    it('should call translate for create tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.createAssemblyButton');
    });

    it('should call createAssembly when item clicked', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const spyCreateAssembly = spyOn(component, 'createAssembly');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyCreateAssembly).toHaveBeenCalled();
    });
  });

  describe('clearDataSource', () => {
    it('should not clear dataSource if no gridOptions', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions = null;

      component.clearDataSource();

      expect(component.gridOptions).toBeNull();
    });
  });
});
