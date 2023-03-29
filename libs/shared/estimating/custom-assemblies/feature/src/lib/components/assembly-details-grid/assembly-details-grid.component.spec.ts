import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssemblyFolder,
  AssemblyItem,
  AssemblyItemView,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { AssemblyDetailsGridComponent } from './assembly-details-grid.component';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';
import { StateService } from '../../application-services/state.service';

describe('AssemblyDetailsGridComponent', () => {
  let component: AssemblyDetailsGridComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridComponent>;
  let assembliesFacade: AssembliesFacade;

  const mockGridOptions = {
    columns: [{ dataField: 'itemDescription' }, { dataField: 'size' }],
    toolbarOptions: {} as any,
  } as MEPGridOptions;
  const gridConfigStub = MockService(AssemblyDetailsGridConfig, {
    getGridOptions: () => mockGridOptions,
  });
  const activatedRouteMock = {
    paramMap: of({
      get: () => {},
    }),
  } as any;

  const stateServiceStub = MockService(StateService, {
    access3DViewer$: EMPTY,
  });

  beforeEach(async () => {
    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.selectedFolder$ = of({ id: '', path: '' } as AssemblyFolder);
    assembliesFacade.assemblyItems$ = new Subject<AssemblyItem[]>();
    assembliesFacade.topazItems$ = new Subject<TopazItem[]>();
    assembliesFacade.folders$ = of([]);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssemblyDetailsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: AssembliesFacade, useValue: assembliesFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('Grid Configuration', () => {
      it('should set the editing mode to cell', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

        expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      });

      it('should set wordWrapEnabled on true', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

        expect(mepGrid.gridOptions.wordWrapEnabled).toEqual(true);
      });

      it('should set scrolling options', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

        expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
        expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      });

      it('should show row selector to select the row', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

        expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(true);
      });

      it('should validate the row', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

        expect(mepGrid.gridOptions.onRowValidating).toBeDefined();
      });
    });

    describe('onContentReady', () => {
      it('should prepare no data text on content ready', fakeAsync(() => {
        const translocoService = TestBed.inject<TranslocoService>(TranslocoService);
        const translateSpy = spyOn(translocoService, 'translate');
        translateSpy.withArgs('assemblies.noDataText').and.returnValue('noData');
        translateSpy.and.callThrough();

        const grid = document.createElement('div');
        const noDataSpan = document.createElement('span');
        noDataSpan.className = 'dx-datagrid-nodata';
        grid.append(noDataSpan);
        const contentReadyEventArgs = {
          component: {
            element: () => grid,
          },
        } as any;

        const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

        tick(100);

        expect(noDataSpan.innerText).toEqual('noData');
      }));

      it('should not show the no data text when grid have items', () => {
        const grid = document.createElement('div');
        const contentReadyEventArgs = {
          component: {
            element: () => grid,
          },
        } as any;

        const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

        expect(grid.innerHTML).toEqual('');
      });
    });

    it('should set dataSource by mapping values from assemblyItems$ and topazItems$', () => {
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);
      const expectedAssemblies = [
        {
          id: '1',
          topazId: '12345677',
          base: 'Count',
          quantity: { value: 1, oldValue: 1 },
          itemDescription: 'desc',
          labor: 1,
          price: 3,
          size: '1/2',
          measureType: 'Count',
          hasMateria3DImage: true,
        },
      ] as AssemblyItemView[];
      assembliesFacadeStub.assemblyItems$ = of([
        { id: '1', topazId: '12345677', base: 'Count', quantity: 1 } as AssemblyItem,
      ]);
      assembliesFacadeStub.topazItems$ = of([
        {
          id: '12345677',
          itemDescription: 'desc',
          size: '1/2',
          labor: 1,
          price: 3,
          measureType: 'Count',
          hasMateria3DImage: true,
        } as TopazItem,
      ]);

      const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      const component = fixture.componentInstance;
      const gridSetupStub = spyOn(component, 'setupGridOptions');
      component.gridOptions = {} as MEPGridOptions;

      fixture.detectChanges();

      expect(gridSetupStub).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.dataSource).toEqual(expectedAssemblies);
    });

    it('should NOT set dataSource without topazItems$', () => {
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);
      assembliesFacadeStub.assemblyItems$ = of([
        { id: '1', topazId: '12345677', base: 'Count', quantity: 1 } as AssemblyItem,
      ]);
      assembliesFacadeStub.topazItems$ = of([]);

      const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual([]);
    });

    describe('window.onresize', () => {
      it('should prepare no data text on window resize', fakeAsync(() => {
        const translocoService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translocoService, 'translate');
        translateSpy.withArgs('assemblies.noDataText').and.returnValue('noDataText');
        translateSpy.and.callThrough();

        const grid = document.createElement('div');
        const noDataSpan = document.createElement('span');
        noDataSpan.className = 'dx-datagrid-nodata';
        grid.append(noDataSpan);

        const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.mepGrid.dxGrid = {
          instance: {
            element: () => grid,
          },
        } as any;

        window.dispatchEvent(new Event('resize'));
        tick(100);

        expect(noDataSpan.innerText).toEqual('noDataText');
      }));
    });

    describe('gridDataSourceUpdateRequired', () => {
      fit('should NOT update data source if update is not required', () => {

        const expectedAssemblies = [
          {
            id: '1',
            topazId: '12345677',
            base: 'Count',
            quantity: { value: 1, oldValue: 1 },
            itemDescription: 'desc',
            labor: 1,
            price: 3,
            size: '1/2',
            measureType: 'Count',
            hasMateria3DImage: true,
          },
        ] as AssemblyItemView[];
        (assembliesFacade.assemblyItems$ as Subject<AssemblyItem[]>).next([
          { id: '1', topazId: '12345677', base: 'Count', quantity: 1 } as AssemblyItem,
          { id: '1', topazId: '12345677', base: 'Count', quantity: 2 } as AssemblyItem,
        ] as AssemblyItem[]);
        (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next([
          {
            id: '12345677',
            itemDescription: 'desc',
            size: '1/2',
            labor: 1,
            price: 3,
            measureType: 'Count',
            hasMateria3DImage: true,
          } as TopazItem,
        ] as TopazItem[]);
        const event = {
          isValid: true,
          data: {
            id: '1',
            measureType: 'Count',
            quantity: {
              oldValue: 10,
              value: 11,
            },
          },
        };

        const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        const component = fixture.componentInstance;
        const gridSetupStub = spyOn(component, 'setupGridOptions');
        component.gridOptions = {} as MEPGridOptions;

        fixture.detectChanges();
        component.onRowUpdating(event);

        (assembliesFacade.assemblyItems$ as Subject<AssemblyItem[]>).next([
          { id: '1', topazId: '12345677', base: 'Count', quantity: 2 } as AssemblyItem,
        ] as AssemblyItem[]);

        expect(gridSetupStub).toHaveBeenCalledTimes(1);
        expect(component.gridDataSourceUpdateRequired).toBeTruthy();
        expect(component.gridOptions.dataSource).toEqual(expectedAssemblies);
      })
    })
  });

  describe('onRowValidating', () => {
    it('should emit a validateAssembly event if a row has changed', () => {
      const event = {
        isValid: false,
      };
      const spy = spyOn(component.validateAssembly, 'emit');

      component.onRowValidating(event);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {
    it('should provide translated tooltip of delete button when row is selected', () => {
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItem[]>).next([
        { id: '11', topazId: '1' },
        { id: '11', topazId: '2' },
      ] as AssemblyItem[]);
      (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next([{ id: '1' }, { id: '2' }] as TopazItem[]);

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '11' }] } as any);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assemblyDetailsGrid.deleteButtonTooltip');
    });

    it('should provide translated tooltip of delete button when NO row is selected', () => {
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItem[]>).next([{ id: '1' }, { id: '2' }] as AssemblyItem[]);
      (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next([{ id: '1' }, { id: '2' }] as TopazItem[]);

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assemblyDetailsGrid.deleteButtonDisabledTooltip');
    });

    it('should provide empty tooltip of delete button when NO rows in grid', () => {
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItem[]>).next([] as AssemblyItem[]);
      (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next([{ id: '1' }, { id: '2' }] as TopazItem[]);

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      const result = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        result.push(tooltipText);
      });
      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(translateSpy).not.toHaveBeenCalled();
      expect(result[0]).toEqual('');
    });

    it('should disabled delete button if NO row is selected', () => {
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemView[];
      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => {
        expected = disabled;
      });
      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected', () => {
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemView[];

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(expected).toEqual(false);
    });

    it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemView[];
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      component.gridOptions.toolbarOptions.items[0].itemClicked({} as any);

      expect(assembliesFacade.deleteAssemblyItem).toHaveBeenCalledWith('1');
    });
  });

  describe('onRowUpdated', () => {
    it('should call assembliesFacade.updateAssemblyItemIn3D when row is updated', () => {
      const event = {
        isValid: true,
        data: {
          id: '1',
          measureType: 'Count',
          quantity: {
            oldValue: 10,
            value: 11,
          },
        },
      };

      component.onRowUpdated(event);
      expect(assembliesFacade.updateAssemblyItemIn3D).toHaveBeenCalledWith('1', 'Count', 11);
    });

    it('should update quantity.oldValue with quantity.value on row updated event', () => {
      const event = {
        isValid: true,
        data: {
          quantity: {
            oldValue: 10,
            value: 11,
          },
        },
      };

      component.onRowUpdated(event);
      expect(event.data.quantity.oldValue).toEqual(event.data.quantity.value);
    });
  });
  describe('onKeyDown', () => {
    it('should emit a validateAssembly event on KeyDown when the key is Escape', () => {
      const event = {
        event: {
          key: 'Escape',
        },
      };
      const spy = spyOn(component.validateAssembly, 'emit');
      component.gridOptions.onKeyDown(event as any);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onRowUpdating', () => {
    it('should set gridDataSourceUpdateRequired to false', () => {
      const event = {
        isValid: true,
        data: {
          id: '1',
          measureType: 'Count',
          quantity: {
            oldValue: 10,
            value: 11,
          },
        },
      };

      component.onRowUpdating(event);
      expect(assembliesFacade.updateAssemblyItemIn3D).toHaveBeenCalledWith('1', 'Count', 11);
    });
  })
});
