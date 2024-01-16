import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssemblyFolder,
  AssemblyItem,
  AssemblyItemView,
  CalculationBaseType,
  MeasureType,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { StateService } from '../../application-services/state.service';
import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from '../../services/assembly-items-update-monitor';
import { AssemblyDetailsGridComponent } from './assembly-details-grid.component';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('AssemblyDetailsGridComponent', () => {
  let component: AssemblyDetailsGridComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridComponent>;
  let assembliesFacade: AssembliesFacade;
  let assemblyItemsUpdateMonitor: AssemblyItemsUpdateMonitor;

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
    assembliesFacade.selectedFolder$ = of({ id: '', path: '' } as AssemblyFolder);
    assembliesFacade.assemblyItems$ = new Subject<AssemblyItem[]>();
    assembliesFacade.topazItems$ = new Subject<TopazItem[]>();
    assembliesFacade.folders$ = of([]);

    assemblyItemsUpdateMonitor = MockService(AssemblyItemsUpdateMonitor);
    assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of();

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, AssemblyDetailsGridComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: AssemblyItemsUpdateMonitor, useValue: assemblyItemsUpdateMonitor },
      ],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyDetailsGridComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  beforeEach(() => {});

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('Grid Configuration', () => {
      it('should set the editing mode to cell', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.editing.mode).toEqual('cell');
      });

      it('should set wordWrapEnabled on true', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.wordWrapEnabled).toEqual(true);
      });

      it('should set scrolling options', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
        expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      });

      it('should show row selector to select the row', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.selection.showRowSelector).toEqual(true);
      });

      it('should validate the row', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.onRowValidating).toBeDefined();
      });
    });

    describe('onContentReady', () => {
      it('should prepare no data text on content ready', fakeAsync(() => {
        const translocoService = TestBed.inject<TranslocoService>(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue('noData');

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

        fixture.componentInstance.gridOptions.onContentReady(contentReadyEventArgs);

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

        fixture.componentInstance.gridOptions.onContentReady(contentReadyEventArgs);

        expect(grid.innerHTML).toEqual('');
      });
    });

    it('should set dataSource by mapping values from assemblyItems$ and topazItems$', () => {
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);
      const expectedAssemblies = [
        {
          id: '1',
          topazId: '12345677',
          base: CalculationBaseType.Count,
          quantity: { value: 1, oldValue: 1 },
          itemDescription: 'desc',
          labor: 1,
          price: 3,
          size: '1/2',
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        },
      ] as AssemblyItemView[];
      assembliesFacadeStub.assemblyItems$ = of([
        { id: '1', topazId: '12345677', base: CalculationBaseType.Count, quantity: 1 } as AssemblyItem,
      ]);
      assembliesFacadeStub.topazItems$ = of([
        {
          id: '12345677',
          itemDescription: 'desc',
          size: '1/2',
          labor: 1,
          price: 3,
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        } as TopazItem,
      ]);

      const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      const component = fixture.componentInstance;
      const gridSetupStub = jest.spyOn(component, 'setupGridOptions');
      component.gridOptions = {} as MEPGridOptions;

      fixture.detectChanges();

      expect(gridSetupStub).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.dataSource).toEqual(expectedAssemblies);
    });

    it('should NOT set dataSource without topazItems$', () => {
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);
      assembliesFacadeStub.assemblyItems$ = of([
        { id: '1', topazId: '12345677', base: CalculationBaseType.Count, quantity: 1 } as AssemblyItem,
      ]);
      assembliesFacadeStub.topazItems$ = of([]);

      initComponent();

      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should reselect the dataGrid current selection', () => {
      const expectedSelection = [{ data: 'Some' }];
      const topazItems = new Subject<TopazItem[]>();
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);

      assembliesFacadeStub.assemblyItems$ = of([
        { id: '1', topazId: '12345677', base: CalculationBaseType.Count, quantity: 1 } as AssemblyItem,
      ]);
      assembliesFacadeStub.topazItems$ = topazItems;

      initComponent();

      component.mepGrid = {
        dxGrid: {
          instance: <any>{
            selectRows: (param1: any[], param2: any) => Promise.resolve([]),
          }
        }
      } as any;

      jest.spyOn(component.mepGrid.dxGrid.instance, 'selectRows');
      component.onSelectionChanged({ selectedRowsData: expectedSelection });

      topazItems.next([{} as TopazItem]);

      expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenNthCalledWith(1, expectedSelection, true);
    });

    describe('Update status Assembly Items Grid', () => {
      it('should stop editing and put status on updateCompleted if no data in the grid has changed', () => {
        assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.updateNeeded);
        initComponent();
        jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');
        jest.spyOn(assembliesFacade, 'setIsEditingAssemblyItem');

        component.mepGrid = {
          dxGrid: {
            instance: <any>{
              saveEditData: () => {},
              hasEditData: () => false,
            }
          }
        } as any;

        component.ngOnInit();

        expect(assembliesFacade.setIsEditingAssemblyItem).toHaveBeenNthCalledWith(1, false);
        expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenNthCalledWith(1, UPDATE_STATUS.updateCompleted);
      });

      it('should stop editing and put status on updateFailure if the entered data is invalid', fakeAsync(() => {
        initComponent();
        jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');
        jest.spyOn(assembliesFacade, 'setIsEditingAssemblyItem');
        assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.updateNeeded);
        assembliesFacade.isEditingAssemblyItem$ = of(true);

        component.mepGrid = <any>{
          dxGrid: {
            instance: <any>{
              saveEditData: () => Promise.resolve({}),
              hasEditData: () => {},
            },
          }
        };

        const hasEditDataSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'hasEditData').mockReturnValue(true);

        component.ngOnInit();
        tick(50);

        expect(hasEditDataSpy).toHaveBeenCalled();
        expect(assembliesFacade.setIsEditingAssemblyItem).toHaveBeenNthCalledWith(1, false);
        expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenNthCalledWith(1, UPDATE_STATUS.updateFailure);
      }));

      it('should put status on updateCompleted if the entered data is valid and the update of the grid is successful', fakeAsync(() => {
        initComponent();
        jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');
        assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.updateNeeded);
        assembliesFacade.isEditingAssemblyItem$ = of(true);

        component.mepGrid = <any>{
          dxGrid: {
            instance: <any>{
              saveEditData: () => Promise.resolve({}),
              hasEditData: () => {},
            }
          }
        } as any;

        const hasEditDataSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'hasEditData').mockReturnValue(true).mockReturnValue(false);

        component.ngOnInit();
        tick(50);

        expect(hasEditDataSpy).toHaveBeenCalled();

        expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenNthCalledWith(1, UPDATE_STATUS.updateCompleted);
      }));
    });

    describe('window.onresize', () => {
      it('should prepare no data text on window resize', fakeAsync(() => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue('noDataText');

        const grid = document.createElement('div');
        const noDataSpan : HTMLSpanElement = document.createElement('span');
        noDataSpan.className = 'dx-datagrid-nodata';
        noDataSpan.id = 'dummy-no-data-span';
        noDataSpan.innerText = 'dummy text';
        grid.append(noDataSpan);
  
        fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        component.mepGrid = <any>{
          dxGrid: {
            instance: <any>{
              element: () => grid,
            }
          }
        };

        const spyInstance = jest.spyOn(component.mepGrid.dxGrid.instance, 'element');

        window.dispatchEvent(new Event('resize'));
        tick(100);

        expect(spyInstance).toHaveBeenCalled();
        expect(noDataSpan.id).toEqual('dummy-no-data-span');
        expect(noDataSpan.innerText).toEqual('noDataText');
      }));
    });

    describe('gridDataSourceUpdateRequired', () => {
      it('should NOT update data source if update is not required', () => {
        initComponent();
        const expectedAssembly = [{ id: '1' }, { id: '2' }] as AssemblyItemView[];
        component.gridOptions.dataSource = expectedAssembly;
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

        (assembliesFacade.assemblyItems$ as Subject<AssemblyItem[]>).next([
          { id: '1', quantity: 1 } as AssemblyItem,
        ] as AssemblyItem[]);
        (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next([{ id: '1' }, { id: '2' }] as TopazItem[]);

        expect(component.gridOptions.dataSource).toEqual(expectedAssembly);
      });
    });
  });

  describe('onRowValidating', () => {
    it('should emit a validateAssembly event if a row has changed', () => {
      initComponent();
      const event = {
        isValid: false,
      };
      const spy = jest.spyOn(component.validateAssembly, 'emit');

      component.onRowValidating(event);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {
    it('should provide empty tooltip of delete button when NO rows in grid', () => {
      initComponent();
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItem[]>).next([] as AssemblyItem[]);
      (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next([{ id: '1' }, { id: '2' }] as TopazItem[]);

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      const result = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        result.push(tooltipText);
      });
      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(translateSpy).not.toHaveBeenCalled();
      expect(result[0]).toEqual(undefined);
    });

    it('should disabled delete button if NO row is selected', () => {
      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemView[];
      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => {
        expected = disabled;
      });
      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected', () => {
      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemView[];

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(expected).toEqual(false);
    });

    it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
      jest.spyOn(assembliesFacade, 'deleteAssemblyItem');
      
      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemView[];
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      component.gridOptions.toolbarOptions.items[0].itemClicked({} as any);

      expect(assembliesFacade.deleteAssemblyItem).toHaveBeenCalledWith('1');
    });
  });

  describe('onRowUpdated', () => {
    it('should call assembliesFacade.updateAssemblyItemIn3D when row is updated', () => {
      jest.spyOn(assembliesFacade, 'updateAssemblyItemIn3D');

      initComponent();
      const event = {
        isValid: true,
        data: {
          id: '1',
          measureType: MeasureType.Count,
          quantity: {
            oldValue: 10,
            value: 11,
          },
        },
      };

      component.onRowUpdated(event);
      expect(assembliesFacade.updateAssemblyItemIn3D).toHaveBeenCalledWith('1', MeasureType.Count, 11);
    });

    it('should update quantity.oldValue with quantity.value on row updated event', () => {
      initComponent();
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

  describe('onEditingStart', () => {
    it('should call setIsEditingAssemblyItem with true', () => {
      jest.spyOn(assembliesFacade, 'setIsEditingAssemblyItem');
      
      initComponent();

      component.onEditingStart();

      expect(assembliesFacade.setIsEditingAssemblyItem).toHaveBeenCalledWith(true);
    });
  });

  describe('onKeyDown', () => {
    it('should emit a validateAssembly event on KeyDown when the key is Escape', () => {
      initComponent();
      const event = {
        event: {
          key: 'Escape',
        },
      };
      const spy = jest.spyOn(component.validateAssembly, 'emit');
      component.gridOptions.onKeyDown(event as any);

      expect(spy).toHaveBeenCalled();
    });
  });
});
