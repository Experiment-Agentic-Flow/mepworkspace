import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import {
  AssemblyItemUi,
  AssemblyItemUpdate,
  CalculationBaseType,
  ItemSourceType,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { AssemblyDetailsGridNewComponent } from './assembly-details-grid-new.component';
import { AssemblyDetailsGridConfig } from '../configuration/assembly-details-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('AssemblyDetailsGridNewComponent', () => {
  let component: AssemblyDetailsGridNewComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridNewComponent>;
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
      get: () => { },
    }),
  } as any;

  beforeEach(async () => {
    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.selectedList$ = of({ id: '', description: '' } as ContentList);
    assembliesFacade.assemblyItems$ = new Subject<AssemblyItemUi[]>();
    assembliesFacade.lists$ = of([]);

    await TestBed.configureTestingModule({
      imports: [AssemblyDetailsGridNewComponent],
      providers: [
        { provide: TranslocoService, useValue: { translate: () => { return '' } } },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: AssembliesFacade, useValue: assembliesFacade },
      ],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyDetailsGridNewComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  beforeEach(() => { });

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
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
        fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.editing.mode).toEqual('cell');
      });

      it('should set wordWrapEnabled on true', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.wordWrapEnabled).toEqual(true);
      });

      it('should set scrolling options', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
        expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      });

      it('should show row selector to select the row', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.selection.showRowSelector).toEqual(true);
      });

      it('should validate the row', () => {
        fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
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

        const fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
        fixture.detectChanges();

        fixture.componentInstance.gridOptions.onContentReady(contentReadyEventArgs);

        tick(100);

        expect(noDataSpan.innerHTML).toEqual('<span id=\"noDataSpan\">noData</span>');
      }));

      it('should not show the no data text when grid have items', () => {
        (assembliesFacade.assemblyItems$ as Subject<AssemblyItemUi[]>).next([] as AssemblyItemUi[]);
        const grid = document.createElement('div');
        const contentReadyEventArgs = {
          component: {
            element: () => grid,
          },
        } as any;

        initComponent();

        component.gridOptions.onContentReady(contentReadyEventArgs);

        expect(grid.innerHTML).toEqual('');
      });
    });

    it('should set dataSource by mapping values from assemblyItems$ and topazItems$', () => {
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);
      const expectedAssemblies = [
        {
          id: '1', source: ItemSourceType.Topaz, sourceId: '12345677',
          labor: 1, price: 3, size: '1/2',
          itemDescription: 'description', calculationBase: CalculationBaseType.Count, quantity: 1
        } as AssemblyItemUi,
      ] as AssemblyItemUi[];

      assembliesFacadeStub.assemblyItems$ = of([
        {
          id: '1', source: ItemSourceType.Topaz, sourceId: '12345677',
          labor: 1, price: 3, size: '1/2',
          itemDescription: 'description', calculationBase: CalculationBaseType.Count, quantity: 1
        } as AssemblyItemUi,
      ]);

      const fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
      const component = fixture.componentInstance;
      const gridSetupStub = jest.spyOn(component, 'setupGridOptions');
      component.gridOptions = {} as MEPGridOptions;

      fixture.detectChanges();

      expect(gridSetupStub).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.dataSource).toEqual(expectedAssemblies);
    });

    describe('window.onresize', () => {
      it('should prepare no data text on window resize', fakeAsync(() => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue('noDataText');

        const grid = document.createElement('div');
        const noDataSpan: HTMLSpanElement = document.createElement('span');
        noDataSpan.className = 'dx-datagrid-nodata';
        grid.append(noDataSpan);

        fixture = TestBed.createComponent(AssemblyDetailsGridNewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        component.mepGrid = <any>{
          dxGrid: {
            instance: <any>{
              element: () => grid,
            }
          }
        };

        window.dispatchEvent(new Event('resize'));
        tick(100);

        expect(noDataSpan.innerHTML).toEqual('<span id=\"noDataSpan\">noDataText</span>');
      }));

      it('should NOT prepare no data text on window resize', fakeAsync(() => {
        const grid = document.createElement('div');

        initComponent();

        component.mepGrid = <any>{
          dxGrid: {
            instance: <any>{
              element: () => grid,
            }
          }
        };

        component['assemblyItems'] = [{ id: '1' } as AssemblyItemUi];

        window.dispatchEvent(new Event('resize'));
        tick(100);

        expect(grid.innerHTML).toEqual('');
      }));
    });
  });

  describe('onSelectionChanged', () => {
    it('should reselect the dataGrid current selection', () => {
      const expectedSelection = [{ data: 'Some' }];
      const assemblyItems = new Subject<AssemblyItemUi[]>();
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);

      assembliesFacadeStub.assemblyItems$ = assemblyItems;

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

      assemblyItems.next([{} as AssemblyItemUi]);

      expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenNthCalledWith(1, expectedSelection, true);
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
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItemUi[]>).next([] as AssemblyItemUi[]);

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
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemUi[];
      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => {
        expected = disabled;
      });
      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected', () => {
      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemUi[];

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(expected).toEqual(false);
    });

    it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
      jest.spyOn(assembliesFacade, 'deleteAssemblyItem');

      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemUi[];
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      component.gridOptions.toolbarOptions.items[0].itemClicked({} as any);

      expect(assembliesFacade.deleteAssemblyItem).toHaveBeenCalledWith('1');
    });
  });

  describe('onRowUpdated', () => {
    it('should update the assembly item properties', () => {
      const updateAssemblyItem: AssemblyItemUpdate = {
        id: '1',
        quantity: 5,
        frequency: 10,
        calculationBase: CalculationBaseType.Count,
      };
      const event = {
        data: updateAssemblyItem,
      };

      const spyUpdateAssemblyItem = jest.spyOn(assembliesFacade, 'updateAssemblyItemNew');

      initComponent();

      component.onRowUpdated(event);

      expect(spyUpdateAssemblyItem).toHaveBeenCalledWith(updateAssemblyItem);
    });

    it('should update the assembly item properties - absolute base', () => {
      const updateAssemblyItem: AssemblyItemUpdate = {
        id: '1',
        quantity: 5,
        frequency: 10,
        calculationBase: CalculationBaseType.Absolute,
      };
      const event = {
        data: updateAssemblyItem,
      };

      const spyUpdateAssemblyItem = jest.spyOn(assembliesFacade, 'updateAssemblyItemNew');

      initComponent();

      component.onRowUpdated(event);

      const expectedUpdateAssemblyItem = { ...updateAssemblyItem, frequency: 1.00 };

      expect(spyUpdateAssemblyItem).toHaveBeenCalledWith(expectedUpdateAssemblyItem);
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

  describe('onCellPrepared', () => {
    it('should add "read-only-cell" class to cell element if calculationBase is "Absolute"', () => {
      initComponent();

      const event = {
        rowType: 'data',
        column: {
          dataField: 'frequency',
        },
        data: {
          calculationBase: 'Absolute',
        },
        cellElement: {
          classList: {
            add: jest.fn(),
            remove: jest.fn(),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).toHaveBeenCalledWith('read-only-cell');
      expect(event.cellElement.classList.remove).not.toHaveBeenCalled();
    });

    it('should remove "read-only-cell" class from cell element if calculationBase is not "Absolute"', () => {
      initComponent();

      const event = {
        rowType: 'data',
        column: {
          dataField: 'frequency',
        },
        data: {
          calculationBase: 'Count',
        },
        cellElement: {
          classList: {
            add: jest.fn(),
            remove: jest.fn(),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).not.toHaveBeenCalled();
      expect(event.cellElement.classList.remove).toHaveBeenCalledWith('read-only-cell');
    });
  });

  describe('onEditingStart', () => {

    it('should cancel editing if calculationBase is "Absolute" and column is "frequency"', () => {
      initComponent();

      const event = {
        data: {
          calculationBase: 'Absolute',
        },
        column: {
          dataField: 'frequency',
        },
        cancel: false,
      };

      component.onEditingStart(event);

      expect(event.cancel).toEqual(true);
    });

    it('should not cancel editing if calculationBase is not "Absolute"', () => {
      initComponent();

      const event = {
        data: {
          calculationBase: 'Count',
        },
        column: {
          dataField: 'frequency',
        },
        cancel: false,
      };

      component.onEditingStart(event);

      expect(event.cancel).toEqual(false);
    });

    it('should not cancel editing if column is not "frequency"', () => {
      initComponent();

      const event = {
        data: {
          calculationBase: 'Absolute',
        },
        column: {
          dataField: 'otherColumn',
        },
        cancel: false,
      };

      component.onEditingStart(event);

      expect(event.cancel).toEqual(false);
    });
  });
});
