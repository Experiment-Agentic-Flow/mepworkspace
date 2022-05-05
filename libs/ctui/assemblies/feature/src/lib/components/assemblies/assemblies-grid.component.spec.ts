/* eslint-disable arrow-body-style */
/* eslint-disable prefer-arrow/prefer-arrow-functions */
/* eslint-disable @typescript-eslint/consistent-type-assertions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { Assembly } from '@hcworkspace/ctui/assemblies/model';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { AssembliesGridComponent } from './assemblies-grid.component';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

describe('AssembliesGridComponent', () => {
  let component: AssembliesGridComponent;
  let fixture: ComponentFixture<AssembliesGridComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
      toolbarOptions: <any>{
        visible: false,
        items: [],
      },
    };
    const gridConfigStub = MockService(AssembliesGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    const assembliesServiceStub = MockService(AssembliesService, {
      getAssembliesGridDataSource: () => of([]),
    });

    const routerStub: Router = <any>{
      navigateByUrl() { },
    };

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() {
        return {};
      },
      translate(item) {
        return item;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    }

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssembliesGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssembliesGridConfig, useFactory: () => gridConfigStub },
        { provide: AssembliesService, useFactory: () => assembliesServiceStub },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ConfirmationDialog, useFactory: () => MockService(ConfirmationDialog, { deleteConfirmation() { } }) },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesGridComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid configuration', () => {
    it('should set grid configurations', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(
        of([
          {
            id: "123",
            path: "",
            assemblyDescription: 'assemblyDescription',
            createdDate: null,
            createdBy: 'createdBy',
            modifiedDate: null,
            modifiedBy: 'modifiedBy',
          },
        ])
      );

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      component.selectedFolder = { id: 'testFolder' } as any;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      expect(mepGrid.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.columnRenderingMode).toEqual('virtual');
    });

    it('should configure the grid toolBar', () => {
      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after'
        })
      );
    });

    it('should provide translated tooltip of deleteItem when row is selected', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      fixture.detectChanges();
      component.gridOptions.dataSource = <any>[{}, {}];

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonTooltip');
    });

    it('should provide translated tooltip of deleteItem when NO row is selected', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      fixture.detectChanges();
      component.gridOptions.dataSource = <any>[{}, {}];

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [undefined] });

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.deleteButtonDisabledTooltip');
    });
  });

  describe('delete assembly', () => {
    it('should be disabled if no rows are selected', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = <any>[{}, {}];

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected while list has more than one item', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = <any>[{}, {}];

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toEqual(false);
    });

    it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = <any>[{}, {}, { id: '1' }];

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });
      spyOn(component, 'deleteSelectedAssembly');
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(component.deleteSelectedAssembly).toHaveBeenCalledWith({ id: '1' });
    });
  });

  it('should remove loading spinner when data is loaded', () => {
    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(
      of([
        {
          id: "123",
          path: "",
          assemblyDescription: 'assemblyDescription',
          createdDate: null,
          createdBy: 'createdBy',
          modifiedDate: null,
          modifiedBy: 'modifiedBy',
        },
      ])
    );

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;
    component.selectedFolder = { id: 'testFolder' } as any;

    fixture.detectChanges();

    expect(component.isSpinnerVisible).toBeFalsy();
  });

  it('hasAssemblies should be false if there are no assemblies', () => {
    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of(undefined));

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;
    component.selectedFolder = { id: 'testFolder' } as any;

    fixture.detectChanges();

    expect(component.hasAssemblies).toBeFalsy();
  });

  it('should set selectedFolderValue when you change the selectedFolder', () => {
    const item = {
      id: '2',
      parentId: '1',
      folderName: 'Emergency Folder 2',
      path: 'path',
      hasItems: false,
    };
    component.selectedFolder = item;
    expect(component.selectedFolderValue).toEqual(item);
  });

  it('should not set selectedFolderValue when selectedFolder is undefined ', () => {
    component.selectedFolder = undefined;
    expect(component.selectedFolderValue).toEqual(undefined);
  });

  describe('onRowDblClick', () => {
    it('should navigate to assembly builder page on onRowDblClick', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');

      const expected = 'test';
      const fakeEvent = { data: { id: expected } };

      component.onRowDblClick(fakeEvent);
      expect(routeSpy).toHaveBeenCalledWith(`/assembly-builder/${expected}`);
    });
  });

  describe('deleteRowFromGridDataSource', () => {
    it('should remove row from grid instance', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ getRowIndexByKey() { }, deleteRow() { } } } };
      const getRowIndexByKeySpy = spyOn(component.mepGrid.dxGrid.instance, 'getRowIndexByKey').and.returnValue(123456);
      const deleteRowSpy = spyOn(component.mepGrid.dxGrid.instance, 'deleteRow');

      component.deleteRowFromGridDataSource("");

      expect(getRowIndexByKeySpy).toHaveBeenCalledTimes(1);
      expect(deleteRowSpy).toHaveBeenCalledWith(123456);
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

        component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ getSelectedRowsData() { }, getSelectedRowKeys() { } } } };
        spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
        spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');

        component.isSpinnerVisible = value;
        component.deleteSelectedAssembly({ id: "1" } as Assembly);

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

      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ getSelectedRowsData() { }, getSelectedRowKeys() { return [] } } } };
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys');

      component.deleteSelectedAssembly({ id: "1" } as Assembly);

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
    })
  });

  describe('deleteSelectedAssemblyAction', () => {
    it('should call change deleteAssembly', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(of(true));

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      component.selectedFolderValue = <any>{ path: "" };
      const deleteRowFromGridDataSourceSpy = spyOn(component, 'deleteRowFromGridDataSource');
      fixture.detectChanges();

      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ getSelectedRowsData() { }, getSelectedRowKeys() { return [] } } } };
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue(<any>[]);

      component.deleteSelectedAssemblyAction({ id: "1" } as Assembly);

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
    })

    it('should enter on success subscription when deleteAssembly returns of(true)', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      const deleteAssemblySpy = spyOn(assembliesService, 'deleteAssembly').and.returnValue(of(true));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSuccessSpy = spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      component.selectedFolderValue = <any>{ path: "" };
      const deleteRowFromGridDataSourceSpy = spyOn(component, 'deleteRowFromGridDataSource');
      fixture.detectChanges();

      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ getSelectedRowsData() { }, getSelectedRowKeys() { return [] } } } };
      spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowsData');
      const getSelectedRowKeysSpy = spyOn(component.mepGrid.dxGrid.instance, 'getSelectedRowKeys').and.returnValue(<any>[]);

      component.deleteSelectedAssemblyAction({ id: "1" } as Assembly);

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
      component.selectedFolderValue = <any>{ path: "" };
      fixture.detectChanges();

      component.deleteSelectedAssemblyAction({ id: "1" } as Assembly);

      expect(deleteAssemblySpy).toHaveBeenCalledTimes(1);
      expect(toastServicErrrorSpy).toHaveBeenCalledTimes(1);
      expect(component.isSpinnerVisible).toBeFalsy();
    })
  });

  describe('onSelectionChanged', () => {
    it('should set selectedRow to provided value from event', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = <any>[{}, {}];

      let expected: Assembly;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      component.selectedRow.subscribe((item) => { expected = item; })
      expect(expected).toEqual({ id: '1' } as any);
    });

    it('should set selectedRow to undefined when selectedRowsData is undefined', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = <any>[{}, {}];

      let expected: Assembly;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: undefined });

      component.selectedRow.subscribe((item) => { expected = item; })
      expect(expected).toBeUndefined();
    });
  });
});
